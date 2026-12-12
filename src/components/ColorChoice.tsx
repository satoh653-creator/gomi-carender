interface Props {
  /** 読み上げ用の名前（例: タイトルの背景色） */
  label: string
  value: string
  defaultValue: string
  presets: { color: string; label: string }[]
  onChange: (color: string) => void
}

/** 色の候補から選ぶ / 好きな色を選ぶ / 元に戻す、をまとめた部品 */
export function ColorChoice({ label, value, defaultValue, presets, onChange }: Props) {
  const current = value.toLowerCase()
  return (
    <>
      <div className="color-presets" role="radiogroup" aria-label={label}>
        {presets.map((p) => (
          <button
            key={p.color}
            type="button"
            role="radio"
            aria-checked={current === p.color}
            aria-label={p.label}
            title={p.label}
            className={`color-swatch ${current === p.color ? 'selected' : ''}`}
            style={{ backgroundColor: p.color }}
            onClick={() => onChange(p.color)}
          />
        ))}
      </div>
      <div className="reminder-row">
        <label className="reminder-row">
          好きな色を選ぶ
          <input
            type="color"
            className="color-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label}（自由に選ぶ）`}
          />
        </label>
        {current !== defaultValue && (
          <button type="button" className="secondary" onClick={() => onChange(defaultValue)}>
            元に戻す
          </button>
        )}
      </div>
    </>
  )
}
