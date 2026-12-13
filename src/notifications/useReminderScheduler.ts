import { useEffect, useRef } from 'react'
import type { AppData } from '../storage/db'
import { isNativeApp, onAppResume, rescheduleReminders } from './scheduler'

/**
 * 通知の予約を、設定・ごみの状態の変化に合わせて自動で更新するフック（Android アプリのみ）。
 * アプリを開き直したときにも予約し直すので、毎日使っていれば常に 30 日先まで予約されます。
 */
export function useReminderScheduler(data: AppData | null) {
  const latest = useRef(data)
  useEffect(() => {
    latest.current = data
  }, [data])

  const { reminder, schedule, weekRules, garbageTypes, status } = data ?? {}

  useEffect(() => {
    if (!isNativeApp() || !latest.current) return
    // 入力中に何度も予約し直さないよう、少し待ってから実行する
    const timer = setTimeout(() => {
      if (latest.current) rescheduleReminders(latest.current).catch((err: unknown) => console.error('通知の予約に失敗しました', err))
    }, 800)
    return () => clearTimeout(timer)
  }, [reminder, schedule, weekRules, garbageTypes, status])

  useEffect(
    () =>
      onAppResume(() => {
        if (latest.current) rescheduleReminders(latest.current).catch((err: unknown) => console.error('通知の予約に失敗しました', err))
      }),
    [],
  )
}
