# SaBai web

Public Nuxt site for SaBai policies and account-deletion contact (repository:
`moth-gold-web`). The legal pages intentionally work without authentication and
are prerendered as static HTML. The Nitro server hosts the allowlisted API proxy.

## Runtime and package manager

- Node.js 24 LTS (`.nvmrc`, `.node-version`, and the `engines` field).
- Yarn 4 is pinned in `package.json` and invoked through Corepack.
- The Corepack Yarn shim is not committed; run `corepack enable` once per local
  Node installation.

```powershell
corepack enable
corepack yarn install
corepack yarn dev
```

Set `NUXT_PUBLIC_APP_NAME`, `NUXT_PUBLIC_APP_URL`,
`NUXT_PUBLIC_CONTACT_EMAIL`, and `NUXT_PUBLIC_EFFECTIVE_DATE` from
`.env.example` before publishing.

### Production placeholder guard

`corepack yarn build` and `corepack yarn generate` fail automatically when
`VERCEL_ENV=production` and any of `NUXT_PUBLIC_APP_URL`,
`NUXT_PUBLIC_CONTACT_EMAIL`, or `NUXT_PUBLIC_EFFECTIVE_DATE` is unset or still
a placeholder (`.example` host, `replace-with-approved` URL, `.invalid` or
`.example` email, or missing/invalid effective date). Local `dev` and preview
builds continue to work and display a warning banner on policy pages.

To intentionally deploy a production build with placeholder values (for example
during staging verification), set `ALLOW_PLACEHOLDERS=true` in the build
environment; the build logs a loud warning and proceeds.

## Checks

```powershell
corepack yarn test
corepack yarn typecheck
corepack yarn build
corepack yarn generate
```

Vercel runs `corepack yarn build` with the Nuxt framework preset. The Nitro output includes the API proxy and the prerendered HTML. Prerendered
routes: `/`, `/privacy`, `/terms`, `/cookies`, and `/data-deletion`. Both
`build` and `generate` run `node scripts/verify-output.mjs` at the end to verify
every prerendered route includes `<html lang="en">`, `<header>`,
`<main id="main-content">`, `<footer>`, the four footer links, the Manage cookies
button, and (on `/data-deletion`) a `mailto:` link. Do not add a database call
or other slow work to static generation. If a server function is introduced, it
must have a bounded workload. The proxy allows six seconds for upstream requests.

Set CODE_NAME_API_BASE, CODE_NAME_WEB_PROXY_KEY, and CODE_NAME_API_PROXY_KEY in the server runtime environment. Android guest search calls the existing GET /api/offers route and sends no proxy credentials.

## Design tokens

The authoritative design guide and token stylesheet are in
`../moth-gold-specs/Design/UI/UX/`. The `dev`, `build`, and `generate` scripts
explicitly synchronize the checked-in CSS build copy from that stylesheet when
the sibling specs repo is available. Keep the generated copy aligned when
working from an isolated web-repository checkout.

## Compliance maintenance

Follow `../moth-gold-specs/Design/UI/UX/policy-maintenance.md` and
`../moth-gold-specs/Design/UI/UX/policy-inventory.md` whenever code, schema,
dependencies, storage, hosting, or data practices change. No privacy or terms
text is final legal advice; resolve the launch review list before release.
