import { DayPanel } from '../components/DayPanel'
import { WeekCalendar } from '../components/WeekCalendar'
import type { AppData } from '../storage/db'
import { addDays, getGarbageForDate, isAfterTime } from '../utils/date'
import { formatTime } from '../utils/reminder'
import { useNow, useToday } from '../utils/useToday'

interface Props {
  data: AppData
  update: <K extends keyof AppData>(key: K, value: AppData[K]) => void
}

/** ごみ出し時刻を設定していないときに、明日の箱へ強調を切り替える時刻 */
const DEFAULT_SWITCH_TIME = '12:00'

/** ホーム画面：今日｜明日の箱（左右に並べる）＋今週のごみ */
export function HomePage({ data, update }: Props) {
  const today = useToday()
  const now = useNow()
  const tomorrow = addDays(today, 1)
  const { garbageTypes, schedule, weekRules, status, events, reminder } = data
  const deadline = reminder.deadline

  // ごみ出し時刻（未設定なら 12:00）を過ぎたら、明日の箱を強調する
  const tomorrowActive = isAfterTime(now, deadline || DEFAULT_SWITCH_TIME)

  // 「出した！」→ そのごみの状態を「余裕」に戻す
  const markThrown = (typeId: string) => {
    update('status', { ...status, [typeId]: 'empty' })
  }

  return (
    <>
      <div className="day-panels">
        <DayPanel
          label="今日"
          date={today}
          garbage={getGarbageForDate(today, schedule, garbageTypes, weekRules)}
          status={status}
          deadlineText={deadline ? `${formatTime(deadline)} まで` : ''}
          active={!tomorrowActive}
          onThrown={markThrown}
        />
        <DayPanel
          label="明日"
          date={tomorrow}
          garbage={getGarbageForDate(tomorrow, schedule, garbageTypes, weekRules)}
          status={status}
          deadlineText={deadline ? `明日 ${formatTime(deadline)} まで` : ''}
          active={tomorrowActive}
          onThrown={markThrown}
        />
      </div>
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
