import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { names } from '../src/story.ts'

test('Walking keeps a shoe on the floor and the supporting foot planted across the cast', async () => {
  const gradient = { addColorStop() {} }
  const ctx = { createRadialGradient: () => gradient, fillRect() {} }
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const { person } = await import('../src/models.ts')
  for (const id of [...Object.keys(names), 'headphones']) {
    const actor = person(new T.Group(), id, 0, 0)
    actor.g.rotation.y = 0
    const ankles = []
    actor.g.traverse((obj) => {
      if (obj.name === 'ankle') ankles.push(obj)
    })
    assert.equal(ankles.length, 2)
    const prev = [null, null]
    const lifted = [false, false]
    const speed = id === 'headphones' ? 1.55 : 2.18
    for (let frame = 0; frame < 180; frame++) {
      const walking = frame > 0 && frame < 160
      if (walking) actor.g.position.z += speed / 60
      actor.animate(frame / 60, walking, false)
      actor.g.updateMatrixWorld(true)
      const heights = ankles.map((ankle, i) => {
        const box = new T.Box3().setFromObject(ankle, true)
        const z = ankle.getWorldPosition(new T.Vector3()).z
        if (box.min.y > 0.06) lifted[i] = true
        if (frame > 12 && walking && prev[i] !== null && Math.abs(box.min.y) < 1e-6)
          assert.ok(Math.abs(z - prev[i]) < 1e-5, id + ' slides')
        prev[i] = Math.abs(box.min.y) < 1e-6 ? z : null
        return box.min.y
      })
      assert.ok(Math.abs(Math.min(...heights)) < 0.001, id + ' ' + frame + ' ' + heights)
      if (frame === 179) assert.ok(Math.max(...heights) < 0.001)
    }
    assert.deepEqual(lifted, [true, true])
  }
})
