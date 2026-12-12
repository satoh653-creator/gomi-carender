import type { FillLevel } from '../types/garbage'

/**
 * 溜まり具合の表示名。表現を変えたいときはここだけ直せば全画面に反映されます。
 * 並び順は画面に表示する順番です。
 */
export const FILL_LEVELS: { level: FillLevel; label: string; icon: string }[] = [
  { level: 'empty', label: 'まだ大丈夫', icon: '🟢' },
  { level: 'half', label: '半分くらい', icon: '🟡' },
  { level: 'full', label: '満杯', icon: '🔴' },
]

export function fillLabel(level: FillLevel): string {
  return FILL_LEVELS.find((f) => f.level === level)?.label ?? ''
}

export function fillIcon(level: FillLevel): string {
  return FILL_LEVELS.find((f) => f.level === level)?.icon ?? ''
}
