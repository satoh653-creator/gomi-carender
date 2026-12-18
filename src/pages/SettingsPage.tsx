import { useState } from 'react'
import { useToday } from '../utils/useToday'
import { fillLabel } from '../data/fillLevels'
import { ColorChoice } from '../components/ColorChoice'
import {
  HEADER_COLOR_PRESETS,
  HEADER_TEXT_COLOR_PRESETS,
  defaultHeaderColor,
  defaultHeaderTextColor,
} from '../data/defaultData'
import { DEFAULT_ICON, GARBAGE_ICONS } from '../data/garbageIcons'
import type { AppData } from '../storage/db'
import type { GarbageType, Weekday, WeekRules, WeeklySchedule } from '../types/garbage'
import { WEEKDAY_LABELS, weekRuleKey } from '../utils/date'
import { buildReminderText, formatTime, getGarbageToNotify, getReminderTarget } from '../utils/reminder'
import { NotificationPanel } from '../notifications/NotificationPanel'
import { isNativeApp, requestNotificationPermission, rescheduleReminders } from '../notifications/scheduler'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6]
/** 選べる「第◯週」 */
const NTH_WEEKS = [1, 2, 3, 4, 5]
const NEW_TYPE_COLORS = ['#e57373', '#64b5f6', '#ffb74d', '#81c784', '#a1887f', '#ba68c8', '#4db6ac', '#90a4ae']

/** 設定画面：変更は自動で端末内に保存されます */
export function SettingsPage({ data, update }: Props) {
  const { garbageTypes, schedule, weekRules, reminder } = data
  const today = useToday()
  /** アイコン選択を開いている種類の ID */
  const [iconPickerFor, setIconPickerFor] = useState<string | null>(null)

  // --- ごみの種類 ---
  const updateType = (id: string, patch: Partial<GarbageType>) => {
    update(
      'garbageTypes',
      garbageTypes.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    )
  }

  const addType = () => {
    const color = NEW_TYPE_COLORS[garbageTypes.length % NEW_TYPE_COLORS.length]
    update('garbageTypes', [...garbageTypes, { id: `type-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: '', color, icon: DEFAULT_ICON }])
  }

  const removeType = (type: GarbageType) => {
    if (!window.confirm(`「${type.name || '名前なし'}」を削除しますか？`)) return
    update(
      'garbageTypes',
      garbageTypes.filter((t) => t.id !== type.id),
    )
    // 曜日の割り当てからも外す
    const next = { ...schedule }
    for (const d of WEEKDAYS) next[d] = next[d].filter((id) => id !== type.id)
    update('schedule', next)
    // 第何週の指定からも消す
    update(
      'weekRules',
      Object.fromEntries(Object.entries(weekRules).filter(([k]) => !k.endsWith(`:${type.id}`))),
    )
    // 溜まり具合からも消す
    const { [type.id]: _removed, ...restStatus } = data.status
    update('status', restStatus)
  }

  // --- 曜日ごとの割り当て ---
  const toggleSchedule = (day: Weekday, typeId: string) => {
    const ids = schedule[day]
    const nextIds = ids.includes(typeId) ? ids.filter((id) => id !== typeId) : [...ids, typeId]
    const next: WeeklySchedule = { ...schedule, [day]: nextIds }
    update('schedule', next)
    // チェックを外したら、その曜日の「第何週」の指定も消す
    const key = weekRuleKey(day, typeId)
    if (!nextIds.includes(typeId) && key in weekRules) {
      const { [key]: _removed, ...rest } = weekRules
      update('weekRules', rest)
    }
  }

  // --- 第何週か（空 = 毎週） ---
  const setWeeks = (day: Weekday, typeId: string, weeks: number[]) => {
    const key = weekRuleKey(day, typeId)
    const next: WeekRules = { ...weekRules }
    // 全部の週を選んだときも「毎週」と同じ扱いにする
    if (weeks.length === 0 || weeks.length === NTH_WEEKS.length) delete next[key]
    else next[key] = [...weeks].sort((a, b) => a - b)
    update('weekRules', next)
  }

  const toggleWeek = (day: Weekday, typeId: string, nth: number) => {
    const current = weekRules[weekRuleKey(day, typeId)] ?? []
    setWeeks(day, typeId, current.includes(nth) ? current.filter((n) => n !== nth) : [...current, nth])
  }

  return (
    <div className="settings">
      <section>
        <h2>ごみの種類</h2>
        <ul className="type-list">
          {garbageTypes.map((t) => (
            <li key={t.id}>
              <div className="type-row">
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setIconPickerFor(iconPickerFor === t.id ? null : t.id)}
                  aria-label="アイコンを選ぶ"
                  aria-expanded={iconPickerFor === t.id}
                >
                  {t.icon}
                </button>
                <input
                  type="color"
                  value={t.color}
                  onChange={(e) => updateType(t.id, { color: e.target.value })}
                  aria-label="色"
                />
                <input
                  type="text"
                  value={t.name}
                  placeholder="例: 燃えるごみ"
                  onChange={(e) => updateType(t.id, { name: e.target.value })}
                  aria-label="名前"
                />
                <button type="button" className="danger" onClick={() => removeType(t)}>
                  削除
                </button>
              </div>
              {iconPickerFor === t.id && (
                <div className="icon-picker" role="listbox" aria-label="アイコン">
                  {GARBAGE_ICONS.map((ic) => (
                    <button
                      key={ic.icon}
                      type="button"
                      role="option"
                      aria-selected={t.icon === ic.icon}
                      className={t.icon === ic.icon ? 'selected' : ''}
                      title={ic.label}
                      onClick={() => {
                        updateType(t.id, { icon: ic.icon })
                        setIconPickerFor(null)
                      }}
                    >
                      <span className="icon-picker-icon">{ic.icon}</span>
                      <span className="icon-picker-label">{ic.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
        <button type="button" className="secondary" onClick={addType}>
          ＋ 種類を追加
        </button>
      </section>

      <section>
        <h2>曜日ごとの収集日</h2>
        <p className="hint">
          出せるごみにチェックを入れてください。「第2・第4水曜日」のように月の決まった週だけの場合は、
          チェックした後に下に出る「第◯」を選んでください（何も選ばなければ毎週）。
        </p>
        {WEEKDAYS.map((day) => {
          const checkedTypes = garbageTypes.filter((t) => schedule[day].includes(t.id))
          return (
            <div key={day} className="weekday-row">
              <div className={`weekday-label wd-${day}`}>{WEEKDAY_LABELS[day]}</div>
              <div className="weekday-body">
                <div className="weekday-types">
                  {garbageTypes.length === 0 && <span className="hint">先にごみの種類を追加してください</span>}
                  {garbageTypes.map((t) => {
                    const checked = schedule[day].includes(t.id)
                    return (
                      <label
                        key={t.id}
                        className={`chip ${checked ? 'checked' : ''}`}
                        style={checked ? { backgroundColor: t.color, borderColor: t.color } : { borderColor: t.color }}
                      >
                        <input type="checkbox" checked={checked} onChange={() => toggleSchedule(day, t.id)} />
                        {t.icon} {t.name || '名前なし'}
                      </label>
                    )
                  })}
                </div>
                {checkedTypes.map((t) => {
                  const weeks = weekRules[weekRuleKey(day, t.id)] ?? []
                  const every = weeks.length === 0
                  return (
                    <div key={t.id} className="nth-row">
                      <span className="nth-name">
                        {t.icon} {t.name || '名前なし'}
                      </span>
                      <div className="nth-options" role="group" aria-label={`${t.name}を出す週（${WEEKDAY_LABELS[day]}曜日）`}>
                        <button
                          type="button"
                          className={every ? 'selected' : ''}
                          aria-pressed={every}
                          onClick={() => setWeeks(day, t.id, [])}
                        >
                          毎週
                        </button>
                        {NTH_WEEKS.map((n) => (
                          <button
                            key={n}
                            type="button"
                            className={weeks.includes(n) ? 'selected' : ''}
                            aria-pressed={weeks.includes(n)}
                            onClick={() => toggleWeek(day, t.id, n)}
                          >
                            第{n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </section>

      <section>
        <h2>ごみ出しの時刻</h2>
        <label className="reminder-row">
          <input
            type="checkbox"
            checked={reminder.deadline !== ''}
            onChange={(e) => update('reminder', { ...reminder, deadline: e.target.checked ? '08:30' : '' })}
          />
          ごみ出しの締め切り時刻を設定する
        </label>
        {reminder.deadline !== '' && (
          <label className="reminder-row">
            <input
              type="time"
              value={reminder.deadline}
              onChange={(e) => update('reminder', { ...reminder, deadline: e.target.value })}
            />
            までに出す
          </label>
        )}
        <p className="hint">
          {reminder.deadline
            ? `通知は「${formatTime(reminder.deadline)}までに 燃えるごみ を捨てましょう」のような文言になります。`
            : '設定すると、通知の文言が「○時までに～を捨てましょう」になります。'}
        </p>
        <p className="hint">
          ホーム画面では、この時刻を過ぎると「明日」の箱が目立つ表示に切り替わります（未設定のときは 12:00 で切り替わります）。
        </p>
      </section>

      <section>
        <h2>リマインド通知</h2>
        <label className="reminder-row">
          <input
            type="checkbox"
            checked={reminder.enabled}
            onChange={(e) => {
              const next = { ...reminder, enabled: e.target.checked }
              update('reminder', next)
              // Android アプリでは、オンにしたときに通知の許可を求め、許可されたらすぐ予約する
              if (next.enabled && isNativeApp()) {
                void requestNotificationPermission().then((ok) => {
                  if (ok) void rescheduleReminders({ ...data, reminder: next })
                })
              }
            }}
          />
          通知をオンにする
        </label>
        <fieldset className="reminder-options" disabled={!reminder.enabled}>
          <label className="reminder-row">
            通知する時刻
            <input
              type="time"
              value={reminder.time}
              onChange={(e) => update('reminder', { ...reminder, time: e.target.value })}
            />
          </label>
          <div className="mode-list" role="radiogroup" aria-label="通知のパターン">
            <label className={`mode-option ${reminder.mode === 'daily' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="reminder-mode"
                checked={reminder.mode === 'daily'}
                onChange={() => update('reminder', { ...reminder, mode: 'daily' })}
              />
              <span>
                <strong>毎回通知する</strong>
                <small>収集日の指定時刻に、その日に出せるごみを通知します。</small>
              </span>
            </label>
            <label className={`mode-option ${reminder.mode === 'whenFull' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="reminder-mode"
                checked={reminder.mode === 'whenFull'}
                onChange={() => update('reminder', { ...reminder, mode: 'whenFull' })}
              />
              <span>
                <strong>溜まっているときだけ通知する</strong>
                <small>「ごみの状態」タブで溜まっているごみの収集日だけ通知します。</small>
              </span>
            </label>
          </div>
          {reminder.mode === 'whenFull' && (
            <label className="reminder-row">
              通知する状態
              <select
                value={reminder.threshold}
                onChange={(e) =>
                  update('reminder', { ...reminder, threshold: e.target.value as 'full' | 'half' })
                }
              >
                <option value="full">「{fillLabel('full')}」のときだけ</option>
                <option value="half">
                  「{fillLabel('half')}」以上のとき
                </option>
              </select>
            </label>
          )}
        </fieldset>
        {reminder.enabled && (
          <p className="reminder-preview">
            今日 {formatTime(reminder.time)} の通知：
            {buildReminderText(
              getGarbageToNotify(today, data),
              reminder.deadline,
              getReminderTarget(today, reminder).isTomorrow,
            ) ?? '通知しません'}
          </p>
        )}
        <NotificationPanel data={data} />
      </section>

      <section>
        <h2>表示</h2>
        <label className="reminder-row">
          <input
            type="checkbox"
            checked={data.theme === 'dark'}
            onChange={(e) => update('theme', e.target.checked ? 'dark' : 'light')}
          />
          ブラックモード（背景を黒にする）
        </label>

        <h3>タイトルの色</h3>
        <div className="header-preview" style={{ backgroundColor: data.headerColor, color: data.headerTextColor }}>
          ごみ収集カレンダー
        </div>

        <h3>背景色</h3>
        <ColorChoice
          label="タイトルの背景色"
          value={data.headerColor}
          defaultValue={defaultHeaderColor}
          presets={HEADER_COLOR_PRESETS}
          onChange={(c) => update('headerColor', c)}
        />

        <h3>文字色</h3>
        <ColorChoice
          label="タイトルの文字色"
          value={data.headerTextColor}
          defaultValue={defaultHeaderTextColor}
          presets={HEADER_TEXT_COLOR_PRESETS}
          onChange={(c) => update('headerTextColor', c)}
        />
      </section>

      <p className="hint">変更は自動でこの端末に保存されます。</p>
    </div>
  )
}
