import { useState } from 'react'
import { useToday } from '../utils/useToday'
import { MonthCalendar } from '../components/MonthCalendar'
import type { AppData } from '../storage/db'
import { formatDateLabel, getGarbageForDate, toDateKey } from '../utils/date'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

/** カレンダー画面：月カレンダーと、選んだ日の予定の追加・削除 */
export function CalendarPage({ data, update }: Props) {
  const { garbageTypes, schedule, weekRules, events } = data
  const today = useToday()
  const [selected, setSelected] = useState(today)
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')

  const key = toDateKey(selected)
  const dayGarbage = getGarbageForDate(selected, schedule, garbageTypes, weekRules)
  const dayEvents = events
    .filter((e) => e.date === key)
    .sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00'))

  const addEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    update('events', [
      ...events,
      { id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, date: key, title: title.trim(), time },
    ])
    setTitle('')
    setTime('')
  }

  const removeEvent = (id: string) => {
    update(
      'events',
      events.filter((ev) => ev.id !== id),
    )
  }

  return (
    <>
      <MonthCalendar
        today={today}
        schedule={schedule}
        weekRules={weekRules}
        types={garbageTypes}
        events={events}
        selected={selected}
        onSelect={setSelected}
      />

      <section className="day-detail">
        <h2>{formatDateLabel(selected)}</h2>
        <div className="day-detail-garbage">
          {dayGarbage.length === 0 ? (
            <span className="hint">この日に出せるごみはありません</span>
          ) : (
            dayGarbage.map((g) => (
              <span key={g.id} className="week-garbage" style={{ backgroundColor: g.color }}>
                {g.icon} {g.name}
              </span>
            ))
          )}
        </div>

        <h3>予定</h3>
        {dayEvents.length === 0 && <p className="hint">予定はありません</p>}
        <ul className="event-list">
          {dayEvents.map((ev) => (
            <li key={ev.id}>
              <span className="event-time">{ev.time || '終日'}</span>
              <span className="event-title">{ev.title}</span>
              <button type="button" className="danger" onClick={() => removeEvent(ev.id)}>
                削除
              </button>
            </li>
          ))}
        </ul>

        <form className="event-form" onSubmit={addEvent}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例: 粗大ごみの回収"
            aria-label="予定の内容"
          />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="時刻（任意）" />
          <button type="submit" className="primary" disabled={!title.trim()}>
            追加
          </button>
        </form>
        <p className="hint">時刻は空欄でも追加できます（終日の予定になります）。</p>
      </section>
    </>
  )
}
