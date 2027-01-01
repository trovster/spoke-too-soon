import test from 'node:test'
import assert from 'node:assert/strict'
import { interact as use, start, tasks, rooms } from '../src/story.ts'
import { path, clear, leave } from '../src/walk.ts'

function select(line, pattern) {
  const option = line.choices?.find(([name]) => pattern.test(name))
  assert.ok(option, 'No matching reply to ' + line.text)
  return option[1]()
}
function recordTill(s) {
  // Nell has to say yes, then the recorder has to be used on the till.
  assert.match(use(s, 'till').text, /ask Nell/)
  assert.deepEqual([use(s, 'till', 'tape').who, s.bag.includes('tape')], ['nell', true])
  select(use(s, 'nell'), /record/)
  assert.ok(!use(s, 'nell').choices.some(([text]) => /record/.test(text)))
  assert.match(use(s, 'till').text, /Nell said yes/)
  assert.ok(!s.bag.includes('chime'))
  use(s, 'till', 'tape')
  assert.ok(s.bag.includes('chime') && !s.bag.includes('tape'))
}
function returnCat(s) {
  const loan = select(use(s, 'kit'), /Biscuit/)
  select(loan, /borrow/)
  assert.ok(s.bag.includes('tape'))
  recordTill(s)
  use(s, 'cat', 'chime')
  assert.equal(s.cat, 'following')
  select(use(s, 'nell'), /reward/)
  assert.equal(s.cat, 'home')
  assert.ok(s.bag.includes('cash'))
  select(use(s, 'gord'), /£5/)
  assert.ok(s.bag.includes('tube'))
  assert.ok(!s.bag.includes('cash'))
}
function getLink(s) {
  use(s, 'desk')
  use(s, 'desk')
  use(s, 'fridge')
  assert.deepEqual(
    s.bag.filter((v) => v === 'string'),
    ['string'],
  )
  use(s, 'string', 'magnet')
  assert.ok(s.bag.includes('fishing'))
  use(s, 'drain')
  assert.ok(s.bag.includes('link'))
}
for (const order of ['cat', 'link'])
  test('Full adventure, ' + order + ' first, including saving between repairs', () => {
    let s = start()
    if (order === 'cat') {
      returnCat(s)
      select(use(s, 'bike'), /tube/)
    } else {
      getLink(s)
      use(s, 'bike', 'link')
    }
    s = JSON.parse(JSON.stringify(s))
    if (order === 'cat') {
      getLink(s)
      select(use(s, 'bike'), /chain/)
    } else {
      returnCat(s)
      use(s, 'bike', 'tube')
    }
    assert.ok(tasks(s).every(([done]) => done))
    assert.deepEqual(s.bag, [])
  })
test('Declining, wrong combinations and red herrings preserve progress', () => {
  const s = start()
  select(select(use(s, 'kit'), /Biscuit/), /later/)
  select(select(use(s, 'gord'), /How much/), /tab/)
  assert.deepEqual(s, start())
  use(s, 'fridge')
  use(s, 'desk')
  const saved = structuredClone(s)
  for (const target of [
    'drain',
    'tv',
    'toast',
    'kit',
    'sofa',
    'gord',
    'bike',
    'bed',
    'poster',
    'nell',
    'till',
  ]) {
    assert.ok(use(s, target, 'magnet').text)
    assert.deepEqual(s, saved)
  }
  use(s, 'magnet', 'string')
  use(s, 'drain', 'fishing')
  returnCat(s)
  use(s, 'fridge')
  use(s, 'desk')
  assert.deepEqual(s.bag, ['link', 'tube'])
})
test('Movement goes around furniture and clamps blocked taps', () => {
  const a = { width: 8, depth: 8, blocks: [[2, 2, 6, 6]] }
  let [x, z] = [1, 4]
  for (const [tx, tz] of path(a, [x, z], [7, 4])) {
    for (let i = 0; i <= 100; i++) assert.ok(clear(a, x + ((tx - x) * i) / 100, z + ((tz - z) * i) / 100))
    x = tx
    z = tz
  }
  assert.deepEqual([x, z], [7, 4])
  assert.ok(clear(a, ...path(a, [1, 4], [4, 4]).at(-1)))
})
test('Every location has a return route and every interaction is reachable', async () => {
  // Build the actual geometry in Node. Only the artwork on canvas decals needs a stub.
  const noop = () => {}
  const ctx = new Proxy(
    { canvas: { height: 200 } },
    { get: (obj, k) => obj[k] ?? (() => ({ addColorStop: noop })) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  const { build } = await import('../src/world.ts')
  const areas = Object.fromEntries(Object.keys(rooms).map((room) => [room, build({ ...start(), room })]))
  for (const room of ['bed', 'lounge', 'kitchen', 'street']) {
    // Rooms look out at the sunset. The street looks in at the living room.
    const view = areas[room].hot.find((h) => /window/i.test(h.label)).id
    assert.match(use({ ...start(), room }, view).text, room === 'street' ? /our living room/ : /sunset/)
    assert.equal(areas[room].hot.some((h) => h.id === 'lights'), room !== 'street')
  }
  const street = areas.street
  const shop = street.hot.find((h) => h.exit === 'shop')
  for (const x of [23.4, 24.9, 26]) {
    assert.equal(clear(street, x, 4.8), false)
    for (const from of [shop.go, [27.6, 5.8]]) {
      const end = path(street, from, [x, 4.6]).at(-1)
      assert.ok(end[0] < 22.81 || end[1] >= 5.32, String(end))
    }
  }
  const listener = street.actors.get('headphones').g
  const marker = street.hot.find((h) => h.id === 'headphones')
  const positions = []
  for (let i = 0; i < 800; i++) {
    street.pace(1 / 60, 10, 6)
    positions.push(listener.position.x)
    assert.equal(marker.at[0], listener.position.x)
    assert.equal(marker.go[0], listener.position.x)
    assert.ok(clear(street, ...marker.go))
    assert.ok(!clear(street, listener.position.x, listener.position.z))
  }
  assert.equal(Math.min(...positions), 19.593)
  assert.equal(Math.max(...positions), 26.02)
  for (const [id, world] of Object.entries(areas)) {
    const from = world.hot.find((h) => h.exit).go
    for (const h of world.hot) {
      const end = path(world, from, h.go).at(-1)
      assert.ok(
        Math.hypot(h.go[0] - end[0], h.go[1] - end[1]) < 0.46,
        id + ' → ' + h.id + ' ' + end + ' vs ' + h.go,
      )
      if (!h.exit) continue
      assert.ok(areas[h.exit].hot.some((h) => h.exit === id))
      for (const start of world.hot) {
        // Turning more than 1.1 radians at once makes Jamie stop.
        const way = leave(start.go, path(world, start.go, h.go), h.go, h.through)
        const turns = way.slice(-10).map(([x, z], i, all) => Math.atan2(x - (all[i - 1] ?? start.go)[0], z - (all[i - 1] ?? start.go)[1]))
        for (let i = 2; i < turns.length; i++)
          assert.ok(Math.abs(Math.atan2(Math.sin(turns[i] - turns[i - 1]), Math.cos(turns[i] - turns[i - 1]))) < 1, id + ': ' + start.id + ' → ' + h.id + ' ' + turns)
      }
    }
  }
})

test('Objects exhaust their own facts, including across saves', () => {
  let s = start()
  for (const id of [
    'skate',
    'chair',
    'vinyl',
    'lamp',
    'coffee',
    'sofa',
    'toast',
    'fruit',
    'bakery',
    'bed',
    'sink',
    'cat',
    'headphones',
    'drain',
    'bike',
    'till',
  ]) {
    const lines = Array.from({ length: 3 }, () => use(s, id).text)
    assert.equal(new Set(lines).size, 3, id)
    s = JSON.parse(JSON.stringify(s))
    assert.match(use(s, id).text, /out of facts/, id)
  }
  getLink(s)
  assert.ok(use(s, 'bike').choices.length)
  returnCat(s)
})
test('The sofa and peeking cat have different reactions, even with a recording', () => {
  const s = start()
  assert.notEqual(use(s, 'cat').text, use(s, 'sofa').text)
  select(select(use(s, 'kit'), /Biscuit/), /borrow/)
  recordTill(s)
  use(s, 'sofa', 'chime')
  assert.equal(s.cat, 'hidden')
  assert.deepEqual(s.bag, ['chime'])
  for (let i = 0; i < 5; i++) assert.match(use(s, 'cat').text, /from my bag/)
  assert.equal(s.cat, 'hidden')
  use(s, 'cat', 'chime')
  assert.equal(s.cat, 'following')
})
test('Both passers-by can talk, the listener ignores Jamie', () => {
  const s = start()
  assert.equal(select(use(s, 'sol'), /chain/).who, 'sol')
  assert.equal(select(use(s, 'mae'), /baker/).who, 'mae')
  assert.equal(use(s, 'headphones').who, 'me')
  assert.equal(use(s, 'headphones').choices, undefined)
})
