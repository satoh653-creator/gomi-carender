import type { CalendarEvent, GarbageType, WeekRules, WeeklySchedule } from '../types/garbage'
import { WEEKDAY_LABELS, getGarbageForDate, getWeekDates, isSameDay, toDateKey } from '../utils/date'

interface Props {
  today: Date
  schedule: WeeklySchedule
  weekRules: WeekRules
  types: GarbageType[]
  events: CalendarEvent[]
}

/** ホーム画面：今週（日曜〜土曜）のごみカレンダー */
export function WeekCalendar({ today, schedule, weekRules, types, events }: Props) {
  const dates = getWeekDates(today)

  return (
    <section className="week">
      <h2>今週のごみ</h2>
      <ul className="week-list">
        {dates.map((date) => {
          const garbage = getGarbageForDate(date, schedule, types, weekRules)
          const dayEvents = events.filter((e) => e.date === toDateKey(date))
          const isToday = isSameDay(date, today)
          const isPast = date < today && !isToday
          return (
            <li
              key={date.toISOString()}
              className={`week-row ${isToday ? 'is-today' : ''} ${isPast ? 'is-past' : ''}`}
            >
              <div className={`week-date wd-${date.getDay()}`}>
                <span className="week-day">{date.getDate()}</span>
                <span className="week-weekday">{WEEKDAY_LABELS[date.getDay()]}</span>
              </div>
              <div className="week-items">
                {garbage.length === 0 && dayEvents.length === 0 && <span className="week-empty">―</span>}
                {garbage.map((g) => (
                  <span key={g.id} className="week-chip" style={{ '--dot': g.color } as React.CSSProperties}>
                    {g.icon} {g.name}
                  </span>
                ))}
                {dayEvents.map((e) => (
                  <span key={e.id} className="event-chip">
                    📌 {e.time && `${e.time} `}
                    {e.title}
                  </span>
                ))}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
