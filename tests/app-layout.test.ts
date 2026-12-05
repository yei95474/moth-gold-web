import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('app.vue root shell', () => {
  const appVue = readFileSync(resolve(process.cwd(), 'app.vue'), 'utf8')

  it('wraps NuxtPage in NuxtLayout so the shared header, main, and footer render', () => {
    expect(appVue).toContain('<NuxtLayout')
    expect(appVue).toContain('<NuxtPage')
    expect(appVue).toContain('href="#main-content"')
  })
})
