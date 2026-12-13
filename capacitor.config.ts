import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Capacitor（Web アプリを Android アプリとして包む仕組み）の設定です。
 * `npm run build` で作った dist/ の中身が、そのままアプリの画面になります。
 */
const config: CapacitorConfig = {
  appId: 'io.github.satoh653creator.gomicalendar',
  appName: 'ごみ収集カレンダー',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      // 通知バーに出る小さなアイコン（android/app/src/main/res/drawable/ic_stat_gomi.xml）
      smallIcon: 'ic_stat_gomi',
      iconColor: '#3eb489',
    },
  },
}

export default config
