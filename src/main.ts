import { bell, unlockBell, quietBell } from './bell'
import '@fontsource/outfit/latin-600.css'
import '@fontsource/outfit/latin-800.css'
import './style.css'
import * as T from 'three'
import { build, type Hot } from './world'
import { person, cat, bike } from './models'
import { clear, leave, path, type Point } from './walk'
import { interact, rooms, start, names, items, tasks, type Item, type Line, type Room } from './story'
import { clipName, playVoice, speaking, stop } from './voices'
import { icon, ridingHome } from './icons'
import { apartment, environment, lighting } from './lighting'
import { turnTowards } from './motion'

if ((navigator as Navigator & { standalone?: boolean }).standalone) {
  const root = document.documentElement
  root.classList.add('standalone')
  const fit = () => {
    const short = Math.min(screen.width, screen.height),
      long = Math.max(screen.width, screen.height),
      w = root.clientWidth
    root.style.setProperty('--app-h', w === short ? long + 'px' : w === long ? short + 'px' : '100%')
  }
  new ResizeObserver(fit).observe(root)
  addEventListener('load', fit)
}
if (import.meta.env.PROD && import.meta.env.VITE_ARTWORK !== '1' && 'serviceWorker' in navigator)
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {})
for (const e of ['gesturestart', 'gesturechange'])
  addEventListener(e, (e) => e.preventDefault(), { passive: false })
const $ = (id: string) => document.getElementById(id)!
const app = $('app'),
  canvas = $('scene') as HTMLCanvasElement,
  before = $('before') as HTMLCanvasElement,
  markers = $('markers'),
  speech = $('speech'),
  panel = $('panel'),
  overlay = $('overlay'),
  tip = $('tip')
const touch = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch')
if (touch) app.classList.add('touch')
addEventListener('touchstart', () => app.classList.add('touch'), { once: true })
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const key = 'spoke-too-soon-v1'
let s = start(),
  muted = false,
  first = true
try {
  const saved = JSON.parse(localStorage.getItem(key) || 'null')
  if (import.meta.env.VITE_ARTWORK !== '1' && saved && saved.room in rooms && Array.isArray(saved.bag)) {
    s = saved
    first = false
  }
  muted = localStorage.getItem(key + '-mute') === 'true'
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s))
    localStorage.setItem(key + '-mute', String(muted))
  } catch {}
}
const clips = import.meta.glob<string>('./audio/*.mp3', { eager: true, import: 'default' })
const hasVoices = Object.keys(clips).length > 0
// Without a choice to make, carry on once the line has been heard, or after long enough to read it.
let heard = false,
  quiet = 0
function hush() {
  stop()
  heard = false
  quiet = 0
}
function speak(line: Line) {
  if (muted) return
  const url = clips['./audio/' + clipName(line)]
  void playVoice(url ? unlockBell() : undefined, url)
}
// Unlock from the gesture itself, before the walk to a hotspot finishes.
function unlockAudio() {
  if (!muted && hasVoices) unlockBell()
}
app.addEventListener('pointerup', unlockAudio, true)
app.addEventListener('keydown', unlockAudio)
let renderer: T.WebGLRenderer, world: ReturnType<typeof build>
let next: typeof world | undefined // the room Jamie is walking to, built before setting off
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 90),
  ray = new T.Raycaster()
let player = person(scene, 'me', 4.22, 4.371)
const pet = cat(scene, 3.371, 4.923)
const target = new T.Mesh(
  new T.RingGeometry(0.172, 0.223, 36),
  new T.MeshBasicMaterial({ color: 0xffefad, transparent: true, opacity: 0.92 }),
)
target.rotation.x = -Math.PI / 2
scene.add(target)
target.visible = false
const { sun, setRoom, illuminate } = lighting(scene)
let power = 1
const lightsOn = () => !apartment(s.room) || !s.lightsOff?.[s.room]
function toggleLights() {
  s.lightsOff ??= {}
  s.lightsOff[s.room] = lightsOn()
  world.setFixtures(lightsOn())
  hud()
  save()
  dirty = true
}
let selected: Item | undefined,
  spotlight = false,
  active: Line | null = null,
  revealed = false,
  modal = '',
  hover = '',
  route: Point[] = [],
  pending: Hot | undefined
let W = 0,
  H = 0,
  scale = 0,
  time = 0,
  finished = 0,
  dirty = true
let points: { h: Hot; x: number; y: number; btn: HTMLButtonElement }[] = []
// Between rooms the camera makes one move. A picture of the old room slides out as the new one
// slides in, held together at the doorway Jamie is walking through.
let pan: { from: number; x: number; y: number; scale: number; door: T.Vector3 } | undefined
let cameraX = 4,
  cameraZ = 4,
  baseScale = 1,
  zoom = 1
function resize() {
  if (W !== canvas.clientWidth || H !== canvas.clientHeight) pan = undefined
  W = canvas.clientWidth
  H = canvas.clientHeight
  if (!W || !H || !renderer || !world) return
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(W, H, false)
  const street = s.room === 'street'
  baseScale = street ? Math.min(W / 6.45, H / 8.76) : Math.min(W / 11.29, H / 8.44)
  frameCamera(1)
}
function frameCamera(blend: number) {
  const street = s.room === 'street',
    portrait = W / H < 0.94
  const pitch = ((street ? 24 : portrait ? 31 : 25) * Math.PI) / 180
  const yaw = street ? 0.084 : 0.693
  const pos = player.g.position
  let cx = street
    ? T.MathUtils.clamp(
        pos.x,
        Math.min(6.2, (W / baseScale) * 0.35),
        world.width - Math.min(6.2, (W / baseScale) * 0.35),
      )
    : 4
  let cz = street ? Math.min(6.74, pos.z * 0.56 + 3.24) : 4
  let aim = street ? 1.26 : 1.764
  let factor = 1
  if (active && !reduced.matches) {
    const other = world.actors.get(active.who)?.g.position ?? pos
    cx = (pos.x + other.x) / 2
    cz = (pos.z + other.z) / 2
    factor = street ? 1.19 : portrait ? 1.85 : 1.43
    aim = active.choices?.length ? 0.55 : 1.169
    if (H < 515) {
      aim = active.choices?.length ? 0.4 : 1.05
      factor = 1.15
    }
  }
  const tween = (a: number, b: number) => (Math.abs(a - b) < 0.0005 ? b : T.MathUtils.lerp(a, b, blend))
  if (blend !== 1 && !pan && cameraX === cx && cameraZ === cz && zoom === factor && cam.userData.aim === aim) {
    if (world.pace && !active && !reduced.matches) {
      const listener = points.find(({ h }) => h.id === 'headphones')!
      const previous = listener.x
      project(listener)
      if (listener.x !== previous && (!listener.btn.hidden || (listener.x >= 7 && listener.x <= W - 7))) {
        if (
          hover === listener.h.id &&
          !listener.btn.matches(':focus-visible') &&
          !listener.btn.matches(':hover') &&
          mouse &&
          hit(mouse) !== listener.h
        )
          clearHover()
        else labels()
      }
    }
    return
  }
  cameraX = tween(cameraX, cx)
  cameraZ = tween(cameraZ, cz)
  zoom = tween(zoom, factor)
  scale = baseScale * zoom
  const targetY = tween(cam.userData.aim ?? aim, aim)
  cam.userData.aim = targetY
  cam.position.set(cameraX + 22 * Math.sin(yaw), targetY + 22 * Math.tan(pitch), cameraZ + 22 * Math.cos(yaw))
  cam.lookAt(cameraX, targetY, cameraZ)
  const sx = street ? cameraX : 4
  sun.target.position.set(sx, 0, 4)
  sun.position.set(sx + 7, 10, 9)
  if (street) {
    $('west').hidden = cameraX <= Math.min(6.2, (W / baseScale) * 0.35) + 0.1
    $('east').hidden = cameraX >= world.width - Math.min(6.2, (W / baseScale) * 0.35) - 0.1
  } else $('west').hidden = $('east').hidden = true
  cam.updateMatrixWorld()
  const middle = panned()
  cam.right = middle.x + W / scale / 2
  cam.left = middle.x - W / scale / 2
  cam.top = middle.y + H / scale / 2
  cam.bottom = middle.y - H / scale / 2
  cam.updateProjectionMatrix()
  for (const pt of points) project(pt)
  labels()
  positionBubble()
  dirty = true
}
function panned() {
  const middle = new T.Vector2()
  const elapsed = pan ? time - pan.from : 1
  const t = T.MathUtils.smoothstep(elapsed, 0, 0.95)
  if (pan) {
    const door = pan.door.clone().applyMatrix4(cam.matrixWorldInverse)
    const x = T.MathUtils.lerp(pan.x, door.x * scale, t),
      y = T.MathUtils.lerp(pan.y, door.y * scale, t)
    scale = T.MathUtils.lerp(pan.scale, scale, t)
    middle.set(door.x - x / scale, door.y - y / scale)
    before.style.transformOrigin = W / 2 + pan.x + 'px ' + (H / 2 - pan.y) + 'px'
    before.style.transform = `translate(${x - pan.x}px,${pan.y - y}px) scale(${scale / pan.scale})`
    before.style.opacity = String(1 - T.MathUtils.smoothstep(elapsed, 0.3, 0.85))
  }
  if (t === 1) pan = undefined
  before.hidden = !pan
  canvas.style.opacity = String(T.MathUtils.smoothstep(elapsed, 0, 0.3))
  markers.style.opacity = String(t)
  return middle
}
function project(pt: (typeof points)[number]) {
  const v = new T.Vector3(...pt.h.at).project(cam)
  pt.x = ((v.x + 1) * W) / 2
  pt.y = ((1 - v.y) * H) / 2
}
function labels() {
  const rects: number[][] = []
  const compact = W < 600 || H < 460
  for (const { h, x, y, btn } of points) {
    btn.hidden = x < 7 || x > W - 7 || y < 0 || y > H
    if (btn.hidden) continue
    const npc = world.actors.has(h.id) && h.id !== 'headphones'
    const full = spotlight || hover === h.id || !!h.exit || h.id === 'bike'
    const cls = 'mark ' + (full ? 'label' : npc ? 'chat' : 'dot') + (h.exit ? ' exit' : '')
    if (btn.className !== cls) btn.className = cls
    const label = npc ? 'Talk to ' + h.label : h.label
    const html = full
      ? (npc ? icon('talk') : '') + label + (h.exit ? icon('arrow') : '')
      : npc
        ? icon('talk')
        : ''
    if (btn.dataset.content !== html) {
      btn.dataset.content = html
      btn.innerHTML = html
    }
    let px = x,
      py = y
    if (full || npc) {
      const w = btn.offsetWidth / 2
      px = Math.min(W - w - 6, Math.max(w + 6, x))
      py -= scale * (npc ? 1.317 : h.exit ? 0.78 : h.id === 'bike' ? 0.953 : 0.511) + 9
      py = Math.max(py, compact ? 60 : 78)
      for (
        let i = 0;
        i < 6 &&
        rects.some(([a, b, d]) => Math.abs(px - a) < w + d + 3 && Math.abs(py - b) < (compact ? 33 : 40));
        i++
      )
        py += compact ? 34 : 41
      rects.push([px, py, w])
    }
    btn.style.left = px + 'px'
    btn.style.top = py + 'px'
  }
}
// Touch areas overlap on small screens, so the one on top isn't always the one that was tapped.
function nearest({ clientX: x, clientY: y }: MouseEvent) {
  let best: Hot | undefined,
    dist = Infinity
  if (!x && !y) return // pressed with the keyboard, or passed on by the double-tap script
  for (const { h, btn } of points) {
    if (btn.hidden) continue
    const r = btn.getBoundingClientRect(),
      dot = btn.classList.contains('dot')
    const d = Math.hypot(
      dot ? x - (r.left + r.right) / 2 : Math.max(r.left - x, 0, x - r.right),
      dot ? y - (r.top + r.bottom) / 2 : Math.max(r.top - y, 0, y - r.bottom),
    )
    if (d < dist) {
      dist = d
      best = h
    }
  }
  return best
}
function rebuild(entering = false) {
  if (world) {
    scene.remove(world.root)
    world.root.traverse((o) => {
      if (o instanceof T.Mesh) {
        if (o.userData.baked) o.geometry.dispose()
        if (o.material instanceof T.MeshBasicMaterial && o.material.map && !o.material.userData.shared) {
          o.material.map.dispose()
          o.material.dispose()
        }
      }
    })
  }
  world = (entering && next) || build(s)
  next = undefined
  scene.add(world.root)
  setRoom(s.room)
  if (entering) power = Number(lightsOn())
  illuminate(s.room, power)
  world.setFixtures(lightsOn())
  pet.visible = s.cat === 'following'
  if (pet.visible && pet.position.distanceTo(player.g.position) > 2)
    pet.position.copy(player.g.position).add(new T.Vector3(-0.684, 0, 0.599))
  markers.replaceChildren()
  points = world.hot.map((h) => {
    const btn = document.createElement('button')
    btn.setAttribute('aria-label', h.label)
    btn.dataset.id = h.id
    btn.onclick = (e) => {
      const to = nearest(e) ?? h
      walk(to.go, to)
    }
    btn.onpointerenter = (e) => {
      if (e.pointerType === 'mouse' && hover !== h.id && !active && !modal) {
        hover = h.id
        labels()
      }
    }
    btn.onfocus = () => {
      if (btn.matches(':focus-visible')) {
        hover = h.id
        labels()
      }
    }

    btn.onblur = () => {
      if (hover === h.id) clearHover()
    }
    markers.append(btn)
    return { h, x: 0, y: 0, btn }
  })
  hover = ''
  if (!entering) frameCamera(1)
  hud()
}
const ajar = 1.78
function enter(room: Room, old?: Room) {
  pan = undefined
  if (!old) next = undefined
  if (old && !reduced.matches) {
    const at = player.g.position.clone().project(cam)
    pan = { from: time, x: (at.x * W) / 2, y: (at.y * H) / 2, scale, door: new T.Vector3() }
    renderer.render(scene, cam)
    before.width = canvas.width
    before.height = canvas.height
    before.getContext('2d')!.drawImage(canvas, 0, 0)
  }
  s.room = room
  route = []
  pending = undefined
  target.visible = false
  rebuild(true)
  const door = old && world.hot.find((h) => h.exit === old)
  if (door) {
    const [x, z] = pan ? door.through! : door.go
    const yaw = Math.atan2(door.go[0] - door.through![0], door.go[1] - door.through![1])
    const ahead = (d: number): Point => [x + d * Math.sin(yaw), z + d * Math.cos(yaw)]
    player.g.position.set(x, 0, z)
    player.face(yaw, true)
    pet.position.set(ahead(-0.7)[0], 0, ahead(-0.7)[1])
    pet.rotation.y = yaw
    if (door.leaf) door.leaf.rotation.y = ajar
    if (pan) {
      pan.door.set(x, 0, z)
      // Far enough in to clear the doorway, with room for Biscuit behind.
      route = [door.go, ahead(1.5)].filter((p) => clear(world, ...p))
    }
  } else {
    const [x, z]: Point = room === 'bed' ? [4.22, 4.371] : room === 'street' ? [10.2, 5.37] : [4.3, 5.4]
    player.g.position.set(x, 0, z)
    player.face(0.42, true)
    pet.position.set(x + 0.512, 0, z + 0.583)
  }
  resize()
  if (old) save()
}
function hud() {
  markers.querySelector('[data-id=lights]')?.setAttribute('aria-pressed', String(lightsOn()))
  $('location').innerHTML =
    icon('pin') +
    '<div><small>' +
    (apartment(s.room)
      ? 'Apartment'
      : s.room === 'street'
        ? 'Outside'
        : 'Maple Street') +
    '</small>' +
    rooms[s.room] +
    '</div>'
  $('sound').innerHTML = icon(muted ? 'mute' : 'sound')
  $('sound').setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound')
  $('pause').innerHTML = icon('pause')
  $('eye').innerHTML = icon('eye')
  $('eye').setAttribute('aria-pressed', String(spotlight))
  $('bag').innerHTML = icon('bag') + 'Bag' + (s.bag.length ? '<b>' + s.bag.length + '</b>' : '')
  $('tasks').innerHTML = icon('tasks') + 'Tasks <b>' + tasks(s).filter((t) => t[0]).length + '/4</b>'
  tip.innerHTML = selected
    ? '<button id="cancel">' + icon(selected) + 'Use ' + items[selected] + icon('close') + '</button>'
    : first
      ? icon('mouse') +
        '<span class="desktop">Click to walk or inspect</span><span class="mobile">Tap to walk or inspect</span>'
      : ''
  if (selected)
    $('cancel').onclick = () => {
      selected = undefined
      hud()
    }
}
function walk(to: Point, h?: Hot) {
  if (!muted && (h?.id === 'till' || h?.id === 'nell' || h?.id === 'cat' || h?.id === 'bike')) unlockBell()
  if (active || modal || s.won) return
  if (h) unlockAudio()
  hover = ''
  labels()
  if (first) {
    first = false
    hud()
  }
  pending = h
  next = h?.exit && build({ ...s, room: h.exit })
  const { x, z } = player.g.position
  route = path(world, [x, z], to)
  const end = route.at(-1)!
  target.position.set(end[0], 0.051, end[1])
  target.visible = true
  if (reduced.matches) {
    player.g.position.set(end[0], 0, end[1])
    route = []
    arrived()
  } else if (h?.through) route = leave([x, z], route, h.go, h.through)
}
function arrived() {
  target.visible = false
  const h = pending
  pending = undefined
  if (!h) return
  if (h.exit) {
    enter(h.exit, s.room)
    return
  }
  const v = player.g.position
  const yaw = Math.atan2(h.at[0] - v.x, h.at[2] - v.z)
  player.face(yaw, reduced.matches)
  if (h.id === 'lights') return toggleLights()
  const npc = world.actors.get(h.id)
  if (npc && h.id !== 'headphones') npc.face(yaw + Math.PI, reduced.matches)
  const item = selected
  selected = undefined
  change(() => interact(s, h.id, item))
}
function change(action: () => Line | null) {
  const before = JSON.stringify(s)
  const oldBag = s.bag
  const oldCat = s.cat
  const line = action()
  if (!muted && !oldBag.includes('chime') && s.bag.includes('chime')) bell('till')
  if (!muted && oldCat === 'hidden' && s.cat === 'following') bell('tape')
  if (before !== JSON.stringify(s)) {
    save()
    // Only rebuild scenery when a prop actually changes. Dialogue should
    // preserve the direction the shopkeeper turned to face the player.
    if (oldCat !== s.cat || (['bed', 'kitchen', 'street'].includes(s.room) && oldBag !== s.bag)) rebuild()
    else hud()
  } else hud()
  show(line)
}
const bubble = $('bubble')
let revealTimer = 0
function positionBubble() {
  if (!active || bubble.hidden) return
  const speaker = world.actors.get(active.who) ?? player
  const point = speaker.g.position.clone()
  point.y = active.who === 'me' ? 2.41 : 2.55
  point.project(cam)
  const x = ((1 + point.x) * W) / 2,
    y = ((1 - point.y) * H) / 2
  const width = bubble.offsetWidth,
    height = bubble.offsetHeight
  const left = Math.max(10, Math.min(W - width - 10, x - width / 2))
  const ceiling = H < 515 ? 5 : $('pause').getBoundingClientRect().bottom + 6
  const limit = (speech.hidden ? H : speech.getBoundingClientRect().top) - height - 18
  const top = Math.max(Math.min(ceiling, limit), Math.min(y - height - 16, limit))
  bubble.style.left = left + 'px'
  bubble.style.top = Math.max(5, top) + 'px'
}
function show(line: Line | null) {
  hush()
  clearTimeout(revealTimer)
  active = line
  revealed = false
  dirty = true
  speech.replaceChildren()
  speech.hidden = true
  bubble.hidden = !line
  app.classList.toggle('talking', !!line)
  if (!line) {
    hover = ''
    labels()
    if (s.chain && s.tyre && !s.won) finish()
    return
  }
  const color = {
    kit: '#d1afff',
    me: '#ffce65',
    nell: '#ffa78d',
    gord: '#85e5d8',
    sol: '#ffbb7b',
    mae: '#c6e8a9',
  }[line.who]
  bubble.style.setProperty('--speaker', color)
  $('who').textContent = names[line.who]
  $('words').textContent = line.text
  positionBubble()
  speak(line)
  if (line.choices?.length) {
    const title = document.createElement('strong')
    title.textContent = line.who === 'me' ? 'Choose an action' : 'Choose a reply'
    speech.append(title)
    for (const [i, [text, fn]] of line.choices.entries()) {
      const b = document.createElement('button')
      const number = document.createElement('b')
      number.textContent = String(i + 1)
      number.setAttribute('aria-hidden', 'true')
      b.append(number, text)
      b.onclick = () => {
        if (active === line) change(fn)
      }
      speech.append(b)
    }
    revealTimer = window.setTimeout(reveal, reduced.matches ? 0 : 450)
  } else {
    const done = document.createElement('button')
    done.innerHTML = 'Continue ' + icon('arrow')
    done.className = 'continue'
    done.onclick = advance
    speech.append(done)
    reveal()
  }
}
function reveal() {
  if (!active) return
  revealed = true
  speech.hidden = false
  positionBubble()
}
function advance() {
  if (!active) return
  stop()
  if (!active.choices?.length) return show(null)
  clearTimeout(revealTimer)
  reveal()
}
bubble.onclick = advance
function finish() {
  if (!muted) bell('bike')
  s.won = true
  spotlight = false
  enter('street')
  save()
  finished = time
  const cycle = bike(world.root, 0, 0, 9.49, 0)
  cycle.name = 'finale'
  player.g.rotation.y = Math.PI / 2
  player.g.scale.setScalar(1)
  ride(0)
  app.classList.add('ending')
  dirty = true
  if (reduced.matches) open('win')
}
function ride(elapsed: number) {
  const x = 10.68 + elapsed * 3.78
  const cycle = world.root.getObjectByName('finale')!
  cycle.position.set(x, -0.098, 9.49)
  for (const wheel of cycle.children) if (wheel.name === 'wheel') wheel.rotation.z = -elapsed * 5.35
  player.g.position.set(x - 0.47, -0.098, 9.49)
  player.ride(elapsed * 5.35)
}
function close() {
  if (modal === 'intro') save() // only explain the game on the first visit
  modal = ''
  overlay.hidden = true
  overlay.querySelector('.confetti')?.remove()
  dirty = true
  stop()
  if (active) positionBubble()
}
const credit = 'Voices by <a href="https://elevenlabs.io" target="_blank" rel="noopener">elevenlabs.io</a>'
function open(type: string) {
  clearHover()
  modal = type
  panel.classList.toggle('clipboard', type === 'tasks')
  panel.classList.toggle('won', type === 'win')
  overlay.hidden = false
  hush()
  if (type !== 'win') quietBell()
  const title = (
    {
      bag: 'Your bag',
      tasks: 'Fix your bike',
      pause: 'Paused',
      intro: 'Fix the bike, catch the sunset',
      reset: 'Start again?',
      win: 'Back on two wheels!',
    } as Record<string, string>
  )[type]
  panel.innerHTML =
    (type !== 'win' ? '<button aria-label="Close" id="x">' + icon('close') + '</button>' : '') +
    '<h1>' +
    title +
    '</h1>'
  if ($('x')) $('x').onclick = close
  const add = (html: string, cb?: () => void, cls = '') => {
    const el = document.createElement(cb ? 'button' : 'div')
    el.innerHTML = html
    el.className = cls
    if (cb) el.onclick = cb
    panel.append(el)
  }
  if (type === 'bag') {
    route = []
    pending = undefined
    target.visible = false
    add(
      !s.bag.length
        ? 'Empty, except for a heroic amount of lint. Try the desk in your bedroom.'
        : selected
          ? 'Use ' + items[selected] + ' with another item, or select it again to put it away.'
          : 'Select an item, then tap a person or object. Reopen the bag to combine items.',
    )
    for (const it of s.bag)
      add(
        icon(it) + items[it],
        () => {
          close()
          if (selected && it !== selected) {
            const prev = selected
            selected = undefined
            change(() => interact(s, it, prev))
          } else {
            selected = selected ? undefined : it
            hud()
          }
        },
        it === selected ? 'picked' : '',
      )
    if (s.bag.includes('magnet') && s.bag.includes('string'))
      add(
        'Tie string to magnet',
        () => {
          close()
          selected = undefined
          change(() => interact(s, 'string', 'magnet'))
        },
        'primary',
      )
  } else if (type === 'tasks') {
    const list = tasks(s)
    const count = list.filter(([done]) => done).length
    panel.insertAdjacentHTML('afterbegin', '<div class="clip" aria-hidden="true"></div>')
    add('<b>' + count + ' of 4 done</b> · Tap a task for a hint', undefined, 'progress')
    for (const [done, label, hint] of list) {
      const mark =
        '<span class="check" aria-hidden="true">' +
        (done
          ? '<svg viewBox="0 0 32 32"><path d="M4 16 13 26 31 3" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          : '') +
        '</span>'
      const html = mark + '<span>' + label + '</span>'
      if (done) {
        add(html, undefined, 'complete')
        panel.lastElementChild!.setAttribute('aria-label', label + ' completed')
      } else {
        add(
          html,
          () => {
            const p = b.querySelector('p')
            if (p) p.remove()
            else b.insertAdjacentHTML('beforeend', '<p>' + hint + '</p>')
            b.setAttribute('aria-expanded', String(!p))
            if (!p) b.scrollIntoView({ block: 'nearest' })
          },
          'task',
        )
        const b = panel.lastElementChild!
        b.setAttribute('aria-expanded', 'false')
      }
    }
  } else if (type === 'pause') {
    add(
      'Click the floor to walk, doors to travel and people to chat. Choose a reply below the caption. Use the eye to find every hotspot.',
    )
    add('Resume', close, 'primary')
    add('Start again', () => open('reset'))
    add(credit, undefined, 'credit')
  } else if (type === 'intro') {
    add(
      'Jamie has a flat tyre, a missing chain link, and a sunset ride to catch. Explore, chat to the neighbours and take your time.',
    )
    const how = (key: string, title: string, text: string) =>
      add(icon(key) + '<div><b>' + title + '</b>' + text + '</div>', undefined, 'how')
    how('talk', 'Look around', (touch ? 'Tap' : 'Click') + ' the floor to walk, and people or objects to find out more.')
    how('bag', 'Bag', 'Holds what you find. Choose an item, then choose where to use it.')
    how('tasks', 'Tasks', 'Lists what’s left to do. Choose a task for a hint.')
    add('Start exploring', close, 'primary')
    add(credit, undefined, 'credit')
  } else if (type === 'reset') {
    add('This will clear your saved adventure.')
    add('Keep playing', close, 'primary')
    add('Restart', restart)
  } else {
    if (!muted) bell('bike')
    panel.insertAdjacentHTML('afterbegin', ridingHome)
    overlay.insertAdjacentHTML('afterbegin', '<div class="confetti" aria-hidden="true">' + '<i></i>'.repeat(60) + '</div>')
    for (const [i, bit] of overlay.querySelectorAll<HTMLElement>('.confetti i').entries())
      bit.style.cssText = `left:${(i * 61.8) % 100}%;--drift:${((i * 37) % 30) - 15}vw;--c:${['#ffcf57', '#f15037', '#35c9bc', '#fff0cf', '#d1afff'][i % 5]};animation-delay:${((i * 0.377) % 3.4).toFixed(2)}s;animation-duration:${3.2 + ((i * 7) % 10) / 5}s`
    add(
      'You found Biscuit, paid Gord and fixed your bike. You made the sunset ride with enough time to stop for chips.',
    )
    add('Play again', restart, 'primary')
  }
}
function restart() {
  stop()
  s = start()
  first = true
  spotlight = false
  selected = undefined
  finished = 0
  app.classList.remove('ending')
  scene.remove(player.g)
  player.g.traverse((o) => {
    if (o instanceof T.Mesh && o.userData.baked) o.geometry.dispose()
  })
  player = person(scene, 'me', 4.22, 4.371)
  show(null)
  close()
  enter('bed')
  save()
}
$('sound').onclick = () => {
  muted = !muted
  if (muted) quietBell()
  hush()
  if (!muted && active) speak(active)
  save()
  hud()
}
$('pause').onclick = () => open('pause')
$('tasks').onclick = () => open('tasks')
$('bag').onclick = () => open('bag')
$('eye').onclick = () => {
  spotlight = !spotlight
  labels()
  hud()
}
overlay.onclick = (e) => {
  if (e.target === overlay && modal !== 'win') close()
}
for (const dir of [-1, 1]) {
  const btn = $(dir < 0 ? 'west' : 'east')
  btn.innerHTML = icon('arrow')
  btn.onclick = () => {
    if (s.room !== 'street' || s.won || active || modal) return
    const x = player.g.position.x
    walk([T.MathUtils.clamp(x + dir * Math.min(8, (W / scale) * 0.68), 0.6, 35.4), 6.46])
  }
}
function hit(e: PointerEvent) {
  const dx = e.clientX,
    dy = e.clientY
  let best: Hot | undefined,
    nearest = 1
  let storefront: Hot | undefined
  for (const { h, x, y } of points) {
    const actor = world.actors.has(h.id)
    if (
      (h.id === 'bakery' || h.id === 'laundry') &&
      Math.abs(dx - x) < scale * 2.66 &&
      dy < y + scale * 1.26 &&
      dy > y - scale * 2.755
    )
      storefront = h
    const rx = Math.max(
        21,
        scale *
          (actor
            ? 0.49
            : h.id === 'cat' || h.id === 'lights'
              ? 0.41
              : h.id === 'sofa'
                ? 1.63
                : h.large
                  ? 1.13
                  : h.exit
                    ? 0.72
                    : 0.781),
      ),
      ry = Math.max(
        22,
        scale * (actor ? 1.18 : h.id === 'cat' || h.id === 'lights' ? 0.354 : h.exit ? 1.258 : h.large ? 0.795 : 0.655),
      )
    const d = ((dx - x) / rx) ** 2 + ((dy - y) / ry) ** 2
    if (d < nearest) {
      nearest = d
      best = h
    }
  }
  return best ?? storefront
}
let mouse: PointerEvent | undefined
function clearHover() {
  if (!hover) return
  hover = ''
  canvas.style.cursor = 'default'
  labels()
}
app.onpointerleave = clearHover
window.addEventListener('blur', clearHover)
app.onpointermove = (e) => {
  if (e.pointerType !== 'mouse' || active || modal) return
  mouse = e
  const marker = e.target instanceof Element && e.target.closest<HTMLButtonElement>('.mark')
  const next = marker ? marker.dataset.id! : e.target === canvas ? hit(e)?.id || '' : ''
  if (next !== hover) {
    hover = next
    labels()
  }
  canvas.style.cursor = hover ? 'pointer' : 'default'
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0 || !e.isPrimary || modal) return
  if (active) return advance()
  const h = hit(e)
  if (h) return walk(h.go, h)
  ray.setFromCamera(new T.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2), cam)
  const v = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
  if (v && v.x >= 0 && v.x <= world.width && v.z >= 0 && v.z <= world.depth) walk([v.x, v.z])
}
addEventListener('keydown', (e) => {
  if (e.repeat || s.won) return
  if (e.key === 'Escape') {
    if (modal) {
      if (modal !== 'win') close()
    } else if (active) show(null)
    else if (selected) {
      selected = undefined
      hud()
    } else open('pause')
  } else if (!modal && active && revealed && /^[1-4]$/.test(e.key)) {
    speech.querySelectorAll('button')[Number(e.key) - 1]?.click()
  } else if (!modal && active && e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault()
    advance()
  } else if (!modal && !active && !s.won) {
    if (e.key === 'b') open('bag')
    if (e.key === 't') open('tasks')
    if (e.key === 's') $('eye').click()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stop()
    quietBell()
    if (!modal && !s.won) open('pause')
  }
})
let last = 0
function tick(now: number) {
  requestAnimationFrame(tick)
  const dt = Math.min((now - last) * 0.001, 0.08)
  if (!dirty && (modal || document.hidden || dt < 1 / 60 - 0.002)) return
  last = now
  if (!modal) {
    time += dt
    const desired = Number(lightsOn())
    if (power !== desired) {
      power = reduced.matches ? desired : T.MathUtils.damp(power, desired, 12, dt)
      if (Math.abs(power - desired) < 0.001) power = desired
      illuminate(s.room, power)
    }
    const v = player.g.position
    let travel = dt * 2.18
    let walked = false
    if (!route.length && !finished) player.turn(dt)
    while (route.length && travel > 0) {
      const [x, z] = route[0],
        dx = x - v.x,
        dz = z - v.z,
        d = Math.hypot(dx, dz)
      if (d > 0.01) {
        player.face(Math.atan2(dx, dz), reduced.matches)
        // Pivot before striding on reversals. Ease into motion on gentler bends.
        const angle = player.turn(travel / 2.18)
        travel *= 1 - T.MathUtils.smoothstep(angle, 0.18, 1.1)
        if (!travel) break
        walked = true
      }
      if (d > travel) {
        v.x += (dx * travel) / d
        v.z += (dz * travel) / d
        break
      }
      travel -= d
      v.set(x, 0, z)
      route.shift()
      if (!route.length) arrived()
    }
    if (!reduced.matches && !finished) {
      player.animate(time, walked && !!route.length, active?.who === 'me' && speaking())
      // Keep the destination still once selected, including during the walk up.
      const pacing = !active && pending?.id !== 'headphones' && world.pace?.(dt, v.x, v.z)
      for (const [name, p] of world.actors) {
        if (name !== 'headphones') p.turn(dt)
        p.animate(time, name === 'headphones' && !!pacing, active?.who === name && speaking())
      }
      target.scale.setScalar(1 + 0.16 * Math.sin(time * 8))
    }
    for (const { exit, go, leaf } of world.hot) {
      if (!leaf) continue
      // Open for Jamie, not for everyone walking past, and shut once there's room to swing.
      const open = pending?.exit === exit || (leaf.rotation.y > 0.1 && Math.hypot(go[0] - v.x, go[1] - v.z) < 1.5)
      leaf.rotation.y = T.MathUtils.damp(leaf.rotation.y, open ? ajar : 0, 9, dt)
    }
    if (active && !active.choices?.length) {
      heard ||= speaking()
      quiet = speaking() ? 0 : quiet + dt
      if (quiet > (heard ? 0.6 : 1.5 + active.text.length * 0.06)) advance()
    }
    if (pet.visible) {
      const d = pet.position.distanceTo(v)
      if (d > 1.06) {
        pet.rotation.y = turnTowards(pet.rotation.y, Math.atan2(v.x - pet.position.x, v.z - pet.position.z), dt)
        pet.position.lerp(v, Math.min(1, dt * 5))
      }
    }
    if (world.peek && !reduced.matches) {
      world.peek.position.z = 1.933 + 0.075 * Math.sin(time * 1.65)
      world.peek.rotation.y = 0.38 + 0.18 * Math.sin(time * 2)
    }
    if (world.traffic.length && !reduced.matches) {
      for (const [i, vehicle] of world.traffic.entries()) {
        const a = (time + 24 - i * 8) % 24
        vehicle.visible = a < 6.5 && !s.won
        vehicle.position.set(i === 1 ? 48 - a * 9.4 : -12 + a * 9.4, -0.105, i === 1 ? 13.95 : 10.67)
        vehicle.rotation.y = i === 1 ? Math.PI : 0
      }
    }
    if (finished) {
      const elapsed = time - finished
      ride(elapsed)
      if (elapsed > 4.05) open('win')
    }
  }
  if (!modal) frameCamera(reduced.matches ? 1 : 1 - Math.exp(-dt * 10))
  renderer.render(scene, cam)
  dirty = false
}
async function init() {
  await document.fonts.load('800 24px Outfit')
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  environment(renderer, scene)
  new ResizeObserver(resize).observe(canvas)
  enter(s.room)
  if (import.meta.env.VITE_ARTWORK === '1') {
    await (await import('./card')).makeCard(renderer, scene, cam)
    return
  }
  renderer.render(scene, cam)
  $('splash').classList.add('done')
  if (s.won || (s.chain && s.tyre)) {
    s.won = true
    app.classList.add('ending')
    open('win')
  } else if (first) open('intro')
  requestAnimationFrame(tick)
}
init().catch((err) => {
  console.error(err)
  $('splash').textContent = 'Couldn’t load the neighbourhood. Check that WebGL is enabled, then reload.'
})
