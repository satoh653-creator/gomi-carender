import { useState } from 'react'
import type { CalendarEvent, GarbageType, WeekRules, WeeklySchedule } from '../types/garbage'
import { WEEKDAY_LABELS, getGarbageForDate, getMonthMatrix, isSameDay, toDateKey } from '../utils/date'

interface Props {
  today: Date
  schedule: WeeklySchedule
  weekRules: WeekRules
  types: GarbageType[]
  events: CalendarEvent[]
  selected: Date
  onSelect: (date: Date) => void
}

/** 月カレンダー（各日に出せるごみと予定を表示。日付をタップで選択） */
export function MonthCalendar({ today, schedule, weekRules, types, events, selected, onSelect }: Props) {
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())

  const move = (diff: number) => {
    const d = new Date(year, month + diff, 1)
    setYear(d.getFullYear())
    setMonth(d.getMonth())
  }

  const weeks = getMonthMatrix(year, month)

  return (
    <section className="calendar">
      <div className="calendar-header">
        <button type="button" onClick={() => move(-1)} aria-label="前の月">
          ‹
        </button>
        <h2>
          {year}年{month + 1}月
        </h2>
        <button type="button" onClick={() => move(1)} aria-label="次の月">
          ›
        </button>
      </div>
      <table>
        <thead>
          <tr>
            {WEEKDAY_LABELS.map((w) => (
              <th key={w}>{w}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                if (!date) return <td key={j} />
                const classes = [
                  isSameDay(date, today) ? 'is-today' : '',
                  isSameDay(date, selected) ? 'is-selected' : '',
                ].join(' ')
                const dayEvents = events.filter((e) => e.date === toDateKey(date))
                return (
                  <td key={j} className={classes} onClick={() => onSelect(date)}>
                    <div className="day-number">{date.getDate()}</div>
                    {getGarbageForDate(date, schedule, types, weekRules).map((g) => (
                      <div key={g.id} className="day-garbage" style={{ backgroundColor: g.color }}>
                        {g.icon}
                        {g.name}
                      </div>
                    ))}
                    {dayEvents.map((e) => (
                      <div key={e.id} className="day-event">
                        📌{e.title}
                      </div>
                    ))}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
