/** 背景色に対して読みやすい文字色（黒 or 白）を返す */
export function readableTextColor(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return '#fff'
  const n = parseInt(m[1], 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  // 黒文字と白文字のコントラスト比を比べて、高いほうを選ぶ
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? '#1a1a1a' : '#fff'
}
