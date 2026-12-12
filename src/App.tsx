import { useState } from 'react'
import { HomePage } from './pages/HomePage'
import { SettingsPage } from './pages/SettingsPage'

type Page = 'home' | 'settings'

function App() {
  const [page, setPage] = useState<Page>('home')

  return (
    <div className="app">
      <header className="app-header">
        <h1>ごみ収集カレンダー</h1>
      </header>
      <main>{page === 'home' ? <HomePage /> : <SettingsPage />}</main>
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
