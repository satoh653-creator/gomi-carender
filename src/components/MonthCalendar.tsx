import { useState } from 'react'
import type { GarbageType, WeeklySchedule } from '../types/garbage'
import { WEEKDAY_LABELS, getGarbageForDate, getMonthMatrix, isSameDay } from '../utils/date'

interface Props {
  today: Date
  schedule: WeeklySchedule
  types: GarbageType[]
}

/** ホーム画面下部：月カレンダー（各日に出せるごみを表示） */
export function MonthCalendar({ today, schedule, types }: Props) {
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
              {week.map((date, j) => (
                <td key={j} className={date && isSameDay(date, today) ? 'is-today' : undefined}>
                  {date && (
                    <>
                      <div className="day-number">{date.getDate()}</div>
                      {getGarbageForDate(date, schedule, types).map((g) => (
                        <div key={g.id} className="day-garbage" style={{ backgroundColor: g.color }}>
                          {g.name}
                        </div>
                      ))}
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
