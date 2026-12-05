import { copyFile, access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const scriptDirectory = dirname(fileURLToPath(import.meta.url))
const webDirectory = resolve(scriptDirectory, '..')
const source = resolve(webDirectory, '..', 'moth-gold-specs/Design/UI/UX/tokens.css')
const destination = resolve(webDirectory, 'assets/css/tokens.css')

try {
  await access(source)
  await copyFile(source, destination)
  console.log('Synchronized design tokens from moth-gold-specs/Design/UI/UX/tokens.css')
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  console.warn('Shared design token source is unavailable; using the committed build copy.')
}
