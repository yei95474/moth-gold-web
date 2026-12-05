import {
  DEFAULT_APP_NAME,
  formatEffectiveDate,
  hasPlaceholderSiteDetails,
} from '~/utils/site-details'

export function useSiteDetails() {
  const config = useRuntimeConfig()
  const appName = String(config.public.appName ?? '').trim() || DEFAULT_APP_NAME
  const appUrl = String(config.public.appUrl ?? '').trim()
  const contactEmail = String(config.public.contactEmail ?? '').trim()
  const rawEffectiveDate = String(config.public.effectiveDate ?? '').trim()
  const effectiveDate = formatEffectiveDate(rawEffectiveDate)

  return {
    appName,
    appUrl,
    contactEmail,
    effectiveDate,
    copyrightYear: new Date().getUTCFullYear(),
    hasPlaceholderDetails: hasPlaceholderSiteDetails({
      appUrl,
      contactEmail,
      effectiveDate: rawEffectiveDate,
    }),
  }
}
