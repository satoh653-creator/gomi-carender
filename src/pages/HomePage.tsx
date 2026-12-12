import { useState } from 'react'
import { MonthCalendar } from '../components/MonthCalendar'
import { TodayGarbage } from '../components/TodayGarbage'
import type { GarbageType, WeeklySchedule } from '../types/garbage'
import { getGarbageForDate } from '../utils/date'

interface Props {
  types: GarbageType[]
  schedule: WeeklySchedule
}

/** ホーム画面 */
export function HomePage({ types, schedule }: Props) {
  const [today] = useState(() => new Date())

  return (
    <>
      <TodayGarbage today={today} garbage={getGarbageForDate(today, schedule, types)} />
      <MonthCalendar today={today} schedule={schedule} types={types} />
    </>
  )
}
