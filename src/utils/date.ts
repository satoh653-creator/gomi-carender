import type { GarbageType, Weekday, WeeklySchedule } from '../types/garbage'

export const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'] as const

/** 指定した日に出せるごみの種類を返す */
export function getGarbageForDate(
  date: Date,
  schedule: WeeklySchedule,
  types: GarbageType[],
): GarbageType[] {
  const ids = schedule[date.getDay() as Weekday] ?? []
  return ids
    .map((id) => types.find((t) => t.id === id))
    .filter((t): t is GarbageType => t !== undefined)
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

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}
