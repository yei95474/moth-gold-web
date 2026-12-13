import {
  isPlaceholderAppUrl,
  isPlaceholderContactEmail,
} from './site-details'

export interface PolicySection {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
}

export interface PolicyPageContent {
  title: string
  intro: string
  sections: PolicySection[]
}

export interface PolicyOptions {
  hasPlaceholderDetails?: boolean
}

export function createPolicyPages(
  appName: string,
  appUrl: string,
  contactEmail: string,
  options?: PolicyOptions,
): Record<string, PolicyPageContent> {
  const hasPlaceholders = options?.hasPlaceholderDetails
    ?? (isPlaceholderAppUrl(appUrl) || isPlaceholderContactEmail(contactEmail))

  const placeholderNote = 'Some contact or publication details shown for this release are temporary placeholders until final launch details are confirmed.'

  return {
    privacy: {
      title: 'Privacy notice',
      intro: `How ${appName} handles information for its public website and planned community marketplace.`,
      sections: [
        {
          heading: 'Who is responsible and how to contact us',
          paragraphs: [
            `${appName} is being built as a community marketplace for finding, offering, and requesting local goods and services. This public website publishes policies and account-deletion contact information; the full marketplace is not available on this website. The configured public address is ${appUrl}.`,
            `For privacy questions or account-deletion requests, contact ${contactEmail}.`,
            ...(hasPlaceholders ? [placeholderNote] : []),
          ],
        },
        {
          heading: 'What is live today and what is planned',
          paragraphs: [
            'The public website provides policies and support information. Where contributor sign-in is enabled, approved contributors can read and maintain their own existing offers and requests. The website does not provide an automated deletion-request form, analytics, advertising, or payment processing.',
            'The backend also supports public browsing of active offers. The protected preview supports listing photos, private messaging, exchange confirmations, reviews, safety reports, moderation and account-deletion requests. These features are not available on the public website.',
          ],
        },
        {
          heading: 'Information represented in our marketplace design',
          paragraphs: [
            'The planned database design outlines the categories of information needed if all marketplace features are released. Including a category here does not mean that feature is live today:',
          ],
          bullets: [
            'Account profiles and access: a public display name, assigned pilot area, account role, account status, and eligibility verification state. In our design, email addresses, phone numbers, exact locations, and live location are never part of public profiles.',
            'Sign-in details: where Google sign-in is enabled, Supabase Auth handles the Google identity and session. The backend matches the Google account identifier to an approved marketplace account. The Google identifier and email address are not shown on public profiles.',
            'Policy and consent records: records showing when a member accepted the terms and community rules, and any optional personal-data consent choices.',
            'Community configuration and operations: pilot area details, listing categories, operational settings (such as listing expiry), staff role assignments, backup check records, and account-deletion request tracking.',
            'Offers and requests: listing type (good or service), title, description, optional price and currency, status, publication and expiry dates, and replies linking an active offer to an open request.',
            'Listing photos: planned photo file references, captions, file type, and file size. The protected preview stores uploaded photos in a private bucket.',
            'Conversations, exchanges, and reviews: private text messages between offer participants, read and edit timestamps, exchange status and confirmations, and star ratings with optional short reviews after an exchange completes.',
            'Safety and moderation: reports about accounts or content, moderation decisions with reasons and timestamps, and account-to-account blocks.',
          ],
        },
        {
          heading: 'What the backend currently handles',
          paragraphs: [
            'When someone browses public offers, the backend returns active, non-expired offers along with the seller’s display name and pilot-area name (only when both the account and pilot area are active).',
            'When an authorized contributor reads requests or submits offers or requests, the backend checks that the account is active, verified, assigned to a pilot area, and has accepted the current terms and community rules, then records the listing details and expiration date.',
            'The backend logs server database errors and unexpected exceptions for troubleshooting. It does not currently collect application analytics, keep a user activity history table, or enforce a configured log retention period.',
          ],
        },
        {
          heading: 'Browser storage keys',
          paragraphs: ['Public preferences stay in local storage. When contributor sign-in is available, sign-in information stays in the current browser tab’s session storage.'],
          bullets: [
            'localStorage `mg.cookie-notice.dismissed` — set to `true` when you dismiss the one-time cookie notice or save preferences in Manage cookies.',
            'localStorage `mg.cookie-consent.v1` — JSON containing `necessary` (always `true`), `functional`, `analytics`, `marketing`, and `updatedAt` (ISO timestamp), written only when you save preferences in Manage cookies. This choice stays in your browser only; no `cookie_consent` database table or preference API exists yet.',
            'sessionStorage keys `sabai.contributor-auth` and `sabai.contributor-auth-code-verifier` — maintain the signed-in session and protect the Google sign-in redirect. The session data is cleared by signing out or ending the tab session.',
          ],
        },
        {
          heading: 'Third parties and disclosures',
          paragraphs: ['The service relies on or plans to connect with the following external providers:'],
          bullets: [
            'Supabase — hosts the database and handles sessions where Google contributor sign-in is enabled. The protected preview uses Supabase Storage for listing photos.',
            'Vercel — hosts the web and backend deployments and may process standard hosting, request, and security logs under its own terms; exact log fields and retention still require confirmation before launch.',
            'Google — verifies identity when you choose Continue with Google where contributor sign-in is enabled.',
            `Your email provider — the deletion button opens a prefilled draft in your own email app. ${appName} does not send the email for you; your email provider handles the message when you choose to send it.`,
            `This website does not embed analytics trackers, advertising networks, social widgets, external fonts, or payment processors. Links to external sites are standard links and do not load third-party scripts inside ${appName} pages.`,
          ],
        },
        {
          heading: 'Purpose, retention, and deletion limits',
          paragraphs: [
            'In our design, account and eligibility records control marketplace access; display names, pilot-area labels, and listings support discovery; private messages and exchange records help members coordinate; and reports and moderation records support community safety.',
            'Specific retention periods for accounts, messages, reports, and backups—along with a named privacy/support owner and verification procedure—have not yet been finalized. Until those rules are approved and built, automated deletion and backup expiration are not available.',
            'In addition, the planned database design marks deleted items as archived to preserve sync integrity and audit trails rather than erasing them immediately from every record and backup. Any legal, safety, moderation, or backup retention rules will be confirmed and published before launch.',
          ],
        },
        {
          heading: 'Your choices and updates',
          paragraphs: [
            'Use Manage cookies in the footer of any page to change your browser-only optional preferences, or clear your browser storage to reset them. Enabling optional categories does not activate any trackers today.',
            `For privacy questions or access, correction, or deletion requests, email ${contactEmail}. Because automated verification is not built yet, we will need to confirm account ownership before acting. Applicable rights, verification steps, exceptions, and response timelines will be finalized before launch.`,
            'We will update this notice as live features, storage, third parties, or retention policies change.',
          ],
        },
      ],
    },
    terms: {
      title: 'Terms of use',
      intro: `Terms for using ${appName}’s public website and, once released, its pilot community marketplace.`,
      sections: [
        {
          heading: 'Acceptance and current service status',
          paragraphs: [
            'By accessing this public website, you agree to these terms. Public policies and support are available here. Where contributor sign-in is enabled, approved contributors can maintain their own existing listings.',
            'The planned marketplace will let eligible community members share offers, post requests, coordinate in private messages, and review completed exchanges. Final pilot eligibility rules are still to be confirmed.',
          ],
        },
        {
          heading: 'Accounts and community conduct',
          paragraphs: ['When member accounts and marketplace features become available, you must provide accurate details, safeguard your sign-in access, and follow published community rules. Under our planned moderation model, authorized staff may review reports, remove violating content, or suspend accounts.'],
          bullets: [
            'Do not post unlawful, misleading, unsafe, harassing, or prohibited listings or messages, or infringe anyone else’s rights.',
            'Respect other members’ privacy and do not misuse private conversations or personal information.',
            'Only post offers or requests you are genuinely able to fulfill, and update or close them when they are no longer available.',
            'Follow the published community rules and any approved pilot eligibility requirements.',
          ],
        },
        {
          heading: 'Member exchanges and payments',
          paragraphs: [
            `${appName} is designed to help community members discover local goods and services and coordinate directly. In-app payments, delivery fulfillment, and escrow are not part of the service. Members arrange payment and handoff directly with each other, and ${appName} does not guarantee or endorse any listing, member, or exchange.`,
            'Members are responsible for checking offers, agreeing on safe and lawful terms, and meeting any applicable consumer, seller, or tax obligations. Final seller rules and obligations are pending legal review before launch.',
          ],
        },
        {
          heading: 'Content and moderation',
          paragraphs: [
            `You keep the rights you hold in content you submit. When marketplace features are active, using the service grants ${appName} permission to store, display, and process your listings, requests, messages, and reviews as needed to run and moderate the platform. The final legal scope and duration of this licence will be confirmed before launch.`,
            'Our design includes user reporting, blocking, content removal, and account suspension, though most of those workflows are not yet live. When moderation is active, decisions may be logged with the action taken, reason, reviewer, and time.',
          ],
        },
        {
          heading: 'Availability and disclaimers',
          paragraphs: [
            'The website and planned marketplace may change, pause, or be unavailable at any time. To the extent permitted by law, the service is provided as-is without promises regarding continuous availability or the accuracy, safety, or quality of member listings or exchanges. Nothing here waives rights that cannot be excluded under applicable law.',
            'Final legal terms—including governing law, legal entity details, age limits, warranties, liability limits, and dispute procedures—require legal review and will be updated before public launch.',
          ],
        },
        {
          heading: 'Privacy, changes, and contact',
          paragraphs: [
            'See our Privacy notice for details on current browser storage, planned marketplace data, third parties, and known implementation limits, and our Data deletion page for deletion instructions.',
            `We may revise these terms by publishing an updated version at ${appUrl}. For questions, contact ${contactEmail}.`,
            ...(hasPlaceholders ? [placeholderNote] : []),
          ],
        },
      ],
    },
    cookies: {
      title: 'Cookies and browser storage',
      intro: 'What this website stores in your browser and how you can manage your choices.',
      sections: [
        {
          heading: 'What we use today',
          paragraphs: [
            `The ${appName} website does not set application-managed HTTP cookies. Instead, it uses browser localStorage to remember whether you dismissed the one-time cookie notice and to store any optional preferences you choose.`,
            'We do not currently use analytics, advertising, social media, or third-party login cookies. Choosing to allow optional categories in Manage cookies saves your preference only; it does not enable any tracking scripts today.',
          ],
        },
        {
          heading: 'Complete browser storage inventory',
          bullets: [
            'localStorage key `mg.cookie-notice.dismissed` — stores `true` when you dismiss the one-time cookie notice or save preferences in Manage cookies. Dismissing the notice alone does not save optional cookie preferences.',
            'localStorage key `mg.cookie-consent.v1` — stores JSON with `necessary` (always `true`), `functional` (boolean), `analytics` (boolean), `marketing` (boolean), and `updatedAt` (ISO timestamp). Written only when you save preferences in Manage cookies.',
            'sessionStorage keys `sabai.contributor-auth` and `sabai.contributor-auth-code-verifier` — used when contributor sign-in is available to maintain the session and protect the sign-in redirect. These keys are required for sign-in and do not enable tracking.',
          ],
        },
        {
          heading: 'Managing or clearing your preferences',
          paragraphs: [
            'Select Manage cookies in the footer on any page to review or change your choices. Preferences are saved only in the browser you are using; clearing site data or switching browsers or devices resets them. If browser storage is blocked, the site still works, though your choices may not be remembered.',
            'Saving is handled through a single browser storage function so it can later sync with a `cookie_consent` database table once that backend feature is built. Today, no `cookie_consent` table or server preference API exists and saving makes no network request.',
          ],
        },
        {
          heading: 'Third-party services',
          paragraphs: [
            'No third-party cookie trackers or analytics tools are embedded in this website. Supabase provides database infrastructure and manages authentication where contributor sign-in is enabled. Google verifies identity on its sign-in page. Vercel hosts the website and API. See the Privacy notice for full details.',
            `If you have questions, contact ${contactEmail}.`,
          ],
        },
      ],
    },
    deletion: {
      title: 'Data deletion',
      intro: `How to request deletion of a ${appName} account and related personal information.`,
      sections: [
        {
          heading: 'Start a deletion request',
          paragraphs: [
            `Send an email to ${contactEmail} from an email address you control. Selecting the button below opens a prefilled draft in your email app for you to review and send. This website does not transmit the request or create a deletion record automatically.`,
            'There is currently no automated deletion endpoint or self-service deletion job in our website or backend. Our product design plans for a designated support owner to verify and handle account-deletion requests. Until that workflow is staffed and finalized, emailing this address serves as an initial contact path rather than automatic confirmation of deletion.',
          ],
        },
        {
          heading: 'What to include in your email',
          bullets: [
            'Your display name or account identifier, if you know it.',
            'A reliable way for our support team to contact you to verify ownership. Please do not email passwords, private access tokens, or identity documents unless a verified support contact asks for a proportionate check.',
            `Keep the subject line “${appName} account deletion request” (prefilled when you use the button below).`,
          ],
        },
        {
          heading: 'Verification, retention, and timing',
          paragraphs: [
            'Our planned database design includes an account-deletion request record (tracking request source, status, review and processing steps, and target retention dates) as well as archive timestamps on deleted records. The protected preview supports this workflow. The public website still accepts requests by email.',
            'Before acting on a request, a support owner must verify that you own the account. Specific retention timeframes for accounts, messages, safety reports, and backups—and official response deadlines—have not yet been finalized, so we cannot promise immediate erasure or a fixed turnaround time today.',
            'Because the planned design uses archive markers to preserve sync consistency and audit history, deletion is not the same as immediate removal from all logs or backups. Any records that must be kept temporarily for safety, moderation, or legal compliance will be explained in the finalized policy before launch.',
          ],
        },
        {
          heading: 'Contact and privacy',
          paragraphs: [
            `The privacy and support contact address is ${contactEmail}, and the configured public website address is ${appUrl}.`,
            ...(hasPlaceholders ? [placeholderNote] : []),
            `See the Privacy notice for details on what data is live today versus planned. When you send an email, your own email provider processes and transmits that message; ${appName} does not send it automatically.`,
          ],
        },
      ],
    },
  }
}
