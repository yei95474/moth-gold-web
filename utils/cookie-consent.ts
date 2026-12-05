export const COOKIE_CONSENT_STORAGE_KEY = 'mg.cookie-consent.v1'
export const COOKIE_NOTICE_STORAGE_KEY = 'mg.cookie-notice.dismissed'

export interface CookieConsent {
  necessary: true
  functional: boolean
  analytics: boolean
  marketing: boolean
  updatedAt: string
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function browserStorage(): StorageLike | undefined {
  if (!import.meta.client) return undefined

  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

export function readCookieConsent(storage = browserStorage()): CookieConsent | null {
  if (!storage) return null

  try {
    const stored = storage.getItem(COOKIE_CONSENT_STORAGE_KEY)
    if (!stored) return null
    const value: unknown = JSON.parse(stored)
    if (!value || typeof value !== 'object') return null

    const consent = value as Partial<CookieConsent>
    if (
      consent.necessary !== true
      || typeof consent.functional !== 'boolean'
      || typeof consent.analytics !== 'boolean'
      || typeof consent.marketing !== 'boolean'
      || typeof consent.updatedAt !== 'string'
    ) return null

    return consent as CookieConsent
  } catch {
    return null
  }
}

/**
 * The only persistence boundary for optional cookie preferences. Saving
 * preferences also records that the one-time cookie notice was handled so the
 * notice does not return on reload. When the backend is ready, add the
 * `cookie_consent` table write here while retaining browser persistence as an
 * offline fallback.
 */
export function saveCookieConsent(
  choices: Omit<CookieConsent, 'necessary' | 'updatedAt'>,
  storage = browserStorage(),
): CookieConsent {
  const consent: CookieConsent = {
    necessary: true,
    functional: choices.functional,
    analytics: choices.analytics,
    marketing: choices.marketing,
    updatedAt: new Date().toISOString(),
  }

  try {
    storage?.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(consent))
    storage?.setItem(COOKIE_NOTICE_STORAGE_KEY, 'true')
  } catch {
    // Private browsing or a storage quota may block persistence; the UI still works.
  }

  return consent
}

export function isCookieNoticeDismissed(storage = browserStorage()): boolean {
  if (!storage) return false
  try {
    return storage.getItem(COOKIE_NOTICE_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function dismissCookieNotice(storage = browserStorage()): void {
  try {
    storage?.setItem(COOKIE_NOTICE_STORAGE_KEY, 'true')
  } catch {
    // A dismissed notice is a convenience, never a blocker to using the site.
  }
}
