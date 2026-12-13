import { useEffect, useState } from 'react'
import { CalendarPage } from './pages/CalendarPage'
import { HomePage } from './pages/HomePage'
import { SettingsPage } from './pages/SettingsPage'
import { StatusPage } from './pages/StatusPage'
import { defaultHeaderColor, defaultHeaderTextColor } from './data/defaultData'
import { useAppData } from './storage/useAppData'
import { useToday } from './utils/useToday'
import { useReminderScheduler } from './notifications/useReminderScheduler'

type Page = 'home' | 'calendar' | 'status' | 'settings'

const TABS: { page: Page; label: string; icon: string }[] = [
  { page: 'home', label: 'ホーム', icon: '🏠' },
  { page: 'calendar', label: 'カレンダー', icon: '📅' },
  { page: 'status', label: 'ごみの状態', icon: '🗑️' },
  { page: 'settings', label: '設定', icon: '⚙️' },
]

function App() {
  const [page, setPage] = useState<Page>('home')
  const { data, update } = useAppData()
  const today = useToday()
  // Android アプリでは、設定に合わせて通知を自動で予約する
  useReminderScheduler(data)
  const theme = data?.theme ?? 'light'
  const headerColor = data?.headerColor ?? defaultHeaderColor
  const headerTextColor = data?.headerTextColor ?? defaultHeaderTextColor

  // テーマを <html data-theme="dark"> に、タイトルの背景色・文字色を CSS 変数に反映する
  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.setProperty('--header-bg', headerColor)
    root.style.setProperty('--header-text', headerTextColor)
    // スマホのステータスバーの色もヘッダーに合わせる
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', headerColor)
  }, [theme, headerColor, headerTextColor])

  let content
  if (!data) {
    content = <p className="hint">読み込み中…</p>
  } else if (page === 'home') {
    content = <HomePage data={data} update={update} />
  } else if (page === 'calendar') {
    content = <CalendarPage data={data} update={update} />
  } else if (page === 'status') {
    content = <StatusPage data={data} update={update} />
  } else {
    content = <SettingsPage data={data} update={update} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>ごみ収集カレンダー</h1>
        <span className="app-header-month">
          {today.getFullYear()}年{today.getMonth() + 1}月
        </span>
      </header>
      <main>{content}</main>
      <nav className="app-nav">
        {TABS.map((t) => (
          <button
            key={t.page}
            type="button"
            className={page === t.page ? 'active' : ''}
            onClick={() => setPage(t.page)}
          >
            <span className="nav-icon">{t.icon}</span>
            <span className="nav-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
