import { useEffect, useState } from 'react'
import { HomePage } from './pages/HomePage'
import { SettingsPage } from './pages/SettingsPage'
import { StatusPage } from './pages/StatusPage'
import { useAppData } from './storage/useAppData'

type Page = 'home' | 'status' | 'settings'

const TABS: { page: Page; label: string }[] = [
  { page: 'home', label: 'ホーム' },
  { page: 'status', label: 'ごみの状態' },
  { page: 'settings', label: '設定' },
]

function App() {
  const [page, setPage] = useState<Page>('home')
  const { data, update } = useAppData()
  const theme = data?.theme ?? 'light'

  // テーマを <html data-theme="dark"> に反映して、CSS で色を切り替える
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121212' : '#2e7d32')
  }, [theme])

  let content
  if (!data) {
    content = <p className="hint">読み込み中…</p>
  } else if (page === 'home') {
    content = <HomePage types={data.garbageTypes} schedule={data.schedule} status={data.status} />
  } else if (page === 'status') {
    content = <StatusPage data={data} update={update} />
  } else {
    content = <SettingsPage data={data} update={update} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>ごみ収集カレンダー</h1>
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
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
