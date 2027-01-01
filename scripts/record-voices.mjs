// Records the dialogue with ElevenLabs. See "Dialogue recordings" in the README.
// Usage: npm run record -- [session]
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sessions from './dialogue.json' with { type: 'json' }
import cast from './cast.json' with { type: 'json' }
import { clipName } from '../src/voices.ts'

const out = 'src/audio'
const speaker = (session) => (session.startsWith('jamie') ? 'me' : session)
// A row can end with an audio tag to direct that line, such as "[whispering]". Tags cost credits too.
export const lines = (session) =>
  sessions[session].rows.map(([, , text, tag]) => ({
    file: clipName({ who: speaker(session), text }),
    say: tag ? tag + ' ' + text : text,
  }))
const missing = (session) => lines(session).filter((line) => !existsSync(join(out, line.file)))

// Voices come back up to 8 dB apart. Bring each clip to the same loudness, without clipping the peaks.
export function level(file) {
  const { stderr } = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128', '-f', 'null', '-'], {
    encoding: 'utf8',
  })
  const loudness = Number(stderr?.match(/I: +(-?[\d.]+) LUFS(?![^]*I: )/)?.[1])
  if (!(loudness > -60)) throw new Error('Could not measure ' + file + '. Is FFmpeg installed?')
  const filter = 'volume=' + (-20 - loudness).toFixed(1) + 'dB,alimiter=limit=0.84:level=false'
  const levelled = file + '.levelled.mp3'
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-af', filter, '-c:a', 'libmp3lame', '-b:a', '96k', levelled])
  renameSync(levelled, file)
}

async function api(path, body) {
  const key = process.env.ELEVENLABS_API_KEY
  if (!key) throw new Error('Add ELEVENLABS_API_KEY to .env.local first.')
  const response = await fetch('https://api.elevenlabs.io/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  if (!response.ok) throw new Error(path + ': ' + response.status + ' ' + (await response.text()))
  return response
}

async function record(session) {
  const name = cast[speaker(session)]
  const { voices } = await (await api('voices')).json()
  // ElevenLabs lists its own voices as "Harry - Fierce Warrior".
  const voice = voices.find((v) => v.name.split(' - ')[0].trim() === name)
  if (!voice) throw new Error('This account has no voice called ' + name + '.')
  mkdirSync(out, { recursive: true })
  const queue = missing(session)
  // The free plan allows two requests at once. Clips are saved one by one, so a stopped run carries on.
  const worker = async () => {
    for (let line; (line = queue.shift()); ) {
      try {
        const response = await api('text-to-speech/' + voice.voice_id + '?output_format=mp3_44100_128', {
          text: line.say,
          model_id: 'eleven_v4',
          language_code: 'en',
        })
        // Level a draft first, so a clip only counts as recorded once it's finished.
        const draft = join(out, line.file + '.draft')
        writeFileSync(draft, Buffer.from(await response.arrayBuffer()))
        level(draft)
        renameSync(draft, join(out, line.file))
        console.log(line.file)
      } catch (error) {
        queue.length = 0
        throw error
      }
    }
  }
  const failed = (await Promise.allSettled([worker(), worker()])).find((r) => r.status === 'rejected')
  if (failed) throw failed.reason
}

async function main(session) {
  if (session && !sessions[session]) throw new Error('Choose from ' + Object.keys(sessions).join(', ') + '.')
  if (session) await record(session)
  for (const name of Object.keys(sessions)) {
    const left = missing(name)
    const credits = left.reduce((sum, line) => sum + line.say.length, 0)
    console.log(name.padEnd(7), cast[speaker(name)].padEnd(8), left.length, 'to record,', credits, 'credits')
  }
}
if (import.meta.main)
  await main(process.argv[2]).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
