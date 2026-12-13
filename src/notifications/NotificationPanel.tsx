import { useCallback, useEffect, useState } from 'react'
import type { AppData } from '../storage/db'
import { WEEKDAY_LABELS } from '../utils/date'
import {
  canUseExactAlarm,
  checkNotificationPermission,
  getUpcomingReminders,
  isNativeApp,
  onAppResume,
  openExactAlarmSetting,
  requestNotificationPermission,
  rescheduleReminders,
  sendTestNotification,
  type PermissionState,
} from './scheduler'

interface Props {
  data: AppData
}

function formatAt(at: Date): string {
  const hh = String(at.getHours()).padStart(2, '0')
  const mm = String(at.getMinutes()).padStart(2, '0')
  return `${at.getMonth() + 1}/${at.getDate()}（${WEEKDAY_LABELS[at.getDay()]}）${hh}:${mm}`
}

/**
 * 設定画面の「リマインド通知」の下に出す、通知の許可・テスト・予約状況の欄。
 * Android アプリでだけ表示します（Web 版では案内文のみ）。
 */
export function NotificationPanel({ data }: Props) {
  const native = isNativeApp()
  const [permission, setPermission] = useState<PermissionState | null>(null)
  const [exact, setExact] = useState<boolean | null>(null)
  const [upcoming, setUpcoming] = useState<{ at: Date; body: string }[]>([])
  const [message, setMessage] = useState('')

  const refresh = useCallback(async () => {
    if (!native) return
    setPermission(await checkNotificationPermission())
    setExact(await canUseExactAlarm())
    setUpcoming(await getUpcomingReminders(data.reminder.time))
  }, [native, data.reminder.time])

  // 設定が変わると自動で予約し直されるので、少し遅れて予約状況を読み直す
  useEffect(() => {
    if (!native) return
    const timer = setTimeout(() => void refresh(), 1500)
    return () => clearTimeout(timer)
  }, [native, refresh, data])

  // 許可の設定画面から戻ってきたときにも読み直す
  useEffect(() => onAppResume(() => void refresh()), [refresh])

  if (!native) {
    return <p className="hint">※ 通知は Android アプリ版で届きます（Web 版では設定の保存のみ）。</p>
  }

  const askPermission = async () => {
    const ok = await requestNotificationPermission()
    if (!ok) setMessage('通知が許可されませんでした。スマホの「設定 → アプリ → ごみ収集カレンダー → 通知」から許可できます。')
    else setMessage('')
    await rescheduleReminders(data)
    await refresh()
  }

  const askExact = async () => {
    await openExactAlarmSetting()
    await rescheduleReminders(data)
    await refresh()
  }

  const test = async () => {
    if (permission !== 'granted' && !(await requestNotificationPermission())) {
      setMessage('通知が許可されていないため、テスト通知を送れません。')
      await refresh()
      return
    }
    await sendTestNotification(data, 5)
    setMessage('5秒後にテスト通知が届きます。ホーム画面に戻って待ってみてください。')
    await refresh()
  }

  return (
    <div className="notify-panel">
      <div className="notify-row">
        <span>通知の許可：{permission === 'granted' ? '✅ 許可済み' : '⚠️ 未許可'}</span>
        {permission !== 'granted' && (
          <button type="button" className="primary" onClick={() => void askPermission()}>
            許可する
          </button>
        )}
      </div>
      <div className="notify-row">
        <span>正確な時刻で通知：{exact ? '✅ オン' : '⚠️ オフ（数分遅れることがあります）'}</span>
        {exact === false && (
          <button type="button" className="secondary" onClick={() => void askExact()}>
            設定を開く
          </button>
        )}
      </div>
      <div className="notify-row">
        <button type="button" className="secondary" onClick={() => void test()}>
          🔔 テスト通知を送る（5秒後）
        </button>
      </div>
      {message && <p className="hint">{message}</p>}
      {data.reminder.enabled && permission === 'granted' && (
        <div className="notify-upcoming">
          <strong>予約済みの通知（{upcoming.length}件）</strong>
          {upcoming.length === 0 ? (
            <p className="hint">これから30日の間に通知する日はありません。</p>
          ) : (
            <ul>
              {upcoming.slice(0, 3).map((u) => (
                <li key={u.at.getTime()}>
                  {formatAt(u.at)}　{u.body.split('\n')[0]}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="hint">
        ※ 通知が遅れる・届かないときは、スマホの「設定 → アプリ → ごみ収集カレンダー → バッテリー」で「制限なし」にしてください。
      </p>
    </div>
  )
}
