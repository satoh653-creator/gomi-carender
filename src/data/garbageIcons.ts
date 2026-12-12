/**
 * ごみの種類に設定できるアイコン（絵文字）。
 * 設定画面のアイコン選択に、この順番で表示されます。
 */
export const GARBAGE_ICONS: { icon: string; label: string }[] = [
  { icon: '🔥', label: '燃えるごみ' },
  { icon: '🍌', label: '生ごみ' },
  { icon: '🔩', label: '燃えないごみ' },
  { icon: '🧴', label: 'プラスチック' },
  { icon: '🥫', label: '缶' },
  { icon: '🍾', label: 'びん' },
  { icon: '🥤', label: 'ペットボトル' },
  { icon: '📰', label: '古紙' },
  { icon: '📦', label: '段ボール' },
  { icon: '👕', label: '古布・衣類' },
  { icon: '🔋', label: '有害ごみ・電池' },
  { icon: '💡', label: '蛍光灯・電球' },
  { icon: '🛋️', label: '粗大ごみ' },
  { icon: '🌿', label: '草木・剪定枝' },
  { icon: '♻️', label: '資源ごみ' },
  { icon: '🗑️', label: 'その他' },
]

export const DEFAULT_ICON = '🗑️'

/** 名前からアイコンを推測する（アイコン未設定の古いデータ用） */
export function guessIcon(name: string): string {
  const rules: [RegExp, string][] = [
    [/燃えない|不燃/, '🔩'],
    [/燃える|可燃/, '🔥'],
    [/生ごみ|生ゴミ/, '🍌'],
    [/ペット/, '🥤'],
    [/プラ/, '🧴'],
    [/缶/, '🥫'],
    [/びん|ビン|瓶/, '🍾'],
    [/段ボール|ダンボール/, '📦'],
    [/紙|新聞|雑誌/, '📰'],
    [/布|衣類|服/, '👕'],
    [/電池|有害|危険/, '🔋'],
    [/蛍光|電球/, '💡'],
    [/粗大/, '🛋️'],
    [/草|木|枝/, '🌿'],
    [/資源/, '♻️'],
  ]
  return rules.find(([re]) => re.test(name))?.[1] ?? DEFAULT_ICON
}
