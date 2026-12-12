import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { GarbageType, ReminderSettings, WeeklySchedule } from '../types/garbage'

/** 端末内に保存するアプリのデータ一式 */
export interface AppData {
  garbageTypes: GarbageType[]
  schedule: WeeklySchedule
  reminder: ReminderSettings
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
  const [garbageTypes, schedule, reminder] = await Promise.all([
    db.get('settings', 'garbageTypes'),
    db.get('settings', 'schedule'),
    db.get('settings', 'reminder'),
  ])
  return {
    garbageTypes: (garbageTypes as GarbageType[] | undefined) ?? fallback.garbageTypes,
    schedule: (schedule as WeeklySchedule | undefined) ?? fallback.schedule,
    reminder: (reminder as ReminderSettings | undefined) ?? fallback.reminder,
  }
}

/** 1 項目を保存する */
export async function saveSetting<K extends SettingKey>(key: K, value: AppData[K]): Promise<void> {
  const db = await getDB()
  await db.put('settings', value, key)
}
