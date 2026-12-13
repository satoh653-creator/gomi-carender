# ごみ収集カレンダー

ごみの収集日を管理するアプリです。Web アプリとして作り、[Capacitor](https://capacitorjs.com/) で Android アプリにしています。

**Android アプリの動かし方・通知の試し方は [docs/android.md](docs/android.md) を見てください。**

## 使っている技術（すべて無料）

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) … 画面を作るためのライブラリと言語
- [Vite](https://vite.dev/) … 開発用サーバーとビルドツール
- [idb](https://github.com/jakearchibald/idb) … IndexedDB（ブラウザ内のデータベース）を使いやすくするライブラリ
- [GitHub Pages](https://docs.github.com/ja/pages) … Web 公開（GitHub Actions で自動公開）
- [Capacitor](https://capacitorjs.com/) … Web アプリを Android アプリにする仕組み（Local Notifications で通知）

## 手元で動かす方法

1. [Node.js](https://nodejs.org/ja) の LTS 版をインストールします（24 以上）。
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
| `npm run android` | ビルドして Android プロジェクト（`android/`）にコピー。この後 Android Studio で実行 |

## フォルダ構成

```
src/
├── App.tsx            画面全体（4つのタブの切り替え）
├── main.tsx           アプリの起動処理
├── index.css          見た目（スタイル）
├── pages/             画面単位のコンポーネント
│   ├── HomePage.tsx       ホーム画面（今日｜明日の箱 + 今週のごみ）
│   ├── CalendarPage.tsx   カレンダー画面（月カレンダー + 予定の追加）
│   ├── StatusPage.tsx     ごみの状態画面（溜まり具合を3段階で入力）
│   └── SettingsPage.tsx   設定画面（ごみの種類・アイコン・曜日・ごみ出し時刻・通知・ブラックモード）
├── components/        画面の部品
│   ├── DayPanel.tsx       ホームの「今日」「明日」の箱（大きな日付・「出した！」ボタン付き）
│   ├── WeekCalendar.tsx   今週のごみ
│   └── MonthCalendar.tsx  月カレンダー
├── types/garbage.ts   データの型（ごみの種類・曜日スケジュール・通知設定・予定）
├── data/
│   ├── defaultData.ts     初期データ（初回起動時のサンプル）
│   ├── garbageIcons.ts    ごみのアイコン一覧
│   └── fillLevels.ts      溜まり具合の表示名（「いっぱい」など。ここを直すと全画面に反映）
├── utils/
│   ├── date.ts            日付まわりの計算（第2・第4◯曜日などの判定も）
│   ├── reminder.ts        その日に通知するごみの判定（毎回 / 溜まっているときだけ）
│   └── useToday.ts        「今日」の日付と現在時刻（日付が変わったら自動で切り替わる）
├── storage/           端末内保存（IndexedDB）
│   ├── db.ts              保存・読み込み処理
│   └── useAppData.ts      画面からデータを使うためのフック
└── notifications/     リマインド通知（Android アプリのみ）
    ├── scheduler.ts            通知の予約・許可・テスト通知
    ├── useReminderScheduler.ts 設定が変わったら自動で予約し直すフック
    └── NotificationPanel.tsx   設定画面の「通知の許可・テスト・予約状況」欄
android/               Android アプリのプロジェクト（Android Studio で開く）
capacitor.config.ts    Capacitor の設定（アプリ名・ID など）
docs/android.md        Android アプリの動かし方・通知の試し方
```

## Android アプリ（APK）の自動作成

GitHub Actions（`.github/workflows/android.yml`）が APK を自動で作ります。プルリクエストでは実行結果の **Artifacts** から、main に取り込んだ後は **Releases →「Android アプリ（最新版）」** からダウンロードできます。詳しくは [docs/android.md](docs/android.md)。

## Web 公開（GitHub Pages）

`main` ブランチに変更が取り込まれると、GitHub Actions（`.github/workflows/deploy.yml`）が自動でビルドして GitHub Pages に公開します。

- 公開先: https://satoh653-creator.github.io/gomi-carender/
- 初回だけ、リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にしてください。
- 無料プランでは、GitHub Pages はリポジトリが **Public（公開）** のときだけ使えます。

### スマホのホーム画面に追加する（Android / Chrome）

公開先の URL を Chrome で開き、右上の「︙」メニュー →「ホーム画面に追加」（または「アプリをインストール」）を選ぶと、アプリのように起動できます。

## 今後の予定

1. ✅ 雛形の作成
2. ✅ 設定画面で曜日ごとのごみの種類を入力し、IndexedDB に保存
3. ✅ GitHub Pages で公開してスマホから使えるようにする
4. ✅ Capacitor で Android アプリ化し、リマインド通知を追加（APK は GitHub Actions で自動作成）
5. 自治体のオープンデータ（CSV）の取り込み
