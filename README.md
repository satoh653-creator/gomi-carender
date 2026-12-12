# ごみ収集カレンダー

ごみの収集日を管理するアプリです。Android スマホでの利用を想定した Web アプリ（後で Android アプリ化）です。

## 使っている技術（すべて無料）

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) … 画面を作るためのライブラリと言語
- [Vite](https://vite.dev/) … 開発用サーバーとビルドツール
- [idb](https://github.com/jakearchibald/idb) … IndexedDB（ブラウザ内のデータベース）を使いやすくするライブラリ
- 今後追加予定: Capacitor（Android アプリ化・通知）、GitHub Pages（Web 公開）

## 手元で動かす方法

1. [Node.js](https://nodejs.org/ja) の LTS 版をインストールします（22 以上）。
2. このリポジトリを手元にダウンロード（clone）します。
   ```sh
   git clone https://github.com/satoh653-creator/gomi-carender.git
   cd gomi-carender
   ```
3. 必要なライブラリをインストールします（初回のみ）。
   ```sh
   npm install
   ```
4. 開発用サーバーを起動します。
   ```sh
   npm run dev
   ```
   表示された `http://localhost:5173/` をブラウザで開くとアプリが表示されます。
   ファイルを編集して保存すると、画面が自動で更新されます。

### その他のコマンド

| コマンド | 内容 |
| --- | --- |
| `npm run build` | 公開用のファイルを `dist/` に作成 |
| `npm run preview` | ビルドしたものを手元で確認 |
| `npm run lint` | コードのチェック |

## フォルダ構成

```
src/
├── App.tsx            画面全体（ホーム / 設定 の切り替え）
├── main.tsx           アプリの起動処理
├── index.css          見た目（スタイル）
├── pages/             画面単位のコンポーネント
│   ├── HomePage.tsx       ホーム画面（今日のごみ + カレンダー）
│   └── SettingsPage.tsx   設定画面（ごみの種類・曜日・通知時刻）
├── components/        画面の部品
│   ├── TodayGarbage.tsx   今日出せるごみの表示
│   └── MonthCalendar.tsx  月カレンダー
├── types/garbage.ts   データの型（ごみの種類・曜日スケジュール・通知設定）
├── data/defaultData.ts 初期データ（初回起動時のサンプル）
├── utils/date.ts      日付まわりの計算
├── storage/           端末内保存（IndexedDB）
│   ├── db.ts              保存・読み込み処理
│   └── useAppData.ts      画面からデータを使うためのフック
└── notifications/     リマインド通知 … Android 化のときに実装
```

## 今後の予定

1. ✅ 雛形の作成
2. ✅ 設定画面で曜日ごとのごみの種類を入力し、IndexedDB に保存
3. GitHub Pages で公開してスマホから使えるようにする
4. Capacitor で Android アプリ化し、リマインド通知を追加
5. 自治体のオープンデータ（CSV）の取り込み
