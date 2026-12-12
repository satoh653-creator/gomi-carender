import type { GarbageStatus, GarbageType, ReminderSettings, Theme, WeeklySchedule } from '../types/garbage'

/**
 * 初期データ（サンプル）。
 * 後で設定画面から自分で編集できるようにし、保存先は端末内 (IndexedDB) にします。
 */
export const defaultGarbageTypes: GarbageType[] = [
  { id: 'burnable', name: '燃えるごみ', color: '#e57373' },
  { id: 'nonburnable', name: '燃えないごみ', color: '#64b5f6' },
  { id: 'plastic', name: 'プラスチック', color: '#ffb74d' },
  { id: 'cans-bottles', name: '缶・びん', color: '#81c784' },
  { id: 'paper', name: '古紙', color: '#a1887f' },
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

export const defaultReminder: ReminderSettings = {
  enabled: false,
  time: '07:00',
  mode: 'daily',
  threshold: 'full',
}

/** 溜まり具合の初期値（未入力の種類は「まだ大丈夫」として扱います） */
export const defaultStatus: GarbageStatus = {}

export const defaultTheme: Theme = 'light'
