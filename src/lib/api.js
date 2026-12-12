// Local helpers — no external API / backend calls.
import { t } from './i18n.js'

export const IS_APPLE = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)
export const IS_ANDROID = /Android/.test(navigator.userAgent)
export const BIO = () => IS_APPLE
  ? 'Face ID / Touch ID'
  : IS_ANDROID ? t('fingerprint or face unlock') : t('your fingerprint, face or PIN')
export const webauthnOK = () => false

export async function api() {
  return {}
}

export async function passkeyRegister(name) {
  return { id: 'local_' + Date.now(), name: name || 'Local' }
}

export async function passkeyLogin() {
  try {
    const raw = localStorage.getItem('gym_user')
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return { id: 'local_' + Date.now(), name: 'Local' }
}
