import { findPlaceholderFields } from './utils/site-details'

const appName = process.env.NUXT_PUBLIC_APP_NAME || 'SaBai'
const appUrl = process.env.NUXT_PUBLIC_APP_URL || 'https://replace-with-approved-app-domain.example'
const contactEmail = process.env.NUXT_PUBLIC_CONTACT_EMAIL || 'privacy@example.invalid'
const effectiveDate = process.env.NUXT_PUBLIC_EFFECTIVE_DATE || ''

function assertProductionSiteDetails() {
  if (process.env.VERCEL_ENV !== 'production') return

  const placeholders = findPlaceholderFields({ appUrl, contactEmail, effectiveDate })
  if (placeholders.length === 0) return

  const message =
    `Production build blocked: placeholder or unset values detected for ${placeholders.join(', ')} ` +
    `(NUXT_PUBLIC_APP_URL, NUXT_PUBLIC_CONTACT_EMAIL, NUXT_PUBLIC_EFFECTIVE_DATE).`

  if (process.env.ALLOW_PLACEHOLDERS === 'true') {
    console.warn(`\n[WARNING] ${message} Proceeding only because ALLOW_PLACEHOLDERS=true is set.\n`)
    return
  }

  throw new Error(`${message} Set real production values or set ALLOW_PLACEHOLDERS=true to override.`)
}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
      },
    },
  },
  css: ['~/assets/css/tokens.css', '~/assets/css/main.css'],
  routeRules: {
    '/contributor': { headers: { 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store' } },
  },
  runtimeConfig: {
    MOTH_GOLD_WEB_PROXY_KEY: '',
    MOTH_GOLD_API_PROXY_KEY: '',
    MOTH_GOLD_API_BASE: '',
    CODE_NAME_WEB_PROXY_KEY: '',
    CODE_NAME_API_PROXY_KEY: '',
    CODE_NAME_API_BASE: 'http://127.0.0.1:5000',
    public: {
      appName,
      appUrl,
      contactEmail,
      effectiveDate,
      supabaseUrl: '',
      supabasePublishableKey: '',
    },
  },
  nitro: {
    prerender: {
      routes: ['/', '/privacy', '/terms', '/cookies', '/data-deletion'],
    },
  },
  hooks: {
    'build:before': () => {
      assertProductionSiteDetails()
    },
  },
  typescript: {
    strict: true,
    // Checked independently by `yarn typecheck`; avoid bundling the checker into builds.
    typeCheck: false,
  },
})
