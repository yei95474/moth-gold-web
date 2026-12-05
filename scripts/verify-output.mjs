import { access, readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const webDir = resolve(scriptDir, '..')

async function resolvePublicDir() {
  const candidates = process.env.VERCEL || process.env.VERCEL_ENV
    ? [resolve(webDir, '.vercel', 'output', 'static'), resolve(webDir, '.output', 'public')]
    : [resolve(webDir, '.output', 'public'), resolve(webDir, '.vercel', 'output', 'static')]

  for (const dir of candidates) {
    try {
      await access(dir)
      return dir
    } catch {
      // Try next candidate
    }
  }
  return candidates[0]
}

const publicDir = await resolvePublicDir()

const routes = ['/', '/privacy', '/terms', '/cookies', '/data-deletion']
const footerLinks = ['/privacy', '/terms', '/cookies', '/data-deletion']

async function resolveRouteHtmlPath(route) {
  const clean = route.replace(/^\/+|\/+$/g, '')
  const candidates = clean
    ? [join(publicDir, clean, 'index.html'), join(publicDir, `${clean}.html`)]
    : [join(publicDir, 'index.html')]

  for (const candidate of candidates) {
    try {
      await access(candidate)
      return candidate
    } catch {
      // Try next candidate
    }
  }
  return null
}

const failures = []

for (const route of routes) {
  const htmlPath = await resolveRouteHtmlPath(route)
  if (!htmlPath) {
    failures.push(`${route}: missing prerendered HTML in ${publicDir}`)
    continue
  }

  const html = await readFile(htmlPath, 'utf8')

  if (!/<html\b[^>]*\blang=["']en["'][^>]*>/i.test(html)) {
    failures.push(`${route}: missing <html lang="en">`)
  }
  if (!/<header\b[^>]*>/i.test(html)) {
    failures.push(`${route}: missing <header>`)
  }
  if (!/<main\b[^>]*\bid=["']main-content["'][^>]*>/i.test(html)) {
    failures.push(`${route}: missing <main id="main-content">`)
  }

  const footerMatch = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)
  if (!footerMatch) {
    failures.push(`${route}: missing <footer>`)
  } else {
    const footerHtml = footerMatch[0]
    for (const href of footerLinks) {
      const linkPattern = new RegExp(`<a\\b[^>]*\\bhref=["']${href}["'][^>]*>`, 'i')
      if (!linkPattern.test(footerHtml)) {
        failures.push(`${route}: missing footer link ${href}`)
      }
    }
    if (!/<button\b[^>]*>[\s\S]*?\bManage cookies\b[\s\S]*?<\/button>/i.test(footerHtml)) {
      failures.push(`${route}: missing "Manage cookies" button in footer`)
    }
  }

  if (route === '/data-deletion' && !/<a\b[^>]*\bhref=["']mailto:[^"']+["'][^>]*>/i.test(html)) {
    failures.push(`${route}: missing mailto: link`)
  }
}

if (failures.length > 0) {
  console.error('Build output verification failed:')
  for (const failure of failures) {
    console.error(` - ${failure}`)
  }
  process.exit(1)
}

console.log(`Verified prerendered output for ${routes.length} routes in ${publicDir}`)
