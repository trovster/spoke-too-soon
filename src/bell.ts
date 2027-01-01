// Schedule the complete bell envelope in audio time. Each partial reaches
// silence before disconnection, including when the player skips the line.
let context: AudioContext | undefined
let output: GainNode | undefined
const playing = new Set<GainNode>()

export function unlockBell() {
  if (!window.AudioContext) return
  if (!context) {
    context = new window.AudioContext({ latencyHint: 'playback' })
    output = context.createGain()
    output.gain.value = 0.6
    output.connect(context.destination)
  }
  if (context.state !== 'running') void context.resume().catch(() => {})
  return context
}

export function quietBell() {
  if (!context) return
  const at = context.currentTime
  for (const node of playing) fadeOut(node.gain, at)
}

export function fadeOut(gain: AudioParam, at: number) {
  if (typeof gain.cancelAndHoldAtTime === 'function') gain.cancelAndHoldAtTime(at)
  else {
    const level = gain.value
    gain.cancelScheduledValues(at)
    gain.setValueAtTime(level, at)
  }
  gain.linearRampToValueAtTime(0, at + 0.04)
}

export function bell(kind: 'till' | 'tape' | 'bike') {
  const ctx = context
  if (!ctx || !output || ctx.state !== 'running') return
  quietBell()
  const at = ctx.currentTime + 0.026
  const frequency = kind === 'bike' ? 1198 : kind === 'tape' ? 898 : 922
  for (const [overtone, volume] of [
    [1, 0.072],
    [2.71, 0.014],
    [4.13, 0.005],
  ]) {
    const oscillator = ctx.createOscillator()
    const node = ctx.createGain()
    playing.add(node)
    oscillator.frequency.value = frequency * overtone
    const gain = node.gain
    gain.value = 0
    gain.setValueAtTime(0, at)
    gain.linearRampToValueAtTime(volume * 0.2, at + 0.006)
    gain.linearRampToValueAtTime(volume, at + 0.023)
    const decay = at + 0.82 / Math.sqrt(overtone)
    gain.exponentialRampToValueAtTime(0.000001, decay)
    gain.linearRampToValueAtTime(0, decay + 0.04)
    oscillator.connect(node).connect(output)
    oscillator.onended = () => {
      playing.delete(node)
      oscillator.disconnect()
      node.disconnect()
    }
    oscillator.start(at)
    oscillator.stop(decay + 0.18)
  }
}
