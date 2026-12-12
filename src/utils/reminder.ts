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
  const { reminder, schedule, garbageTypes, status } = data
  if (!reminder.enabled) return []

  const garbage = getGarbageForDate(date, schedule, garbageTypes)
  if (reminder.mode === 'daily') return garbage

  const min = LEVEL_ORDER[reminder.threshold]
  return garbage.filter((g) => LEVEL_ORDER[getFillLevel(status, g.id)] >= min)
}

/** 通知の文面（例: 「今日は 燃えるごみ・プラスチック の日です」） */
export function buildReminderText(garbage: GarbageType[]): string | null {
  if (garbage.length === 0) return null
  return `今日は ${garbage.map((g) => g.name).join('・')} の日です`
}
