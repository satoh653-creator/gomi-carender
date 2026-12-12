import { useState } from 'react'
import { HomePage } from './pages/HomePage'
import { SettingsPage } from './pages/SettingsPage'
import { useAppData } from './storage/useAppData'

type Page = 'home' | 'settings'

function App() {
  const [page, setPage] = useState<Page>('home')
  const { data, update } = useAppData()

  let content
  if (!data) {
    content = <p className="hint">読み込み中…</p>
  } else if (page === 'home') {
    content = <HomePage types={data.garbageTypes} schedule={data.schedule} />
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
        <button type="button" className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>
          ホーム
        </button>
        <button
          type="button"
          className={page === 'settings' ? 'active' : ''}
          onClick={() => setPage('settings')}
        >
          設定
        </button>
      </nav>
    </div>
  )
}

export default App
