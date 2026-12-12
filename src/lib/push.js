// Local notification helpers — zero server dependencies
import { t } from './i18n.js'

export const pushSupported = () => 'Notification' in window
export const pushPermission = () => (pushSupported() ? Notification.permission : 'unsupported')

export async function enablePush() {
  if (!pushSupported()) throw new Error(t('Push notifications are not supported in this browser'))
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw new Error(t('Notifications permission was not granted'))
}

export async function disablePush() {
  // Browser does not support programmatic revoking of notification permission
}

export async function sendTestPush() {
  if (!pushSupported()) return
  if (Notification.permission === 'granted') {
    new Notification('GymMax', { body: 'GymMax', icon: 'icon-512.png' })
  }
}
