import test from 'node:test'
import assert from 'node:assert/strict'
import { unlockBell, quietBell, bell } from '../src/bell.ts'

test('Bell partials start and end in silence, with a fade if interrupted', () => {
  const channels = []
  class AudioContext {
    state = 'running'
    currentTime = 1
    createGain() {
      const events = []
      const add = (value, time) => events.push([value, time])
      return {
        events,
        connect() {},
        gain: {
          setValueAtTime: add,
          linearRampToValueAtTime: add,
          exponentialRampToValueAtTime: add,
          cancelAndHoldAtTime(t) {
            events.splice(events.findIndex((e) => e[1] >= t))
          },
        },
      }
    }
    createOscillator() {
      const part = {
        frequency: {},
        connect(node) {
          part.events = node.events
          return node
        },
        start(t) {
          part.startTime = t
        },
        stop(t) {
          part.stopTime = t
        },
      }
      channels.push(part)
      return part
    }
  }
  globalThis.window = { AudioContext }
  unlockBell()
  bell('bike')
  assert.equal(channels.length, 3)
  for (const { events, startTime, stopTime } of channels) {
    assert.deepEqual(events[0], [0, startTime])
    assert.equal(events.at(-1)[0], 0)
    assert.ok(events.at(-1)[1] < stopTime)
    assert.ok(events[2][1] - startTime > 0.015)
  }
  quietBell()
  for (const { events } of channels) assert.deepEqual(events.at(-1), [0, 1.04])
})
