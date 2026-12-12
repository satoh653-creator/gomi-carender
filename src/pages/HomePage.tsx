import { useState } from 'react'
import { TodayGarbage } from '../components/TodayGarbage'
import { WeekCalendar } from '../components/WeekCalendar'
import type { AppData } from '../storage/db'
import { getGarbageForDate } from '../utils/date'

interface Props {
  data: AppData
}

/** ホーム画面：今日のごみ（大きく）＋今週のごみカレンダー */
export function HomePage({ data }: Props) {
  const [today] = useState(() => new Date())
  const { garbageTypes, schedule, status, events, reminder } = data

  return (
    <>
      <TodayGarbage
        today={today}
        garbage={getGarbageForDate(today, schedule, garbageTypes)}
        status={status}
        deadline={reminder.deadline}
      />
      <WeekCalendar today={today} schedule={schedule} types={garbageTypes} events={events} />
    </>
  )
}
