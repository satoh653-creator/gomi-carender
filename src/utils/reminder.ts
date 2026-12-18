import type { AppData } from '../storage/db'
import type { FillLevel, GarbageType } from '../types/garbage'
import { addDays, getGarbageForDate, isAfterTime } from './date'

const LEVEL_ORDER: Record<FillLevel, number> = { empty: 0, half: 1, full: 2 }

export function getFillLevel(status: AppData['status'], typeId: string): FillLevel {
  return status[typeId] ?? 'empty'
}

/** ごみ出し時刻を設定していないときに、ホーム画面で明日の箱へ強調を切り替える時刻 */
export const DEFAULT_SWITCH_TIME = '12:00'

/**
 * ホーム画面で「明日」の箱を強調する時刻か。
 * ごみ出し時刻（未設定なら 12:00）を過ぎたら明日を強調する。
 */
export function isTomorrowActive(now: Date, deadline: string): boolean {
  return isAfterTime(now, deadline || DEFAULT_SWITCH_TIME)
}

/**
 * notifyDate の通知時刻に届く通知が、どの日のごみを知らせるか。
 * ホーム画面でその時刻に強調表示されている日（今日 or 明日）に合わせる。
 * 例: ごみ出し 8:00・通知 23:00 → 明日のごみ / 通知 7:00 → 今日のごみ
 */
export function getReminderTarget(
  notifyDate: Date,
  reminder: AppData['reminder'],
): { date: Date; isTomorrow: boolean } {
  const [h, m] = reminder.time.split(':').map(Number)
  const at = new Date(notifyDate.getFullYear(), notifyDate.getMonth(), notifyDate.getDate(), h, m)
  const isTomorrow = isTomorrowActive(at, reminder.deadline)
  return { date: isTomorrow ? addDays(notifyDate, 1) : notifyDate, isTomorrow }
}

/**
 * notifyDate の通知時刻に通知すべきごみの一覧を返す。通知しない日は空配列。
 * 対象の日は getReminderTarget（ホーム画面の強調表示と同じ日）で決める。
 */
export function getGarbageToNotify(notifyDate: Date, data: AppData): GarbageType[] {
  const { reminder, schedule, garbageTypes, status, weekRules } = data
  if (!reminder.enabled) return []

  const { date } = getReminderTarget(notifyDate, reminder)
  const garbage = getGarbageForDate(date, schedule, garbageTypes, weekRules)
  if (reminder.mode === 'daily') return garbage

  const min = LEVEL_ORDER[reminder.threshold]
  return garbage.filter((g) => LEVEL_ORDER[getFillLevel(status, g.id)] >= min)
}

/**
 * 通知の文面
 * - 締め切り時刻あり: 「9:00までに 燃えるごみ・プラスチック を捨てましょう」（明日の分は「明日 9:00までに …」）
 * - 締め切り時刻なし: 「今日は 燃えるごみ・プラスチック の日です」（明日の分は「明日は …」）
 */
export function buildReminderText(garbage: GarbageType[], deadline: string, isTomorrow = false): string | null {
  if (garbage.length === 0) return null
  const names = garbage.map((g) => g.name).join('・')
  if (deadline) return `${isTomorrow ? '明日 ' : ''}${formatTime(deadline)}までに ${names} を捨てましょう`
  return `${isTomorrow ? '明日' : '今日'}は ${names} の日です`
}

/** "09:00" → "9:00" */
export function formatTime(time: string): string {
  return time.replace(/^0(\d)/, '$1')
}
