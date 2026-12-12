import { FILL_LEVELS } from '../data/fillLevels'
import type { AppData } from '../storage/db'
import { getFillLevel } from '../utils/reminder'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

/** ごみの状態画面：種類ごとの溜まり具合を 3 段階で入力 */
export function StatusPage({ data, update }: Props) {
  const { garbageTypes, status } = data

  return (
    <div className="status-page">
      <h2>ごみの状態</h2>
      <p className="hint">それぞれのごみがどれくらい溜まっているかを選んでください。</p>
      {garbageTypes.length === 0 && <p className="hint">設定タブでごみの種類を追加してください。</p>}
      <ul className="status-list">
        {garbageTypes.map((t) => {
          const current = getFillLevel(status, t.id)
          return (
            <li key={t.id}>
              <div className="status-name">
                <span className="color-dot" style={{ backgroundColor: t.color }} />
                {t.name || '名前なし'}
              </div>
              <div className="segmented" role="radiogroup" aria-label={`${t.name}の溜まり具合`}>
                {FILL_LEVELS.map((f) => (
                  <button
                    key={f.level}
                    type="button"
                    role="radio"
                    aria-checked={current === f.level}
                    className={`level-${f.level} ${current === f.level ? 'selected' : ''}`}
                    onClick={() => update('status', { ...status, [t.id]: f.level })}
                  >
                    {f.icon} {f.label}
                  </button>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
      <p className="hint">ごみを出したら「🟢 余裕」に戻しておきましょう。</p>
    </div>
  )
}
