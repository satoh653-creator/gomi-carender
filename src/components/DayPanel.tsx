import { fillIcon, fillLabel } from '../data/fillLevels'
import type { GarbageStatus, GarbageType } from '../types/garbage'
import { WEEKDAY_LABELS } from '../utils/date'
import { getFillLevel } from '../utils/reminder'

interface Props {
  /** 箱の上のラベル（「今日」「明日」） */
  label: string
  date: Date
  garbage: GarbageType[]
  status: GarbageStatus
  /** 箱の下に出す締め切り（例:「8:30 まで」）。空文字なら出さない */
  deadlineText: string
  /** 強調表示する（タイトルと同じ色にする） */
  active: boolean
  /** 「出した！」を押したとき（その種類の状態を「余裕」に戻す） */
  onThrown: (typeId: string) => void
}

/** ホーム画面：今日・明日それぞれの箱（大きな日付＋出せるごみ＋「出した！」ボタン） */
export function DayPanel({ label, date, garbage, status, deadlineText, active, onThrown }: Props) {
  return (
    <section className={`day-panel ${active ? 'is-active' : ''}`} aria-current={active ? 'date' : undefined}>
      <div className="day-panel-head">
        <span className="day-panel-label">{label}</span>
        <div className="day-panel-date">
          <span className="day-panel-num">{date.getDate()}</span>
          <span className="day-panel-md">
            {date.getMonth() + 1}月・{WEEKDAY_LABELS[date.getDay()]}曜日
          </span>
        </div>
      </div>

      <div className="day-panel-body">
        {garbage.length === 0 ? (
          <div className="day-panel-none">
            <span>😌</span>
            <small>出せるごみはありません</small>
          </div>
        ) : (
          <ul className="day-items">
            {garbage.map((g) => {
              const level = getFillLevel(status, g.id)
              const thrown = level === 'empty'
              return (
                <li key={g.id} className="day-item" style={{ borderLeftColor: g.color }}>
                  <div className="day-item-top">
                    <span className="day-item-icon">{g.icon}</span>
                    <span className="day-item-text">
                      <strong title={g.name}>{g.name}</strong>
                      <small>
                        {fillIcon(level)} {fillLabel(level)}
                      </small>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="thrown-button"
                    disabled={thrown}
                    onClick={() => onThrown(g.id)}
                    aria-label={`${g.name}を出した（状態を「${fillLabel('empty')}」に戻す）`}
                  >
                    {thrown ? '✓ 出した' : '出した！'}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {garbage.length > 0 && deadlineText && <p className="day-panel-deadline">⏰ {deadlineText}</p>}
      </div>
    </section>
  )
}
