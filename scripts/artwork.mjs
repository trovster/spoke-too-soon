import { execFileSync as run } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const tmp = mkdtempSync(join(tmpdir(), 'spoke-'))
const logo = join(tmp, 'logo.png')
try {
  for (const [name, size] of Object.entries({
    'apple-touch-icon': 180,
    'icon-192': 192,
    'icon-512': 512,
    'favicon-32': 32,
  })) {
    run('rsvg-convert', ['-w', String(size), 'brand/icon.svg', '-o', 'public/assets/ui/' + name + '.png'])
  }
  run('rsvg-convert', ['-w', '1200', 'brand/logo.svg', '-o', logo])
  run('magick', [logo, '-quality', '96', 'public/assets/ui/logo.webp'])
} finally {
  rmSync(tmp, { recursive: true })
}
