import { useEffect, useState } from 'react'
import { isSameDay } from './date'

/** 今日の 0 時の Date */
function startOfToday(): Date {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/**
 * 「今日」の日付を返すフック。
 * アプリを開いたまま日付が変わったときや、スマホで裏に回していたアプリを
 * 再び表示したときにも、自動で新しい日付に切り替わります。
 */
export function useToday(): Date {
  const [today, setToday] = useState(startOfToday)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const refresh = () => {
      const next = startOfToday()
      setToday((prev) => (isSameDay(prev, next) ? prev : next))
    }

    // 次の 0 時ちょうど（＋少し余裕）に更新する
    const scheduleMidnight = () => {
      clearTimeout(timer)
      const now = new Date()
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = setTimeout(() => {
        refresh()
        scheduleMidnight()
      }, nextMidnight.getTime() - now.getTime() + 1000)
    }

    // スマホではアプリが裏にある間タイマーが止まることがあるので、表示されたときにも確認する
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        refresh()
        scheduleMidnight()
      }
    }

    scheduleMidnight()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [])

  return today
}

/**
 * 現在時刻を返すフック（1 分ごと、およびアプリを再表示したときに更新）。
 * 「ごみ出し時刻を過ぎたか」の判定に使います。
 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = setInterval(refresh, 60 * 1000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [])

  return now
}
