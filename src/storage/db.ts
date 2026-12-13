import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { guessIcon } from '../data/garbageIcons'
import type {
  CalendarEvent,
  GarbageStatus,
  GarbageType,
  ReminderSettings,
  Theme,
  WeekRules,
  WeeklySchedule,
} from '../types/garbage'

/** 端末内に保存するアプリのデータ一式 */
export interface AppData {
  garbageTypes: GarbageType[]
  schedule: WeeklySchedule
  /** 第何週に出すかの指定（指定なしは毎週） */
  weekRules: WeekRules
  reminder: ReminderSettings
  /** ごみの溜まり具合 */
  status: GarbageStatus
  /** 画面のテーマ（ライト / ブラック） */
  theme: Theme
  /** カレンダーに手動で追加した予定 */
  events: CalendarEvent[]
  /** タイトル部分（ヘッダー）の背景色 */
  headerColor: string
  /** タイトルの文字色 */
  headerTextColor: string
}

type SettingKey = keyof AppData

interface GomiDB extends DBSchema {
  /** 設定項目ごとに 1 件ずつ保存する（キー: 'garbageTypes' など） */
  settings: {
    key: SettingKey
    value: AppData[SettingKey]
  }
}

const DB_NAME = 'gomi-calendar'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<GomiDB>> | null = null

function getDB() {
  dbPromise ??= openDB<GomiDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore('settings')
    },
  })
  return dbPromise
}

/** 保存済みのデータを読み込む。まだ保存されていない項目は fallback の値を使う */
export async function loadAppData(fallback: AppData): Promise<AppData> {
  const db = await getDB()
  const [garbageTypes, schedule, reminder, status, theme, events, headerColor, headerTextColor, weekRules] =
    await Promise.all([
    db.get('settings', 'garbageTypes'),
    db.get('settings', 'schedule'),
    db.get('settings', 'reminder'),
    db.get('settings', 'status'),
    db.get('settings', 'theme'),
    db.get('settings', 'events'),
    db.get('settings', 'headerColor'),
    db.get('settings', 'headerTextColor'),
    db.get('settings', 'weekRules'),
  ])
  // アイコンが無い古いデータは、名前からアイコンを推測して補う
  const types = (garbageTypes as Partial<GarbageType>[] | undefined)?.map(
    (t) => ({ ...t, icon: t.icon ?? guessIcon(t.name ?? '') }) as GarbageType,
  )
  return {
    garbageTypes: types ?? fallback.garbageTypes,
    schedule: (schedule as WeeklySchedule | undefined) ?? fallback.schedule,
    weekRules: (weekRules as WeekRules | undefined) ?? fallback.weekRules,
    // 以前のバージョンで保存した設定には新しい項目 (mode など) が無いので、初期値で補う
    reminder: { ...fallback.reminder, ...(reminder as Partial<ReminderSettings> | undefined) },
    status: (status as GarbageStatus | undefined) ?? fallback.status,
    theme: (theme as Theme | undefined) ?? fallback.theme,
    events: (events as CalendarEvent[] | undefined) ?? fallback.events,
    headerColor: (headerColor as string | undefined) ?? fallback.headerColor,
    headerTextColor: (headerTextColor as string | undefined) ?? fallback.headerTextColor,
  }
}

/** 1 項目を保存する */
export async function saveSetting<K extends SettingKey>(key: K, value: AppData[K]): Promise<void> {
  const db = await getDB()
  await db.put('settings', value, key)
}
