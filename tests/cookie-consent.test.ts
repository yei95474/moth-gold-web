import { describe, expect, it } from 'vitest'
import {
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_NOTICE_STORAGE_KEY,
  dismissCookieNotice,
  isCookieNoticeDismissed,
  readCookieConsent,
  saveCookieConsent,
  type StorageLike,
} from '../utils/cookie-consent'

class MemoryStorage implements StorageLike {
  values = new Map<string, string>()
  writes: string[] = []

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.writes.push(key)
    this.values.set(key, value)
  }
}

describe('cookie preferences', () => {
  it('stores preferences and also marks the one-time notice dismissed on save', () => {
    const storage = new MemoryStorage()
    const saved = saveCookieConsent(
      { functional: true, analytics: false, marketing: false },
      storage,
    )

    expect(saved).toMatchObject({
      necessary: true,
      functional: true,
      analytics: false,
      marketing: false,
    })
    expect(Number.isNaN(Date.parse(saved.updatedAt))).toBe(false)
    expect(readCookieConsent(storage)).toEqual(saved)
    expect(isCookieNoticeDismissed(storage)).toBe(true)
    expect(storage.getItem(COOKIE_NOTICE_STORAGE_KEY)).toBe('true')
    expect(storage.writes).toEqual([
      COOKIE_CONSENT_STORAGE_KEY,
      COOKIE_NOTICE_STORAGE_KEY,
    ])
  })

  it('ignores malformed preference data instead of trusting it', () => {
    const storage = new MemoryStorage()
    storage.values.set(COOKIE_CONSENT_STORAGE_KEY, '{bad json')

    expect(readCookieConsent(storage)).toBeNull()
  })

  it('dismissing the one-time notice does not write cookie preferences', () => {
    const storage = new MemoryStorage()

    expect(isCookieNoticeDismissed(storage)).toBe(false)
    dismissCookieNotice(storage)

    expect(isCookieNoticeDismissed(storage)).toBe(true)
    expect(storage.getItem(COOKIE_NOTICE_STORAGE_KEY)).toBe('true')
    expect(storage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBeNull()
    expect(storage.writes).toEqual([COOKIE_NOTICE_STORAGE_KEY])
  })
})
