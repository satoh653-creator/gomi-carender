import { useCallback, useEffect, useState } from 'react'
import {
  defaultGarbageTypes,
  defaultReminder,
  defaultSchedule,
  defaultWeekRules,
  defaultStatus,
  defaultTheme,
  defaultEvents,
  defaultHeaderColor,
  defaultHeaderTextColor,
} from '../data/defaultData'
import { loadAppData, saveSetting, type AppData } from './db'

const fallback: AppData = {
  garbageTypes: defaultGarbageTypes,
  schedule: defaultSchedule,
  weekRules: defaultWeekRules,
  reminder: defaultReminder,
  status: defaultStatus,
  theme: defaultTheme,
  events: defaultEvents,
  headerColor: defaultHeaderColor,
  headerTextColor: defaultHeaderTextColor,
}

/**
 * アプリのデータを読み込み、変更したら自動で端末内 (IndexedDB) に保存するフック。
 * data が null の間は読み込み中。
 */
export function useAppData() {
  const [data, setData] = useState<AppData | null>(null)

  useEffect(() => {
    loadAppData(fallback)
      .then(setData)
      .catch((err: unknown) => {
        console.error('データの読み込みに失敗しました', err)
        setData(fallback)
      })
  }, [])

  const update = useCallback(<K extends keyof AppData>(key: K, value: AppData[K]) => {
    setData((prev) => (prev ? { ...prev, [key]: value } : prev))
    saveSetting(key, value).catch((err: unknown) => {
      console.error('データの保存に失敗しました', err)
    })
  }, [])

  return { data, update }
}
