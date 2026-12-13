import type { AppData } from '../storage/db'
import type { FillLevel, GarbageType } from '../types/garbage'
import { getGarbageForDate } from './date'

const LEVEL_ORDER: Record<FillLevel, number> = { empty: 0, half: 1, full: 2 }

export function getFillLevel(status: AppData['status'], typeId: string): FillLevel {
  return status[typeId] ?? 'empty'
}

/**
 * 指定した日に通知すべきごみの一覧を返す。通知しない日は空配列。
 * Android アプリ化のときに、この結果を使って実際の通知を出します。
 */
export function getGarbageToNotify(date: Date, data: AppData): GarbageType[] {
  const { reminder, schedule, garbageTypes, status, weekRules } = data
  if (!reminder.enabled) return []

  const garbage = getGarbageForDate(date, schedule, garbageTypes, weekRules)
  if (reminder.mode === 'daily') return garbage

  const min = LEVEL_ORDER[reminder.threshold]
  return garbage.filter((g) => LEVEL_ORDER[getFillLevel(status, g.id)] >= min)
}

/**
 * 通知の文面
 * - 締め切り時刻あり: 「9:00までに 燃えるごみ・プラスチック を捨てましょう」
 * - 締め切り時刻なし: 「今日は 燃えるごみ・プラスチック の日です」
 */
export function buildReminderText(garbage: GarbageType[], deadline: string): string | null {
  if (garbage.length === 0) return null
  const names = garbage.map((g) => g.name).join('・')
  if (deadline) return `${formatTime(deadline)}までに ${names} を捨てましょう`
  return `今日は ${names} の日です`
}

/** "09:00" → "9:00" */
export function formatTime(time: string): string {
  return time.replace(/^0(\d)/, '$1')
}
