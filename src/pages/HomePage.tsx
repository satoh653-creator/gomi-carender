import { useState } from 'react'
import { MonthCalendar } from '../components/MonthCalendar'
import { TodayGarbage } from '../components/TodayGarbage'
import { defaultGarbageTypes, defaultSchedule } from '../data/defaultData'
import { getGarbageForDate } from '../utils/date'

/** ホーム画面 */
export function HomePage() {
  const [today] = useState(() => new Date())
  // TODO: 次のステップで IndexedDB に保存した設定を読み込むように変更する
  const types = defaultGarbageTypes
  const schedule = defaultSchedule

  return (
    <>
      <TodayGarbage today={today} garbage={getGarbageForDate(today, schedule, types)} />
      <MonthCalendar today={today} schedule={schedule} types={types} />
    </>
  )
}
