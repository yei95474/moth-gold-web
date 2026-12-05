export interface SiteDetailsInput {
  appName?: string
  appUrl?: string
  contactEmail?: string
  effectiveDate?: string
}

export const DEFAULT_APP_NAME = 'SaBai'
export const EFFECTIVE_DATE_FALLBACK = 'Effective date to be confirmed'

export function isPlaceholderAppUrl(appUrl: string | undefined | null): boolean {
  const value = String(appUrl ?? '').trim()
  if (!value) return true
  if (value.toLowerCase().includes('replace-with-approved')) return true

  try {
    const parsed = new URL(value)
    const host = parsed.hostname.toLowerCase()
    return !host || host === 'example' || host.endsWith('.example')
  } catch {
    return true
  }
}

export function isPlaceholderContactEmail(contactEmail: string | undefined | null): boolean {
  const value = String(contactEmail ?? '').trim().toLowerCase()
  if (!value) return true

  const atIndex = value.indexOf('@')
  if (atIndex <= 0 || atIndex === value.length - 1) return true

  const domain = value.slice(atIndex + 1)
  return domain.endsWith('.invalid') || domain.endsWith('.example')
}

export function parseEffectiveDate(effectiveDate: string | undefined | null): Date | null {
  const value = String(effectiveDate ?? '').trim()
  if (!value) return null

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const parsed = new Date(Date.UTC(year, month - 1, day))

  if (
    parsed.getUTCFullYear() !== year
    || parsed.getUTCMonth() !== month - 1
    || parsed.getUTCDate() !== day
  ) {
    return null
  }

  return parsed
}

export function isPlaceholderEffectiveDate(effectiveDate: string | undefined | null): boolean {
  return parseEffectiveDate(effectiveDate) === null
}

export function formatEffectiveDate(effectiveDate: string | undefined | null): string {
  const parsed = parseEffectiveDate(effectiveDate)
  if (!parsed) return EFFECTIVE_DATE_FALLBACK

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(parsed)
}

export function findPlaceholderFields(
  input: SiteDetailsInput,
): Array<'APP_URL' | 'CONTACT_EMAIL' | 'EFFECTIVE_DATE'> {
  const placeholders: Array<'APP_URL' | 'CONTACT_EMAIL' | 'EFFECTIVE_DATE'> = []
  if (isPlaceholderAppUrl(input.appUrl)) placeholders.push('APP_URL')
  if (isPlaceholderContactEmail(input.contactEmail)) placeholders.push('CONTACT_EMAIL')
  if (isPlaceholderEffectiveDate(input.effectiveDate)) placeholders.push('EFFECTIVE_DATE')
  return placeholders
}

export function hasPlaceholderSiteDetails(input: SiteDetailsInput): boolean {
  return findPlaceholderFields(input).length > 0
}
