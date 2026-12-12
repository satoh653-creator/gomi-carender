import type { FillLevel } from '../types/garbage'

/**
 * 溜まり具合の表示名。表現を変えたいときはここだけ直せば全画面に反映されます。
 * 並び順は画面に表示する順番です。
 */
export const FILL_LEVELS: { level: FillLevel; label: string; icon: string }[] = [
  { level: 'empty', label: '余裕', icon: '🟢' },
  { level: 'half', label: 'そこそこ', icon: '🟡' },
  { level: 'full', label: 'いっぱい', icon: '🔴' },
]

export function fillLabel(level: FillLevel): string {
  return FILL_LEVELS.find((f) => f.level === level)?.label ?? ''
}

export function fillIcon(level: FillLevel): string {
  return FILL_LEVELS.find((f) => f.level === level)?.icon ?? ''
}
