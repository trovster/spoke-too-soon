// Usage: npm run voices -- /path/to/original-wavs
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import sessions from './dialogue.json' with { type: 'json' }
import { clipName } from '../src/voices.ts'

const folder = process.argv[2]
if (!folder) throw new Error('Pass the folder containing the dialogue WAV files.')
mkdirSync('src/audio', { recursive: true })
for (const [name, { file, rows }] of Object.entries(sessions)) {
  const source = join(folder, file)
  if (!existsSync(source)) {
    console.warn('Missing ' + name + ' (' + file + ')')
    process.exitCode = 1
    continue
  }
  const who = name.startsWith('jamie') ? 'me' : name
  // Keep room for breaths on both sides. The recording script leaves ~1s
  // between cues. Listen to each cut and adjust the cue sheet if needed.
  for (const [start, end, text] of rows) {
    const duration = end - start + 0.65
    const output = join('src/audio', clipName({ who, text }))
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-ss',
      String(start - 0.2),
      '-i',
      source,
      '-t',
      String(duration),
      '-ac',
      '1',
      '-ar',
      '24000',
      '-af',
      'afade=t=in:d=0.015,afade=t=out:d=0.055:st=' + (duration - 0.06),
      '-c:a',
      'libmp3lame',
      '-b:a',
      '80k',
      output,
    ])
  }
  console.log(name, rows.length, 'clips')
}
