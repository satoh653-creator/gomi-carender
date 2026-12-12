/** ごみの種類 */
export interface GarbageType {
  id: string
  /** 表示名（例: 燃えるごみ） */
  name: string
  /** カレンダーなどで使う色 */
  color: string
}

/** 曜日 (0 = 日曜 〜 6 = 土曜。JavaScript の Date#getDay() と同じ) */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** 曜日ごとに出せるごみの種類 ID の一覧 */
export type WeeklySchedule = Record<Weekday, string[]>

/** リマインド通知の設定 */
export interface ReminderSettings {
  enabled: boolean
  /** "HH:mm" 形式（例: "07:00"） */
  time: string
}
