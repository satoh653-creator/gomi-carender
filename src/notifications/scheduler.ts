import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { fillIcon, fillLabel } from '../data/fillLevels'
import type { AppData } from '../storage/db'
import { addDays } from '../utils/date'
import { buildReminderText, getFillLevel, getGarbageToNotify, getReminderTarget } from '../utils/reminder'

/**
 * リマインド通知（端末の中で時刻を予約する「ローカル通知」）。
 *
 * しくみ:
 * - 設定やごみの状態が変わるたび・アプリを開くたびに、今日から DAYS_AHEAD 日分の通知を予約し直します。
 * - どの日に通知するか・文言は utils/reminder.ts（設定画面のプレビューと同じ判定）を使います。
 * - Web 版（ブラウザ）では何もしません。
 */

/** 何日先まで予約しておくか（アプリを開くたびに延長されます） */
const DAYS_AHEAD = 30
/** 通知チャンネル（Android の「設定 → 通知」に表示される分類） */
const CHANNEL_ID = 'gomi-reminder'
/** テスト通知の ID（収集日の通知は日付から作る 8 桁の ID を使うので重ならない） */
const TEST_ID = 1

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

/** 通知の ID：日付から作る（例: 2026年12月15日 → 20261215） */
function idForDate(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}

function isReminderId(id: number): boolean {
  return id >= 19000101 && id <= 29991231
}

/** その日の "HH:mm" の Date */
function atTime(date: Date, time: string): Date {
  const [h, m] = time.split(':').map(Number)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m)
}

let channelReady: Promise<void> | null = null
function ensureChannel(): Promise<void> {
  channelReady ??= LocalNotifications.createChannel({
    id: CHANNEL_ID,
    name: 'ごみ出しのリマインド',
    description: 'ごみの収集日に、出せるごみをお知らせします',
    importance: 4, // 高（音が鳴り、画面上部にも表示）
    visibility: 1,
    vibration: true,
  }).catch((err: unknown) => {
    channelReady = null
    throw err
  })
  return channelReady
}

/** date の通知時刻に出す通知 1 件分の中身（タイトル・本文）。予約されない日は null */
export function buildNotificationContent(date: Date, data: AppData): { title: string; body: string } | null {
  const garbage = getGarbageToNotify(date, data)
  const { isTomorrow } = getReminderTarget(date, data.reminder)
  const text = buildReminderText(garbage, data.reminder.deadline, isTomorrow)
  if (!text) return null
  const icons = garbage.map((g) => g.icon).join('')
  let body = text
  // 「溜まっているときだけ」のときは、いまの溜まり具合も添える（例: 燃えるごみ 🔴いっぱい）
  if (data.reminder.mode === 'whenFull') {
    const levels = garbage.map((g) => {
      const level = getFillLevel(data.status, g.id)
      return `${g.name} ${fillIcon(level)}${fillLabel(level)}`
    })
    body += `\n${levels.join('、')}`
  }
  return { title: `${icons} ${isTomorrow ? '明日' : '今日'}はごみの日です`, body }
}

/** 「アラームとリマインダー」（正確な時刻での通知）が許可されているか */
export async function canUseExactAlarm(): Promise<boolean> {
  try {
    const { exact_alarm } = await LocalNotifications.checkExactNotificationSetting()
    return exact_alarm === 'granted'
  } catch {
    return true // 古い Android では設定自体が無い（常に許可）
  }
}

// 予約し直しが重ならないように、順番に実行する
let queue: Promise<unknown> = Promise.resolve()

/**
 * 今日から DAYS_AHEAD 日分の通知を予約し直す。
 * 通知の許可が無いときは予約しない（許可を求める画面は、設定画面のボタンから出します）。
 */
export function rescheduleReminders(data: AppData): Promise<number> {
  const run = queue.then(() => doReschedule(data))
  queue = run.catch(() => undefined)
  return run
}

async function doReschedule(data: AppData): Promise<number> {
  if (!isNativeApp()) return 0

  // 以前に予約した収集日の通知を取り消す
  const { notifications: pending } = await LocalNotifications.getPending()
  const old = pending.filter((n) => isReminderId(n.id))
  if (old.length > 0) await LocalNotifications.cancel({ notifications: old.map((n) => ({ id: n.id })) })

  if (!data.reminder.enabled) return 0
  const { display } = await LocalNotifications.checkPermissions()
  if (display !== 'granted') return 0
  await ensureChannel()

  // 正確なアラームが許可されていないときは「だいたいの時刻」で予約する
  // （許可が無いまま正確なアラームを頼むと、そのたびに設定画面が開いてしまうため）
  const exact = await canUseExactAlarm()

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const list: LocalNotificationSchema[] = []
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = addDays(today, i)
    const at = atTime(date, data.reminder.time)
    if (at.getTime() <= now.getTime()) continue
    const content = buildNotificationContent(date, data)
    if (!content) continue
    list.push({
      id: idForDate(date),
      title: content.title,
      body: content.body,
      largeBody: content.body,
      channelId: CHANNEL_ID,
      schedule: { at, allowWhileIdle: true },
      isExactNotification: exact,
    })
  }
  if (list.length > 0) await LocalNotifications.schedule({ notifications: list })
  return list.length
}

/** ID（例: 20261215）から日付に戻す */
function dateFromId(id: number): Date {
  return new Date(Math.floor(id / 10000), Math.floor(id / 100) % 100 - 1, id % 100)
}

/**
 * 予約済みの収集日の通知（日時の早い順）。
 * 通知済みのものも記録に残るので、これからの分（time の時刻がまだ来ていない日）だけを返す。
 */
export async function getUpcomingReminders(time: string): Promise<{ at: Date; body: string }[]> {
  if (!isNativeApp()) return []
  const { notifications } = await LocalNotifications.getPending()
  const now = Date.now()
  return notifications
    .filter((n) => isReminderId(n.id))
    .map((n) => ({ at: atTime(dateFromId(n.id), time), body: n.body }))
    .filter((n) => n.at.getTime() > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
}

export type PermissionState = 'granted' | 'denied' | 'prompt'

/** 通知の許可の状態 */
export async function checkNotificationPermission(): Promise<PermissionState> {
  const { display } = await LocalNotifications.checkPermissions()
  return display === 'granted' ? 'granted' : display === 'denied' ? 'denied' : 'prompt'
}

/** 通知の許可を求める（Android 13 以降で確認画面が出ます） */
export async function requestNotificationPermission(): Promise<boolean> {
  const { display } = await LocalNotifications.requestPermissions()
  return display === 'granted'
}

/** 「アラームとリマインダー」の設定画面を開く（Android 12 以降） */
export async function openExactAlarmSetting(): Promise<boolean> {
  const { exact_alarm } = await LocalNotifications.changeExactNotificationSetting()
  return exact_alarm === 'granted'
}

/** 動作確認用：seconds 秒後にテスト通知を出す */
export async function sendTestNotification(data: AppData, seconds = 5): Promise<void> {
  await ensureChannel()
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  // 今日か、次の収集日の文言を使う（無ければ固定の文言）
  let content: { title: string; body: string } | null = null
  for (let i = 0; i < 14 && !content; i++) {
    content = buildNotificationContent(addDays(today, i), { ...data, reminder: { ...data.reminder, enabled: true } })
  }
  content ??= { title: '🗑️ テスト通知', body: '通知は正しく届いています' }
  await LocalNotifications.schedule({
    notifications: [
      {
        id: TEST_ID,
        title: `【テスト】${content.title}`,
        body: content.body,
        largeBody: content.body,
        channelId: CHANNEL_ID,
        schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true },
        isExactNotification: await canUseExactAlarm(),
      },
    ],
  })
}

/** アプリが前面に戻ってきたときに呼ばれる処理を登録する（予約の延長用）。解除関数を返す */
export function onAppResume(callback: () => void): () => void {
  if (!isNativeApp()) return () => {}
  const handle = App.addListener('resume', callback)
  return () => {
    void handle.then((h) => h.remove())
  }
}
