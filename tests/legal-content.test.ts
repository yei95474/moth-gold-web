import { describe, expect, it } from 'vitest'
import { createPolicyPages } from '../utils/legal-content'

describe('public legal pages', () => {
  const placeholderPages = createPolicyPages(
    'SaBai',
    'https://sabai.example',
    '25-1-00062@vsu.edu.ph',
    { hasPlaceholderDetails: true },
  )

  const livePages = createPolicyPages(
    'SaBai',
    'https://sabai.ph',
    'support@sabai.ph',
    { hasPlaceholderDetails: false },
  )

  it('includes all four policies branded for SaBai with the supplied public contacts', () => {
    expect(Object.keys(placeholderPages)).toEqual(['privacy', 'terms', 'cookies', 'deletion'])
    expect(JSON.stringify(placeholderPages.privacy)).toContain('SaBai')
    expect(JSON.stringify(placeholderPages.privacy)).toContain('25-1-00062@vsu.edu.ph')
    expect(JSON.stringify(placeholderPages.terms)).toContain('https://sabai.example')
    expect(JSON.stringify(placeholderPages)).not.toContain('Moth Gold')
  })

  it('documents every application-managed browser storage key and when each is written', () => {
    const cookieText = JSON.stringify(placeholderPages.cookies)
    const privacyText = JSON.stringify(placeholderPages.privacy)

    for (const text of [cookieText, privacyText]) {
      expect(text).toContain('mg.cookie-notice.dismissed')
      expect(text).toContain('mg.cookie-consent.v1')
      expect(text).toContain('save preferences in Manage cookies')
      expect(text).toContain('cookie_consent')
    }
  })

  it('distinguishes planned design from currently implemented backend behavior and lists third parties', () => {
    const privacyText = JSON.stringify(placeholderPages.privacy)
    expect(privacyText).toContain('The protected preview supports listing photos')
    expect(privacyText).toContain('where Google sign-in is enabled')
    expect(privacyText).toContain('approved marketplace account')
    expect(privacyText).toContain('sabai.contributor-auth-code-verifier')
    expect(privacyText).toContain('Supabase')
    expect(privacyText).toContain('Vercel')
    expect(privacyText).toContain('Google')
    expect(privacyText).toContain('email provider')
  })

  it('omits internal security details and internal repository references', () => {
    const allText = JSON.stringify(placeholderPages)
    expect(allText).not.toContain('SESSION_TOKENS')
    expect(allText).not.toContain('bearer-token')
    expect(allText).not.toContain('service-role')
    expect(allText).not.toContain('design/specs repository')
    expect(allText).not.toContain('Keep policies current')
    expect(allText).not.toContain('policy copy must be updated')
  })

  it('shows placeholder wording only when placeholder details are present', () => {
    for (const key of ['privacy', 'terms', 'deletion'] as const) {
      expect(JSON.stringify(placeholderPages[key])).toContain('temporary placeholders')
      expect(JSON.stringify(livePages[key])).not.toContain('temporary placeholders')
    }
  })
})
