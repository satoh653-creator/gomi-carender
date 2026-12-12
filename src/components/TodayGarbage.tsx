import type { GarbageType } from '../types/garbage'
import { WEEKDAY_LABELS } from '../utils/date'

interface Props {
  today: Date
  garbage: GarbageType[]
}

/** ホーム画面上部：今日出せるごみ */
export function TodayGarbage({ today, garbage }: Props) {
  const label = `${today.getMonth() + 1}月${today.getDate()}日（${WEEKDAY_LABELS[today.getDay()]}）`

  return (
    <section className="today">
      <h2>今日 {label}</h2>
      {garbage.length === 0 ? (
        <p className="today-none">今日出せるごみはありません</p>
      ) : (
        <ul className="today-list">
          {garbage.map((g) => (
            <li key={g.id} className="badge" style={{ backgroundColor: g.color }}>
              {g.name}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
