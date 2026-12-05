import { describe, expect, it } from 'vitest'
import {
  EFFECTIVE_DATE_FALLBACK,
  findPlaceholderFields,
  formatEffectiveDate,
  hasPlaceholderSiteDetails,
  isPlaceholderAppUrl,
  isPlaceholderContactEmail,
  isPlaceholderEffectiveDate,
} from '../utils/site-details'

describe('site details and placeholder detection', () => {
  it('detects placeholder URLs ending in .example or containing replace-with-approved', () => {
    expect(isPlaceholderAppUrl('https://sabai.example')).toBe(true)
    expect(isPlaceholderAppUrl('https://app.sabai.example/path')).toBe(true)
    expect(isPlaceholderAppUrl('https://replace-with-approved-app-domain.example')).toBe(true)
    expect(isPlaceholderAppUrl('https://replace-with-approved.com')).toBe(true)
    expect(isPlaceholderAppUrl('')).toBe(true)
    expect(isPlaceholderAppUrl('https://sabai.ph')).toBe(false)
  })

  it('detects placeholder emails ending in .invalid or .example', () => {
    expect(isPlaceholderContactEmail('privacy@example.invalid')).toBe(true)
    expect(isPlaceholderContactEmail('support@sabai.example')).toBe(true)
    expect(isPlaceholderContactEmail('')).toBe(true)
    expect(isPlaceholderContactEmail('25-1-00062@vsu.edu.ph')).toBe(false)
  })

  it('treats unset or invalid effective dates as placeholders and formats valid dates', () => {
    expect(isPlaceholderEffectiveDate('')).toBe(true)
    expect(isPlaceholderEffectiveDate(undefined)).toBe(true)
    expect(isPlaceholderEffectiveDate('2026-02-30')).toBe(true)
    expect(formatEffectiveDate('')).toBe(EFFECTIVE_DATE_FALLBACK)

    expect(isPlaceholderEffectiveDate('2026-12-05')).toBe(false)
    expect(formatEffectiveDate('2026-12-05')).toBe('December 5, 2026')
  })

  it('reports all placeholder fields accurately', () => {
    expect(findPlaceholderFields({
      appUrl: 'https://sabai.example',
      contactEmail: '25-1-00062@vsu.edu.ph',
      effectiveDate: '2026-12-05',
    })).toEqual(['APP_URL'])

    expect(hasPlaceholderSiteDetails({
      appUrl: 'https://sabai.ph',
      contactEmail: '25-1-00062@vsu.edu.ph',
      effectiveDate: '2026-12-05',
    })).toBe(false)
  })
})
