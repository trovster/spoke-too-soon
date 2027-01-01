import test from 'node:test'
import assert from 'node:assert/strict'
import { clipName, playVoice, speaking, stop } from '../src/voices.ts'
import { interact, names, start } from '../src/story.ts'
import sessions from '../scripts/dialogue.json' with { type: 'json' }
import cast from '../scripts/cast.json' with { type: 'json' }
import { lines } from '../scripts/record-voices.mjs'

test('Each cue is distinct and covers the cast, window and bike repair variants', () => {
  const files = new Set()
  const cast = new Set()
  for (const [name, { rows }] of Object.entries(sessions)) {
    const who = name.startsWith('jamie') ? 'me' : name
    cast.add(who)
    let last = 0
    for (const [start, end, text] of rows) {
      assert.ok(start > last && end > start)
      last = end
      const key = clipName({ who, text })
      assert.ok(!files.has(key), key)
      files.add(key)
    }
  }
  assert.deepEqual(cast, new Set(Object.keys(names)))
  for (const id of ['kit', 'gord', 'mae', 'nell', 'sol', 'window', 'bike']) {
    for (const bag of [[], ['cash'], ['tube'], ['link'], ['tube', 'link']]) {
      const s = { ...start(), bag }
      for (let i = 0; i < 4; i++) {
        const line = interact(s, id)
        assert.ok(files.has(clipName(line)), line.text)
      }
    }
  }
})

test('Every character has their own voice, and the whole script fits the free plan', () => {
  assert.deepEqual(new Set(Object.keys(cast)), new Set(Object.keys(names)))
  assert.equal(new Set(Object.values(cast)).size, Object.keys(names).length)
  const credits = Object.keys(sessions)
    .flatMap(lines)
    .reduce((sum, line) => sum + line.say.length, 0)
  assert.ok(credits < 10_000, String(credits))
})

test('A skipped download stays silent and a playing clip fades before stopping', async (t) => {
  const events = []
  const volume = {
    gain: {
      setValueAtTime: (v, at) => events.push([v, at]),
      linearRampToValueAtTime: (v, at) => events.push([v, at]),
      cancelAndHoldAtTime: (at) => events.push(['hold', at]),
    },
    connect() {},
    disconnect() {},
  }
  const ctx = {
    state: 'running',
    currentTime: 1,
    decodeAudioData: async () => ({ duration: 3 }),
    createGain: () => volume,
    createBufferSource: () => ({
      context: ctx,
      connect: () => volume,
      start: () => events.push(['play']),
      stop: (at) => events.push(['stop', at]),
    }),
  }
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, arrayBuffer() {} }))
  const pending = playVoice(ctx, 'skip')
  stop()
  await pending
  assert.deepEqual(events, [])
  await playVoice(ctx, 'test')
  assert.equal(speaking(), true)
  assert.deepEqual(events[0], [0, 1.025])
  assert.deepEqual(events.at(-2), [0, 4.025])
  ctx.currentTime = 2
  stop()
  assert.deepEqual(events.slice(-3), [
    ['hold', 2],
    [0, 2.04],
    ['stop', 2.06],
  ])
  assert.equal(speaking(), false)
})

test('Missing or unreadable clips leave captions silent without accessing device voices', async (t) => {
  const accesses = []
  globalThis.window = new Proxy(
    {},
    {
      get(_, name) {
        accesses.push(name)
      },
    },
  )
  t.after(() => {
    delete globalThis.window
  })
  const ctx = {
    state: 'running',
    decodeAudioData: async () => {
      throw new Error('Invalid audio')
    },
  }
  const fetch = t.mock.method(globalThis, 'fetch', async (url) => ({
    ok: url !== 'missing',
    arrayBuffer: async () => new ArrayBuffer(0),
  }))
  await playVoice(ctx, undefined)
  await playVoice(undefined, 'unavailable')
  assert.equal(fetch.mock.callCount(), 0)
  await playVoice(ctx, 'missing')
  await playVoice(ctx, 'corrupt')
  assert.equal(fetch.mock.callCount(), 2)
  assert.equal(speaking(), false)
  assert.deepEqual(accesses, [])
})
