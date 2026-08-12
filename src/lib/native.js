import { Capacitor } from '@capacitor/core'
import { App as NativeApp } from '@capacitor/app'
import { Network } from '@capacitor/network'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'

let initialized = false

export async function initializeNativeBridge() {
  if (initialized || !Capacitor.isNativePlatform()) return
  initialized = true

  await StatusBar.setStyle({ style: Style.Dark })
  if (Capacitor.getPlatform() === 'android') {
    await StatusBar.setBackgroundColor({ color: '#0D3221' })
  }

  await NativeApp.addListener('appUrlOpen', ({ url }) => {
    try {
      const destination = new URL(url)
      const route = `${destination.pathname}${destination.search}${destination.hash}`
      if (route.startsWith('/')) window.location.assign(route)
    } catch {
      // Ignore malformed external URLs; never route an unvalidated string.
    }
  })

  const status = await Network.getStatus()
  window.dispatchEvent(new CustomEvent('cancha:network', { detail: status }))
  await Network.addListener('networkStatusChange', (nextStatus) => {
    window.dispatchEvent(new CustomEvent('cancha:network', { detail: nextStatus }))
  })

  await SplashScreen.hide()
}
