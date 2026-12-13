import type { GarbageType, Weekday, WeekRules, WeeklySchedule } from '../types/garbage'

export const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'] as const

/** その日が月の「第何週の◯曜日」か（1〜5）。例: 8日〜14日の曜日は「第2」 */
export function getNthWeekday(date: Date): number {
  return Math.ceil(date.getDate() / 7)
}

/** weekRules のキー（"曜日:ごみの種類 ID"） */
export function weekRuleKey(day: Weekday, typeId: string): string {
  return `${day}:${typeId}`
}

/** 指定した日に出せるごみの種類を返す（第何週の指定も考慮する） */
export function getGarbageForDate(
  date: Date,
  schedule: WeeklySchedule,
  types: GarbageType[],
  weekRules: WeekRules = {},
): GarbageType[] {
  const day = date.getDay() as Weekday
  const nth = getNthWeekday(date)
  const ids = (schedule[day] ?? []).filter((id) => {
    const weeks = weekRules[weekRuleKey(day, id)]
    return !weeks || weeks.length === 0 || weeks.includes(nth)
  })
  return ids
    .map((id) => types.find((t) => t.id === id))
    .filter((t): t is GarbageType => t !== undefined)
}

/** 指定した日の翌日を返す */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/** 月カレンダー用に、その月の日付を週ごと (日曜始まり) に並べた配列を返す。空欄は null */
export function getMonthMatrix(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (Date | null)[] = Array.from({ length: first.getDay() }, () => null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks: (Date | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/** Date → "YYYY-MM-DD"（端末の時刻で） */
export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** 指定した日を含む週（日曜〜土曜）の 7 日分を返す */
export function getWeekDates(date: Date): Date[] {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay())
  return Array.from({ length: 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
}

export function formatDateLabel(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日（${WEEKDAY_LABELS[date.getDay()]}）`
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/** now が、その日の "HH:mm" の時刻を過ぎているか */
export function isAfterTime(now: Date, time: string): boolean {
  const [h, m] = time.split(':').map(Number)
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m
}

/** Date → "MM/DD"（例: 12/14、01/05） */
export function formatMonthDay(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${m}/${d}`
}
