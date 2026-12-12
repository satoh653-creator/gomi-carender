import { fillIcon, fillLabel } from '../data/fillLevels'
import type { GarbageStatus, GarbageType } from '../types/garbage'
import { formatDateLabel } from '../utils/date'
import { formatTime, getFillLevel } from '../utils/reminder'

interface Props {
  today: Date
  garbage: GarbageType[]
  status: GarbageStatus
  /** ごみ出しの締め切り時刻（空文字なら未設定） */
  deadline: string
}

/** ホーム画面上部：今日出せるごみ（大きく強調して表示） */
export function TodayGarbage({ today, garbage, status, deadline }: Props) {
  return (
    <section className="today">
      <div className="today-date">{formatDateLabel(today)}</div>
      <h2 className="today-title">今日のごみ</h2>
      {garbage.length === 0 ? (
        <div className="today-card today-card-none">
          <span className="today-icon">😌</span>
          <span className="today-name">今日出せるごみはありません</span>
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
                  <span className="today-status">
                    {fillIcon(level)} {fillLabel(level)}
                  </span>
                </li>
              )
            })}
          </ul>
          {deadline && <p className="today-deadline">⏰ {formatTime(deadline)} までに出しましょう</p>}
        </>
      )}
    </section>
  )
}
