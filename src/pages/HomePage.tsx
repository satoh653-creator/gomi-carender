import { DayGarbage } from '../components/DayGarbage'
import { WeekCalendar } from '../components/WeekCalendar'
import type { AppData } from '../storage/db'
import { addDays, getGarbageForDate } from '../utils/date'
import { useToday } from '../utils/useToday'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

/** ホーム画面：今日のごみ（大きく）＋明日のごみ＋今週のごみカレンダー */
export function HomePage({ data, update }: Props) {
  const today = useToday()
  const tomorrow = addDays(today, 1)
  const { garbageTypes, schedule, weekRules, status, events, reminder } = data

  // 「出した！」→ そのごみの状態を「余裕」に戻す
  const markThrown = (typeId: string) => {
    update('status', { ...status, [typeId]: 'empty' })
  }

  return (
    <>
      <DayGarbage
        title="今日のごみ"
        date={today}
        garbage={getGarbageForDate(today, schedule, garbageTypes, weekRules)}
        status={status}
        deadline={reminder.deadline}
        onThrown={markThrown}
      />
      <DayGarbage
        title="明日のごみ"
        date={tomorrow}
        garbage={getGarbageForDate(tomorrow, schedule, garbageTypes, weekRules)}
        status={status}
        deadline={reminder.deadline}
        deadlinePrefix="明日 "
        compact
        onThrown={markThrown}
      />
      <WeekCalendar
        today={today}
        schedule={schedule}
        weekRules={weekRules}
        types={garbageTypes}
        events={events}
      />
    </>
  )
}
