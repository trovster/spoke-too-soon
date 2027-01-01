import type { Line } from './story.ts'
import { fadeOut } from './bell.ts'

// Match the caption, including alternate replies and changing puzzle states.
export function clipName({ who, text }: Line) {
  return (
    who +
    '-' +
    text
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-$/, '') +
    '.mp3'
  )
}

let current: { source: AudioBufferSourceNode; volume: GainNode } | undefined
let request = 0
export function speaking() {
  return !!current
}
export function stop() {
  request++
  if (!current) return
  const { source, volume } = current
  current = undefined
  const now = source.context.currentTime
  fadeOut(volume.gain, now)
  source.stop(now + 0.06)
}

export async function playVoice(ctx: AudioContext | undefined, url: string | undefined) {
  stop()
  if (!ctx || !url) return
  const id = request
  try {
    const response = await fetch(url)
    if (!response.ok || id !== request) return
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    if (id !== request || ctx.state !== 'running') return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const volume = ctx.createGain()
    const start = ctx.currentTime + 0.025
    const end = start + buffer.duration
    const fade = Math.min(0.04, buffer.duration / 3)
    volume.gain.value = 0
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(0.75, start + Math.min(0.012, fade))
    volume.gain.setValueAtTime(0.75, end - fade)
    volume.gain.linearRampToValueAtTime(0, end)
    source.connect(volume).connect(ctx.destination)
    source.onended = () => {
      if (current?.source === source) current = undefined
      source.disconnect()
      volume.disconnect()
    }
    source.start(start)
    current = { source, volume }
  } catch {
    // Only play recorded dialogue. Keep the caption if the clip cannot be decoded.
  }
}
