import { fillIcon, fillLabel } from '../data/fillLevels'
import type { GarbageStatus, GarbageType } from '../types/garbage'
import { formatDateLabel } from '../utils/date'
import { formatTime, getFillLevel } from '../utils/reminder'

interface Props {
  /** 見出し（「今日のごみ」「明日のごみ」） */
  title: string
  date: Date
  garbage: GarbageType[]
  status: GarbageStatus
  /** 締め切りの表示（例:「8:30 までに出しましょう」）。空文字なら表示しない */
  deadline: string
  /** 締め切り表示の前に付ける言葉（例:「明日」） */
  deadlinePrefix?: string
  /** 小さめに表示する（明日のごみ用） */
  compact?: boolean
  /** 「出した！」を押したとき（その種類の状態を「余裕」に戻す） */
  onThrown: (typeId: string) => void
}

/** ホーム画面：ある日に出せるごみ（大きく強調して表示）と「出した！」ボタン */
export function DayGarbage({ title, date, garbage, status, deadline, deadlinePrefix, compact, onThrown }: Props) {
  return (
    <section className={`today ${compact ? 'is-compact' : ''}`}>
      <div className="today-date">{formatDateLabel(date)}</div>
      <h2 className="today-title">{title}</h2>
      {garbage.length === 0 ? (
        <div className="today-card today-card-none">
          <span className="today-icon">😌</span>
          <span className="today-name">出せるごみはありません</span>
        </div>
      ) : (
        <>
          <ul className="today-cards">
            {garbage.map((g) => {
              const level = getFillLevel(status, g.id)
              return (
                <li key={g.id} className="today-card" style={{ backgroundColor: g.color }}>
                  <span className="today-icon">{g.icon}</span>
                  <span className="today-name">{g.name}</span>
                  <span className="today-side">
                    <span className="today-status">
                      {fillIcon(level)} {fillLabel(level)}
                    </span>
                    <button
                      type="button"
                      className="thrown-button"
                      disabled={level === 'empty'}
                      onClick={() => onThrown(g.id)}
                      aria-label={`${g.name}を出した（状態を「${fillLabel('empty')}」に戻す）`}
                    >
                      🙌 出した！
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
          {deadline && (
            <p className="today-deadline">
              ⏰ {deadlinePrefix}
              {formatTime(deadline)} までに出しましょう
            </p>
          )}
        </>
      )}
    </section>
  )
}
