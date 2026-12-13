import type {
  CalendarEvent,
  GarbageStatus,
  GarbageType,
  ReminderSettings,
  Theme,
  WeekRules,
  WeeklySchedule,
} from '../types/garbage'

/**
 * 初期データ（サンプル）。
 * 後で設定画面から自分で編集できるようにし、保存先は端末内 (IndexedDB) にします。
 */
export const defaultGarbageTypes: GarbageType[] = [
  { id: 'burnable', name: '燃えるごみ', color: '#e57373', icon: '🔥' },
  { id: 'nonburnable', name: '燃えないごみ', color: '#64b5f6', icon: '🔩' },
  { id: 'plastic', name: 'プラスチック', color: '#ffb74d', icon: '🧴' },
  { id: 'cans-bottles', name: '缶・びん', color: '#81c784', icon: '🥫' },
  { id: 'paper', name: '古紙', color: '#a1887f', icon: '📰' },
]

export const defaultSchedule: WeeklySchedule = {
  0: [],
  1: ['burnable'],
  2: ['plastic'],
  3: ['cans-bottles'],
  4: ['burnable'],
  5: ['paper'],
  6: [],
}

/** 第何週の指定の初期値（空 = すべて毎週） */
export const defaultWeekRules: WeekRules = {}

export const defaultReminder: ReminderSettings = {
  enabled: false,
  time: '07:00',
  mode: 'daily',
  threshold: 'full',
  deadline: '',
}

/** 溜まり具合の初期値（未入力の種類は「余裕」として扱います） */
export const defaultStatus: GarbageStatus = {}

export const defaultTheme: Theme = 'light'

/** タイトル部分（ヘッダー）の背景色の初期値：ミントグリーン */
export const defaultHeaderColor = '#3eb489'

/** タイトルの文字色の初期値：白 */
export const defaultHeaderTextColor = '#ffffff'

/** 設定画面で選べるタイトル文字色の候補 */
export const HEADER_TEXT_COLOR_PRESETS: { color: string; label: string }[] = [
  { color: '#ffffff', label: '白' },
  { color: '#1a1a1a', label: '黒' },
  { color: '#1b5e20', label: '深緑' },
  { color: '#1a237e', label: '紺' },
  { color: '#5d4037', label: '茶' },
  { color: '#c2185b', label: '濃いピンク' },
]

/** 設定画面で選べるヘッダー色の候補 */
export const HEADER_COLOR_PRESETS: { color: string; label: string }[] = [
  { color: '#3eb489', label: 'ミント' },
  { color: '#a0deac', label: '淡いミント' },
  { color: '#2e7d32', label: '深緑' },
  { color: '#42a5f5', label: '空色' },
  { color: '#1a237e', label: '紺' },
  { color: '#f48fb1', label: 'ピンク' },
  { color: '#ffb74d', label: 'オレンジ' },
  { color: '#9575cd', label: 'ラベンダー' },
  { color: '#757575', label: 'グレー' },
  { color: '#212121', label: '黒' },
]

export const defaultEvents: CalendarEvent[] = []
