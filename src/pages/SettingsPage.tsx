import type { AppData } from '../storage/db'
import type { GarbageType, Weekday, WeeklySchedule } from '../types/garbage'
import { WEEKDAY_LABELS } from '../utils/date'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6]
const NEW_TYPE_COLORS = ['#e57373', '#64b5f6', '#ffb74d', '#81c784', '#a1887f', '#ba68c8', '#4db6ac', '#90a4ae']

/** 設定画面：変更は自動で端末内に保存されます */
export function SettingsPage({ data, update }: Props) {
  const { garbageTypes, schedule, reminder } = data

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
        <label className="reminder-row">
          通知する時刻
          <input
            type="time"
            value={reminder.time}
            disabled={!reminder.enabled}
            onChange={(e) => update('reminder', { ...reminder, time: e.target.value })}
          />
        </label>
        <p className="hint">※ 設定は保存されます。実際の通知は Android アプリ化のステップで動くようにします。</p>
      </section>

      <p className="hint">変更は自動でこの端末に保存されます。</p>
    </div>
  )
}
