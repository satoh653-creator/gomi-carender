/** ごみの種類 */
export interface GarbageType {
  id: string
  /** 表示名（例: 燃えるごみ） */
  name: string
  /** カレンダーなどで使う色 */
  color: string
  /** アイコン（絵文字） */
  icon: string
}

/** 曜日 (0 = 日曜 〜 6 = 土曜。JavaScript の Date#getDay() と同じ) */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** 曜日ごとに出せるごみの種類 ID の一覧 */
export type WeeklySchedule = Record<Weekday, string[]>

/**
 * 「第何週か」の指定。キーは "曜日:ごみの種類 ID"（例: "3:cans-bottles"）、
 * 値はその月の第何週に出せるか（1〜5）。キーが無い・空なら「毎週」。
 * 例: { "3:cans-bottles": [2, 4] } → 缶・びんは第2・第4水曜日
 */
export type WeekRules = Record<string, number[]>

/** ごみの溜まり具合（3段階） */
export type FillLevel = 'empty' | 'half' | 'full'

/** ごみの種類 ID ごとの溜まり具合 */
export type GarbageStatus = Record<string, FillLevel>

/**
 * 通知のパターン
 * - daily: 収集日には毎回通知する
 * - whenFull: その日に出せるごみが溜まっているときだけ通知する
 */
export type ReminderMode = 'daily' | 'whenFull'

/** リマインド通知の設定 */
export interface ReminderSettings {
  enabled: boolean
  /** "HH:mm" 形式（例: "07:00"） */
  time: string
  mode: ReminderMode
  /** whenFull のとき、どの段階から通知するか（full: いっぱいのときだけ / half: そこそこ以上） */
  threshold: Exclude<FillLevel, 'empty'>
  /** ごみ出しの締め切り時刻 "HH:mm"（空文字なら未設定）。通知の文言に使う */
  deadline: string
}

/** カレンダーに手動で追加する予定 */
export interface CalendarEvent {
  id: string
  /** "YYYY-MM-DD" */
  date: string
  title: string
  /** "HH:mm"（空文字なら終日） */
  time: string
}

/** 画面のテーマ */
export type Theme = 'light' | 'dark'
