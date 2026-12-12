import { useState } from 'react'
import { fillLabel } from '../data/fillLevels'
import type { AppData } from '../storage/db'
import type { GarbageType, Weekday, WeeklySchedule } from '../types/garbage'
import { WEEKDAY_LABELS } from '../utils/date'
import { buildReminderText, getGarbageToNotify } from '../utils/reminder'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6]
const NEW_TYPE_COLORS = ['#e57373', '#64b5f6', '#ffb74d', '#81c784', '#a1887f', '#ba68c8', '#4db6ac', '#90a4ae']

/** 設定画面：変更は自動で端末内に保存されます */
export function SettingsPage({ data, update }: Props) {
  const { garbageTypes, schedule, reminder } = data
  const [today] = useState(() => new Date())

  // --- ごみの種類 ---
  const updateType = (id: string, patch: Partial<GarbageType>) => {
    update(
      'garbageTypes',
      garbageTypes.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    )
  }

  const addType = () => {
    const color = NEW_TYPE_COLORS[garbageTypes.length % NEW_TYPE_COLORS.length]
    update('garbageTypes', [...garbageTypes, { id: `type-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: '', color }])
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
  }

  return (
    <div className="settings">
      <section>
        <h2>ごみの種類</h2>
        <ul className="type-list">
          {garbageTypes.map((t) => (
            <li key={t.id}>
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
            </li>
          ))}
        </ul>
        <button type="button" className="secondary" onClick={addType}>
          ＋ 種類を追加
        </button>
      </section>

      <section>
        <h2>曜日ごとの収集日</h2>
        <p className="hint">出せるごみにチェックを入れてください。</p>
        {WEEKDAYS.map((day) => (
          <div key={day} className="weekday-row">
            <div className={`weekday-label wd-${day}`}>{WEEKDAY_LABELS[day]}</div>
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
                    {t.name || '名前なし'}
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2>リマインド通知</h2>
        <label className="reminder-row">
          <input
            type="checkbox"
            checked={reminder.enabled}
            onChange={(e) => update('reminder', { ...reminder, enabled: e.target.checked })}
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
            今日の通知：{buildReminderText(getGarbageToNotify(today, data)) ?? '今日は通知しません'}
          </p>
        )}
        <p className="hint">※ 設定は保存されます。実際の通知は Android アプリ化のステップで動くようにします。</p>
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
      </section>

      <p className="hint">変更は自動でこの端末に保存されます。</p>
    </div>
  )
}
