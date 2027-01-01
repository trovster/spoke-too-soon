import * as T from 'three'
import {
  group,
  box,
  rod,
  cylinder,
  ball,
  sign,
  sheet,
  paint,
  ring,
  bulb,
  shadow,
  bike,
  person,
  cat,
  car,
  ink,
  cream,
  wood,
  coral,
  gold,
  mint,
  batch,
  surface,
  fixtures,
  type Pt,
} from './models.ts'
import { rooms, type Room, type State } from './story.ts'
import type { Rect, Point } from './walk'
const half = Math.PI / 2
const palette = [coral, gold, mint, '#8264a0', cream, '#378597']
function plant(p: T.Group, x: number, y: number, z: number, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cylinder(g, '#cb5031', 0, 0.234, 0, 0.294, 0.47, 0.21)
  cylinder(g, '#fa8851', 0, 0.434, 0, 0.32, 0.112)
  cylinder(g, '#472837', 0, 0.486, 0, 0.27, 0.02)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      h = 0.59 + (i % 5) * 0.1,
      l = 0.35 - (i % 5) * 0.058
    const leaf = ball(
      g,
      ['#20866a', '#65be69', '#338d57'][i % 3],
      Math.sin(a) * l,
      h,
      Math.cos(a) * l,
      0.23,
      0.635,
      0.14,
    )
    leaf.rotation.order = 'YXZ'
    leaf.rotation.y = a
    leaf.rotation.x = 1.13 - (i % 5) * 0.2
  }
  if (!y) shadow(g, 0, 0, 1.45, 1.4)
}
function books(p: T.Group, x: number, y: number, z: number, n = 5) {
  for (let i = 0; i < n; i++) {
    const h = 0.36 + ((i * 7) % 3) * 0.059
    box(p, palette[i % 6], x + 0.142 * i, y + h / 2, z, 0.137, h, 0.315)
    box(p, cream, x + 0.142 * i, y + 0.085, z + 0.16, 0.106, 0.025, 0.01)
  }
}
function frame(p: T.Group, x: number, y: number, w: number, h: number, night = false) {
  box(p, cream, x, y, 0.054, w + 0.082, h + 0.082, 0.055)
  sheet(
    p,
    paint(400, 540, (c) => {
      c.fillStyle = night ? '#252451' : '#ff8152'
      c.fillRect(0, 0, 400, 540)
      c.fillStyle = night ? '#ffb652' : '#ffe485'
      c.beginPath()
      c.arc(244, 196, 113, 0, 7)
      c.fill()
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ['#da4350', '#663962', '#233052'][i]
        c.beginPath()
        c.moveTo(0, 540)
        for (let j = 0; j <= 5; j++) c.lineTo(80 * j, 242 + 65 * i + Math.sin(j * 3.7 + i * 4) * 68)
        c.lineTo(400, 540)
        c.fill()
      }
      c.fillStyle = cream
      c.font = '900 62px Outfit'
      c.textAlign = 'center'
      c.fillText(night ? 'NIGHT RIDE' : 'SUNSET', 200, 485, 366)
      c.fillRect(110, 508, 180, 4)
    }),
    x,
    y,
    0.085,
    w,
    h,
  )
}
// Looking in from the street, with the lamp, sofa and kitchen door where they are inside.
function livingRoom(lit: boolean) {
  return paint(700, 490, (c) => {
    const shape = (color: string, ...pts: number[]) => {
      c.fillStyle = color
      c.beginPath()
      for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
      c.fill()
    }
    const round = (color: string, x: number, y: number, w: number, h: number, r: number) => {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fill()
    }
    shape('#e9b48b', 0, 0, 700, 0, 560, 74, 150, 74)
    shape('#d08b70', 0, 0, 150, 74, 150, 420, 0, 490)
    shape('#c27b63', 700, 0, 560, 74, 560, 420, 700, 490)
    shape('#e7a37d', 150, 74, 560, 74, 560, 420, 150, 420)
    shape('#f8d4a4', 590, 130, 682, 92, 682, 490, 590, 430) // kitchen door
    shape('#369f91', 602, 142, 671, 114, 671, 490, 602, 436)
    shape('#2b8379', 612, 166, 661, 148, 661, 280, 612, 282)
    round('#fff0cf', 196, 112, 104, 132, 4)
    round('#ff8152', 205, 121, 86, 114, 2)
    c.save()
    c.clip()
    round('#ffe485', 226, 138, 46, 46, 23)
    shape('#da4350', 200, 200, 232, 172, 262, 204, 300, 176, 300, 240, 200, 240)
    shape('#233052', 200, 222, 240, 200, 300, 226, 300, 240, 200, 240)
    c.restore()
    round('#b56342', 352, 214, 170, 13, 3)
    for (let i = 0; i < 7; i++) round(palette[i % 6], 364 + i * 15, 160 + ((i * 7) % 3) * 8, 13, 54 - ((i * 7) % 3) * 8, 2)
    round('#d9633f', 480, 184, 30, 30, 4)
    for (const [dx, dy] of [[-24, -34], [-9, -52], [9, -50], [23, -32]]) {
      c.strokeStyle = '#4fae5f'
      c.lineWidth = 11
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(495, 184)
      c.lineTo(495 + dx, 184 + dy)
      c.stroke()
    }
    // Kit, by the sofa
    round('#7b4f9e', 398, 292, 104, 190, 34)
    round('#f2dfc2', 398, 356, 104, 9, 0)
    round('#d99a77', 437, 266, 26, 36, 8)
    round('#4a2b2b', 413, 192, 74, 80, 30)
    round('#4a2b2b', 432, 164, 36, 36, 18)
    round('#e0a47f', 421, 216, 58, 64, 24)
    shape('#4a2b2b', 417, 226, 424, 204, 476, 204, 483, 226, 450, 218)
    c.strokeStyle = '#25233b'
    c.lineWidth = 4
    c.strokeRect(427, 234, 19, 15)
    c.strokeRect(454, 234, 19, 15)
    // The back of the sofa, and the lamp beside it
    round('#1d8a78', 128, 372, 500, 150, 26)
    round('#27a08b', 128, 372, 500, 26, 13)
    for (const x of [295, 461]) round('#177263', x, 398, 4, 92, 0)
    round('#654236', 57, 190, 9, 300, 0)
    shape(lit ? '#ffe9a8' : '#c9a673', 30, 96, 94, 96, 116, 204, 8, 204)
    if (lit) {
      const glow = c.createRadialGradient(62, 170, 10, 62, 170, 430)
      glow.addColorStop(0, '#fff0b0cc')
      glow.addColorStop(0.3, '#ffc86a66')
      glow.addColorStop(1, '#ffb04000')
      c.fillStyle = glow
      c.fillRect(0, 0, 700, 490)
    } else {
      c.fillStyle = '#231f45a8'
      c.fillRect(0, 0, 700, 490)
    }
    // Curtains, then the evening sky across the glass
    for (const [x, k] of [[0, 1], [700, -1]]) {
      shape('#9c3f3c', x, 0, x + 84 * k, 0, x + 62 * k, 250, x + 40 * k, 490, x, 490)
      for (const i of [18, 40, 62]) shape('#b9504a', x + i * k, 0, x + (i + 9) * k, 0, x + (i * 0.6 + 5) * k, 490, x + i * 0.6 * k, 490)
    }
    shape('#ffe2c61c', 250, 0, 372, 0, 172, 490, 50, 490)
    shape('#ffe2c61c', 412, 0, 446, 0, 246, 490, 212, 490)
  })
}
function windowView(p: T.Group, x: number, y: number, w: number, h: number, view?: T.Material) {
  const g = group(p, x, y, 0.036)
  box(g, '#673846', 0, 0, 0, w + 0.25, h + 0.25, 0.081)
  sheet(
    g,
    view ?? paint(700, 420, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 390)
      ;['#5663bc', '#da8aac', '#ffa476', '#ffdc8d'].forEach((v, i) => sky.addColorStop(i / 3, v))
      c.fillStyle = sky
      c.fillRect(0, 0, 700, 420)
      c.fillStyle = '#fff6b3'
      c.beginPath()
      c.arc(452, 211, 71, 0, 7)
      c.fill()
      for (let i = 0; i < 19; i++) {
        c.fillStyle = '#ffdbc794'
        c.fillRect((i * 113) % 700, 45 + ((i * 67) % 185), i * 5 + 30, 3 + (i % 4))
      }
      for (let i = 0; i < 36; i++) {
        const x = (i * 41) % 700,
          h = 236 + ((i * 149) % 112) + (i > 17 ? 71 : 0)
        c.fillStyle = i > 17 ? '#433763' : '#86517b'
        c.fillRect(x, h, 52, 192)
        c.fillRect(x + 16, h - 17, 5, 19)
        c.fillStyle = '#ffd792'
        for (let j = 0; j < 10; j++)
          if ((j + i) % 3) c.fillRect(x + 9 + (j % 3) * 12, h + 11 + Math.floor(j / 3) * 21, 6, 10)
      }
    }),
    0,
    0,
    0.05,
    w,
    h,
  )
  for (const k of [-1, 1]) {
    box(g, cream, (k * w) / 2, 0, 0.09, 0.102, h + 0.15, 0.156)
    box(g, cream, 0, (k * h) / 2, 0.09, w + 0.22, 0.117, 0.154)
  }
  box(g, cream, 0, 0, 0.08, 0.079, h, 0.11)
  box(g, cream, 0, h * 0.21, 0.08, w, 0.062, 0.09)
  box(g, '#ebaf70', 0, -h / 2 - 0.069, 0.172, w + 0.38, 0.105, 0.37)
}
function stringLights(p: T.Group, start: number, end: number, height: number, n: number) {
  const pt = (i: number): Pt => [
    start + (i * (end - start)) / n,
    height - 0.32 * Math.sin((pi * i) / n),
    0.242,
  ]
  const pi = Math.PI
  for (let i = 1; i <= n; i++) {
    rod(p, ink, 0.014, pt(i - 1), pt(i))
    const [x, y, z] = pt(i)
    box(p, ink, x, y - 0.035, z, 0.04, 0.093, 0.046)
    bulb(p, x, y - 0.118, z, 0.099)
  }
}
function rug(p: T.Group, x: number, z: number, w: number, d: number) {
  sheet(
    p,
    paint(512, 512, (c) => {
      c.fillStyle = '#863b45'
      c.fillRect(0, 0, 512, 512)
      c.fillStyle = '#bc6043'
      c.fillRect(7, 7, 498, 498)
      c.strokeStyle = '#ffc589'
      c.lineWidth = 5
      c.strokeRect(24, 24, 464, 464)
      c.lineWidth = 2
      c.strokeRect(35, 35, 442, 442)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          c.save()
          c.translate(116 + j * 140, 116 + i * 140)
          c.rotate(Math.PI / 4)
          c.strokeRect(-46, -46, 92, 92)
          c.fillStyle = '#f4ce8b'
          c.fillRect(-18, -18, 36, 36)
          c.restore()
        }
    }),
    x,
    0.011,
    z,
    w,
    d,
    true,
  )
}
function door(p: T.Group, x: number, color: string, open = false, side = 1, adjacent = '#eea97b') {
  const g = group(p, x)
  const trim = '#f8d4a4'
  const jambHeight = 2.768 - 0.173 / 2
  for (const k of [-1, 1]) box(g, trim, k * 0.79, jambHeight / 2, 0, 0.153, jambHeight, 0.42)
  box(g, trim, 0, 2.768, 0, 1.76, 0.173, 0.42)
  if (open) {
    // Recessed corridor visible through the cutout, with its own floor and skirting.
    box(g, adjacent, 0, 1.4, -1.63, 1.76, 2.8, 0.12)
    // End behind the wall. A flush ceiling face fights the plaster above the frame.
    box(g, '#293447', 0, 2.879, -0.975, 1.84, 0.144, 1.43)
    for (const k of [-1, 1]) {
      box(g, adjacent, k * 0.83, 1.412, -0.842, 0.13, 2.824, 1.622)
      box(g, '#293447', k * 0.911, 1.412, -0.842, 0.036, 2.824, 1.622)
      box(g, trim, k * 0.745, 0.113, -0.78, 0.062, 0.226, 1.56)
    }
    box(g, trim, 0, 0.113, -1.53, 1.61, 0.226, 0.062)
    for (let i = 0; i < 4; i++) box(g, '#bd8354', 0, -0.056, -0.206 - 0.41 * i, 1.721, 0.112, 0.405)
    box(g, wood, 0, 0.027, 0, 1.53, 0.055, 0.24)
  } else {
    box(g, '#3b2731', 0, 1.35, 0.135, 1.466, 2.7, 0.101)
    box(g, '#83452d', 0, 0.021, 0.5, 1.803, 0.042, 0.859)
    for (let i = -5; i <= 5; i++) box(g, '#d89058', i * 0.144, 0.046, 0.52, 0.044, 0.008, 0.585)
  }
  const leaf = group(g, side * 0.719, 0, 0.251, open ? side * 1.78 : 0)
  const u = -side * 0.71
  box(leaf, color, u, 1.346, 0, 1.424, 2.64, 0.095)
  for (const k of [-1, 1]) {
    for (const y of [0.709, 1.933]) {
      box(leaf, '#713f31', u, y, k * 0.053, 1.154, 1.045, 0.031)
      box(leaf, color, u, y, k * 0.075, 1.076, 0.971, 0.034)
    }
    box(leaf, ink, -side * 1.243, 1.18, k * 0.059, 0.097, 0.226, 0.057)
    ball(leaf, surface(gold, 'brass'), -side * 1.243, 1.18, k * 0.141, 0.129)
  }
  if (open) return
  batch(leaf) // on its own, so it stays free to swing
  return leaf
}
export type Hot = {
  id: string
  label: string
  at: Pt
  go: Point
  large?: boolean
  exit?: Room
  through?: Point // on the far side of the doorway
  leaf?: T.Group // a door that opens as Jamie gets there
}
export function build(s: State) {
  const root = new T.Group(),
    props = group(root),
    left = group(props, 0, 0, 0, half),
    room = s.room
  const hot: Hot[] = [],
    blocks: Rect[] = [],
    actors = new Map<string, ReturnType<typeof person>>()
  const street = room === 'street',
    width = street ? 36 : 8,
    depth = street ? 8.94 : 8
  const spot = (id: string, label: string, at: Pt, go: Point, large = false) =>
    hot.push({ id, label, at, go, large })
  const block = (x: number, z: number, w: number, d: number) =>
    blocks.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2])
  function exit(to: Room, x: number, l = false, color = '#a44638') {
    const open = !street && to !== 'street'
    const front = street ? 4 : 0
    const deep = open ? 0.12 : 0.24 // until the dark behind a front door hides the backpack
    const leaf = door(
      l ? left : street ? group(props, 0, 0, front) : props,
      l ? -x : x,
      color,
      open,
      1,
      to === 'bed' ? '#95acb2' : to === 'kitchen' ? '#99bdb4' : '#eaa47c',
    )
    if (l) block(0.94, x - 0.86, 1.51, 0.278)
    else block(x + 0.86, front + (street ? 0.84 : 0.94), 0.278, 1.51) // leave room to talk to passers-by
    hot.push({
      id: to,
      label: rooms[to],
      exit: to,
      at: l ? [0.331, 1.65, x] : [x, 1.65, front + 0.331],
      go: l ? [0.66, x] : [x, front + 0.825],
      through: l ? [-deep, x] : [x, front - deep],
      leaf,
    })
  }
  let rocker: T.Mesh | undefined
  function lightSwitch(x: number, y: number, go: Point) {
    box(props, '#c9a478', x, y, 0.016, 0.236, 0.327, 0.033)
    box(props, cream, x, y, 0.03, 0.2, 0.291, 0.033)
    rocker = box(root, '#fffaf0', x, y, 0.05, 0.11, 0.183, 0.045) // not in props, so it stays free to tilt
    spot('lights', 'Light switch', [x, y, 0.06], go)
  }
  function actor(id: string, label: string, x: number, z: number, to: Point) {
    actors.set(id, person(root, id, x, z))
    block(x, z, 0.57, 0.57)
    spot(id, label, [x, 1.46, z], to, true)
  }
  const floor = '#b98258',
    board = '#473452'
  if (!street) {
    box(props, board, 3.91, -0.286, 3.91, 8.27, 0.45, 8.27, 0.082)
    box(props, '#94533c', 4, -0.064, 4, 8.06, 0.12, 8.06)
    if (room === 'kitchen' || room === 'mart') {
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 10; j++)
          box(
            props,
            (i + j) % 2 ? '#9ab1a7' : '#ffe8c4',
            0.4 + i * 0.8,
            -0.024,
            0.4 + j * 0.8,
            0.79,
            0.048,
            0.79,
          )
    } else
      for (let j = 0; j < 16; j++) {
        let a = 0
        while (a < 8) {
          const w = Math.min(8 - a, a === 0 ? 1 + ((j * 1.4) % 2) : 2.82)
          box(
            props,
            surface([floor, '#b47a54', '#b37e55', '#c18e61', '#b77b52'][(j * 3 + Math.round(a)) % 5], 'wood'),
            a + w / 2,
            -0.028,
            0.25 + j * 0.5,
            w - 0.013,
            0.056,
            0.489,
          )
          a += w
        }
      }
    const colors = {
      bed: ['#9ab9b5', '#799c9c'],
      lounge: ['#e7a37d', '#d08b70'],
      kitchen: ['#bcd0b6', '#87b3a1'],
      shop: ['#8796a1', '#627583'],
      mart: ['#f0c892', '#d49464'],
    }[room]
    for (const [i, p] of [props, left].entries()) {
      const u = i ? -3.92 : 3.92
      const holes = i
        ? room === 'lounge'
          ? [-6.92, -1.316]
          : []
        : room === 'bed'
          ? [6.84]
          : room === 'kitchen'
            ? [6.778]
            : []
      let start = u - 4.1
      for (const end of [...holes.map((x) => x - 0.78), u + 4.1]) {
        box(p, colors[i], (start + end) / 2, 1.96, -0.108, end - start, 3.92, 0.216)
        box(p, '#efcfac', (start + end) / 2, 0.101, 0.042, end - start, 0.202, 0.09)
        if (end < u + 4.1) box(p, colors[i], end + 0.78, 3.305, -0.108, 1.56, 1.23, 0.216)
        start = end + 1.56
      }
      box(p, '#27334f', u, 3.926, -0.116, 8.255, 0.104, 0.286, 0.026)

      box(p, board, i ? -8 : 8, 1.96, -0.105, 0.112, 3.92, 0.254)
      sheet(
        p,
        paint(32, 128, (c) => {
          const g = c.createLinearGradient(0, 0, 0, 128)
          g.addColorStop(0, '#1e173000')
          g.addColorStop(1, '#2b133868')
          c.fillStyle = g
          c.fillRect(0, 0, 32, 128)
        }),
        u,
        0.8,
        0.007,
        8,
        1.6,
      )
    }
  }
  let ride: T.Group | undefined
  let pace: ((dt: number, playerX: number, playerZ: number) => boolean) | undefined
  switch (room) {
    case 'bed': {
      exit('lounge', 6.84, false, '#d66238')
      lightSwitch(5.7, 1.42, [5.7, 0.83])
      windowView(left, -3.18, 2.275, 3.19, 1.943)
      stringLights(props, 0.15, 7.86, 3.886, 15)
      stringLights(left, -7.92, -0.1, 3.88, 16)
      frame(props, 4.64, 2.36, 1.42, 1.908)
      frame(left, -6.66, 2.35, 1.36, 1.81, true)
      spot('poster', 'Ride poster', [0.102, 2.35, 6.66], [1.62, 4.902])
      spot('sunset', 'Sunset print', [4.65, 2.4, 0.102], [4.66, 1.04])
      spot('window', 'Window', [0.144, 2.46, 3.18], [1.85, 2.49], true)
      spot('vinyl', 'Vinyl record', [2.568, 2.103, 0.29], [2.611, 1.183])
      spot('plant', 'Alan the plant', [7.222, 0.889, 6.744], [6.864, 5.536])
      spot('chair', 'Desk chair', [1.978, 0.715, 3.587], [2.954, 3.528])
      spot('skate', 'Skateboard', [5.341, 0.166, 7.134], [5.348, 6.302])
      // Floating shelves, a record and a trailing plant.
      for (let i = 0; i < 2; i++) {
        box(props, wood, 1.96, 1.65 + i * 1.055, 0.28, 2.635, 0.116, 0.53, 0.03)
        books(props, 1 + i * 1.22, 1.713 + i * 1.055, 0.305, 6)
      }
      plant(props, 1.354, 2.772, 0.277, 0.66)
      for (let i = 0; i < 7; i++)
        ball(props, '#5baf54', 1.26 + Math.sin(i) * 0.104, 2.85 - i * 0.116, 0.598, 0.151, 0.178, 0.098)
      cylinder(props, ink, 2.568, 2.103, 0.236, 0.384, 0.086).rotation.x = half
      cylinder(props, coral, 2.568, 2.103, 0.29, 0.116, 0.04).rotation.x = half
      plant(props, 0.76, 0, 0.663, 1.43)
      block(0.72, 0.75, 1.47, 1.46)
      // Desk and chunky computer.
      const desk = group(left, -3.192, 0, 0.65)
      block(0.669, 3.192, 1.29, 3.185)
      shadow(desk, 0, 0, 4.45, 2.1)
      box(desk, surface('#ed9b50', 'wood'), 0, 1.003, 0, 3.196, 0.156, 1.197, 0.038)
      for (const k of [-1, 1]) box(desk, wood, k * 1.357, 0.478, 0, 0.179, 0.956, 1.037)
      for (let i = 0; i < 3; i++) {
        box(desk, '#c5754f', -0.99, 0.226 + i * 0.282, 0.03, 0.67, 0.263, 1)
        box(desk, ink, -0.99, 0.236 + i * 0.282, 0.542, 0.295, 0.042, 0.049)
      }
      box(desk, ink, -0.187, 1.412, -0.19, 0.101, 0.615, 0.087)
      box(desk, ink, -0.187, 1.114, -0.16, 0.58, 0.062, 0.3)
      box(desk, ink, -0.187, 1.703, -0.224, 1.225, 0.777, 0.119, 0.056)
      sign(desk, '▶  PLAY', -0.187, 1.717, -0.161, 1.105, 0.61, '#353468', '#72fce4')
      box(desk, '#373152', -0.18, 1.118, 0.266, 0.976, 0.066, 0.323, 0.025)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 10; j++)
          box(desk, i === 2 ? mint : cream, j * 0.092 - 0.589, 1.155, 0.178 + 0.084 * i, 0.068, 0.009, 0.063)
      books(desk, -1.432, 1.083, -0.124, 3)
      cylinder(desk, surface(gold, 'brass'), 1.063, 1.116, -0.228, 0.219, 0.072)
      rod(desk, ink, 0.034, [1.063, 1.125, -0.228], [1.143, 1.861, -0.228])
      rod(desk, ink, 0.034, [1.143, 1.86, -0.228], [0.785, 2.023, -0.12])
      cylinder(desk, surface(gold, 'brass'), 0.785, 1.909, -0.116, 0.105, 0.234, 0.227)
      bulb(desk, 0.785, 1.782, -0.116, 0.163)
      if (!s.chain && !s.bag.some((v) => ['fishing', 'link', 'string'].includes(v))) {
        cylinder(desk, cream, 1.1, 1.246, 0.286, 0.146, 0.313)
        for (let j = 0; j < 5; j++) cylinder(desk, '#ea9159', 1.1, 1.15 + j * 0.047, 0.286, 0.157, 0.026)
      }
      spot('desk', 'Search desk', [1.026, 1.405, 3.169], [1.82, 2.31], true)
      const chair = group(props, 1.978, 0, 3.587, -1.3)
      block(2, 3.58, 0.821, 0.873)
      shadow(chair, 0, 0, 1.88, 1.85)
      cylinder(chair, ink, 0, 0.343, 0, 0.078, 0.61)
      for (let i = 0; i < 5; i++)
        box(group(chair, 0, 0, 0, i * 1.256), ink, 0.212, 0.082, 0, 0.48, 0.099, 0.086)
      box(chair, '#28919b', 0, 0.6, 0, 0.858, 0.206, 0.82, 0.093)
      box(chair, '#33b7b0', 0, 1.027, -0.38, 0.801, 0.835, 0.159, 0.073)
      // Bed, folded blanket and striped pillow.
      block(1.873, 6.393, 3.71, 2.211)
      shadow(props, 1.946, 6.391, 5.45, 3.31)
      box(props, wood, 1.851, 0.322, 6.405, 3.663, 0.51, 2.244, 0.077)
      box(props, '#9e5139', 0.159, 0.738, 6.405, 0.201, 1.388, 2.32, 0.085)
      box(props, cream, 1.917, 0.749, 6.405, 3.535, 0.465, 2.189, 0.154)
      box(props, '#1b788c', 2.423, 0.898, 6.41, 2.646, 0.464, 2.285, 0.135)
      for (const [x, w] of [
        [1.321, 0.38],
        [2.96, 0.099],
        [3.213, 0.099],
      ])
        box(props, mint, x, 0.927, 6.41, w, 0.458, 2.294, 0.056)
      box(props, cream, 0.693, 1.103, 6.415, 0.906, 0.289, 1.698, 0.14).rotation.z = -0.16
      box(props, gold, 0.986, 1.277, 5.907, 0.416, 0.684, 0.779, 0.136).rotation.z = 0.33
      spot('bed', 'Unmade bed', [2.21, 1.21, 6.42], [4.21, 6.44], true)
      rug(props, 4.738, 4.471, 3.48, 3.615)
      ride = bike(root, 6.51, 0, 3.445, 0.72, gold, s.chain, s.tyre)
      block(6.54, 3.445, 1.89, 1.4)
      shadow(props, 6.52, 3.493, 3.287, 1.714)
      spot('bike', 'My bike', [6.52, 1.02, 3.456], [5.054, 4.348], true)
      plant(props, 7.222, 0, 6.744, 1.25)
      block(7.24, 6.762, 1.082, 1.314)
      const board = group(props, 5.341, 0, 7.134, 0.355)
      box(board, '#fa693b', 0, 0.14, 0, 1.488, 0.113, 0.428, 0.05)
      for (const k of [-1, 1]) {
        box(board, cream, k * 0.375, 0.202, 0, 0.092, 0.011, 0.411)
        for (const j of [-1, 1])
          cylinder(board, ink, k * 0.481, 0.091, j * 0.178, 0.091, 0.087).rotation.x = half
      }
      for (const k of [-1, 1])
        box(board, '#fa693b', k * 0.824, 0.174, 0, 0.22, 0.113, 0.407, 0.088).rotation.z = 0.34 * k
      block(5.3, 7.112, 1.715, 0.51)
      break
    }
    case 'lounge': {
      exit('bed', 6.92, true)
      exit('kitchen', 1.316, true, '#369f91')
      exit('street', 6.858, false, '#237886')
      lightSwitch(5.74, 1.13, [6.4, 0.83])
      const lamp = group(props, 5.677, 0, 0.69)
      cylinder(lamp, '#654236', 0, 0.056, 0, 0.312, 0.11)
      cylinder(lamp, '#5e4233', 0, 1.154, 0, 0.037, 2.31)
      cylinder(lamp, '#ffde91', 0, 2.324, 0, 0.282, 0.65, 0.482)
      bulb(lamp, 0, 1.997, 0, 0.21)
      block(5.677, 0.69, 0.63, 0.63)
      spot('lamp', 'Reading lamp', [5.677, 2.253, 0.69], [5.783, 1.782])
      windowView(props, 3.437, 2.57, 3.403, 1.715)
      spot('window', 'Window', [3.437, 2.57, 0.144], [3.36, 2.55], true)
      rug(props, 4.35, 4.551, 3.952, 3.684)
      const couch = group(props, 3.097, 0, 1.134)
      shadow(couch, 0, 0, 6, 3)
      block(3.07, 1.141, 4.11, 1.844)
      box(couch, '#33685e', 0, 0.579, 0, 4.051, 0.236, 1.749, 0.104)
      box(couch, '#32212b', 0, 0.267, 0.288, 3.8, 0.43, 0.11)
      for (const k of [-1, 1])
        for (const j of [-1, 1])
          box(couch, wood, 1.82 * k, 0.239, 0.698 * j, 0.152, 0.478, 0.146).rotation.z = 0.116 * k
      for (let i = -1; i <= 1; i++) {
        box(couch, '#53ba9e', i * 1.125, 0.83, 0.202, 1.119, 0.383, 1.24, 0.159)
        box(couch, '#31988e', i * 1.125, 1.135, -0.48, 1.157, 1.094, 0.571, 0.186)
      }
      for (const k of [-1, 1]) {
        box(couch, '#279081', k * 1.868, 0.88, 0, 0.43, 0.753, 1.695, 0.175)
        box(couch, k === 1 ? gold : coral, k * 1.269, 1.293, 0.02, 0.667, 0.672, 0.278, 0.128).rotation.z =
          0.24 * k
      }
      spot('sofa', 'Sofa', [3.216, 1.28, 1.395], [3.32, 2.567], true)
      if (s.cat === 'hidden') {
        const peek = cat(root, 4.32, 1.873)
        peek.name = 'peeking'
        peek.rotation.y = 0.37
        peek.scale.set(0.859, 0.533, 0.854)
        spot('cat', 'Biscuit', [4.409, 0.265, 2.147], [5.438, 2.697])
      }
      actor('kit', 'Kit', 3.106, 4.192, [4.47, 4.27])
      const table = group(props, 5.295, 0, 5.651)
      block(5.295, 5.651, 2.023, 1.067)
      shadow(table, 0, 0, 3.21, 1.91)
      box(table, '#b16e43', 0, 0.721, 0, 2.023, 0.121, 1.067, 0.034)
      for (const k of [-1, 1])
        for (const j of [-1, 1]) box(table, '#734734', 0.879 * k, 0.356, j * 0.394, 0.107, 0.713, 0.112)
      const mag = group(table, 0.326, 0.786, 0.036, 0.136)
      box(mag, cream, 0, 0.018, 0, 0.686, 0.038, 0.741)
      box(mag, '#345462', 0, 0.043, 0, 0.653, 0.023, 0.711)
      sign(mag, 'SOUND', 0, 0.059, -0.163, 0.612, 0.176, '#345462').rotation.x = -half
      cylinder(table, cream, -0.523, 0.923, 0, 0.137, 0.286, 0.12)
      cylinder(table, '#583426', -0.523, 1.065, 0, 0.118, 0.01)
      ring(table, cream, -0.675, 0.936, 0, 0.077, 0.025)
      spot('coffee', 'Coffee table', [5.295, 0.835, 5.651], [4.957, 4.694])
      const tv = group(left, -4.28, 0, 0.6)
      block(0.537, 4.28, 1.12, 3.1)
      box(tv, wood, 0, 0.467, 0, 3.236, 0.937, 0.871, 0.058)
      books(tv, -1.502, 0.944, 0.04, 3)
      box(tv, ink, 0, 1.756, 0, 2.51, 1.355, 0.163, 0.067)
      sign(tv, '❄', 0, 1.762, 0.089, 2.377, 1.214, '#2d4f83', '#9ae6f2')
      spot('tv', 'Television', [0.701, 1.68, 4.28], [1.735, 4.28])
      plant(props, 7.266, 0, 3.468, 1.32)
      block(7.266, 3.468, 1.17, 1.17)
      frame(left, -5.531, 2.784, 0.856, 1.12)
      break
    }
    case 'kitchen': {
      exit('lounge', 6.778)
      lightSwitch(1.72, 1.8, [1.9, 1.75])
      windowView(left, -3.15, 2.516, 3.01, 1.797)
      spot('window', 'Window', [0.144, 2.516, 3.15], [2.127, 3.18], true)
      block(0.727, 3.956, 1.456, 7.728)
      block(3.522, 0.669, 4.237, 1.353)
      for (const [p, start, end] of [
        [left, -7.35, -0.27],
        [props, 2, 5.28],
      ] as const) {
        for (let x = start; x < end; x += 1.112) {
          box(p, '#327d77', x, 0.63, 0.677, 1.104, 1.238, 1.303)
          box(p, '#56aca1', x, 0.627, 1.352, 1.054, 1.091, 0.083, 0.027)
          box(p, gold, x, 1.021, 1.433, 0.359, 0.056, 0.06)
          box(p, cream, x, 1.256, 0.72, 1.111, 0.149, 1.455)
        }
      }
      box(left, ink, -3.182, 1.342, 0.777, 1.646, 0.022, 0.864, 0.01)
      ring(left, surface('#abc0ca', 'chrome'), -3.13, 1.551, 0.461, 0.252, 0.052)
      box(left, surface(coral, 'enamel'), -5.322, 1.58, 0.83, 0.857, 0.48, 0.59, 0.084)
      for (const k of [-1, 1]) box(left, '#bc662b', -5.322, 1.825, 0.83 + k * 0.141, 0.568, 0.132, 0.079)
      spot('sink', 'Sink', [0.838, 1.49, 3.18], [2.127, 3.181])
      spot('cookbooks', 'Cookbooks', [1.791, 2.679, 0.347], [2.459, 1.965])
      spot('toast', 'Toaster', [0.93, 1.667, 5.32], [2.054, 5.276])
      plant(left, -6.936, 1.333, 0.742, 0.858)
      box(props, wood, 2.439, 2.383, 0.324, 2.725, 0.123, 0.59)
      // Warm work light recessed under the cookbook shelf.
      box(props, ink, 2.439, 2.297, 0.466, 1.84, 0.065, 0.12)
      for (const x of [1.78, 2.22, 2.66, 3.1]) bulb(props, x, 2.244, 0.466, 0.092)
      books(props, 1.37, 2.445, 0.337, 6)
      plant(props, 3.183, 2.445, 0.313, 0.729)
      const fridge = group(props, 4.697, 0, 0.865)
      block(4.71, 1.17, 1.934, 1.39)
      box(fridge, '#fae0b0', 0, 1.581, 0, 1.837, 3.162, 1.737, 0.143)
      for (const [y, h] of [
        [1.061, 2.021],
        [2.625, 1.031],
      ]) {
        box(fridge, surface('#fff4d9', 'enamel'), 0, y, 0.895, 1.81, h, 0.175, 0.076)
        box(fridge, ink, -0.68, y + 0.107, 1.029, 0.069, 0.56, 0.113)
      }
      box(fridge, '#fff195', 0.325, 2.482, 1.002, 0.468, 0.522, 0.027).rotation.z = 0.14
      if (!s.chain && !s.bag.some((v) => ['magnet', 'fishing', 'link'].includes(v))) {
        ring(fridge, coral, 0.306, 2.721, 1.056, 0.127, 0.058)
      }
      rug(props, 4.193, 4.836, 2.518, 3.288)
      spot('fridge', 'Fridge', [4.76, 2.065, 1.883], [4.717, 2.477], true)
      break
    }
    case 'street': {
      const asphalt = '#363944',
        stone = '#b4a797'
      box(props, asphalt, 18, -0.223, 12.31, 62, 0.212, 7.43)
      box(props, '#786f6a', 18, -0.222, 6.19, 62, 0.331, 4.8)
      for (let i = -10; i < 40; i++) {
        for (let j = 0; j < 5; j++)
          box(
            props,
            [stone, '#bba997', '#c6b8a5', '#af9e8e'][(i * 17 + j * 7 + 400) % 4],
            i * 1.24 + (j % 2) * 0.62,
            -0.075,
            4.46 + j * 0.904,
            1.216,
            0.15,
            0.878,
            0.032,
          )
        box(props, '#ead8b9', i * 1.24, -0.091, 8.563, 1.224, 0.18, 0.224)
        if (i % 2) box(props, cream, i * 1.24, -0.111, 12.324, 1.116, 0.008, 0.075)
      }
      for (const z of [8.823, 8.961]) box(props, '#f4c250', 18, -0.109, z, 60, 0.009, 0.062)
      for (let i = 0; i < 8; i++) box(props, cream, 17.142, -0.108, 9.34 + i * 0.764, 2.29, 0.012, 0.368)
      function brick(p: T.Group, w: number, h: number, clay: string[]) {
        sheet(
          p,
          paint(1024, 1024, (c) => {
            c.fillStyle = '#c5a786'
            c.fillRect(0, 0, 1024, 1024)
            const a = 1024 / Math.round(w / 0.478),
              b = 1024 / Math.round(h / 0.223)
            for (let j = 0; j < 1024 / b; j++)
              for (let i = -1; i < 1024 / a; i++) {
                c.fillStyle =
                  clay[Math.floor(Math.abs(Math.sin(17 * i + 34.3 * j)) * clay.length) % clay.length]
                c.fillRect((i + 0.5 * (j % 2)) * a, j * b, a - 2.6, b - 2.2)
              }
            const g = c.createLinearGradient(0, 0, 0, 1024)
            g.addColorStop(0, '#45243435')
            g.addColorStop(0.59, '#f59b320d')
            g.addColorStop(1, '#35202f67')
            c.fillStyle = g
            c.fillRect(0, 0, 1024, 1024)
          }),
          0,
          h / 2,
          0.008,
          w,
          h,
        )
      }
      for (const x of [7.5, 28.5]) {
        const a = group(props, x, 0, 4)
        box(a, '#6b6463', 0, -0.116, -2.01, 3, 0.221, 4.09)
        box(a, '#41353a', 0, 1.84, -4.05, 3, 3.68, 0.18)
        for (let i = -6; i <= 6; i++) box(a, '#655248', i * 0.23, 1.309, -3.882, 0.21, 2.618, 0.096)
        for (const y of [0.421, 2.162]) box(a, '#352e34', 0, y, -3.796, 3, 0.124, 0.089)
        sign(a, 'NO THROUGH ROAD', 0, 1.571, -3.728, 1.865, 0.381, '#823027')
        for (const k of [-1, 1]) {
          const side = group(a, 1.5 * k, 0, -2, -half * k)
          box(side, '#77514b', 0, 3.8, -0.09, 4, 7.6, 0.18)
          for (let i = 0; i < 3; i++) box(side, '#492e32', i * 1.4 - 1.44, 1.519, 0.024, 0.144, 3.038, 0.049)
        }
        const bin = group(a, -0.958, 0, -2.161)
        box(bin, '#284f44', 0, 0.575, 0, 0.729, 1.104, 0.828, 0.064)
        box(bin, '#202f30', 0, 1.156, 0, 0.799, 0.137, 0.885, 0.047)
        block(x - 0.958, 1.839, 0.812, 0.896)
        spot('bin', 'Recycling bin', [x - 0.958, 0.725, 1.839], [x, 2.21])
        block(x, 0, 3, 0.41)
        spot(x < 10 ? 'west' : 'east', x < 10 ? 'Laundry alley' : 'Baker’s alley', [x, 1.5, 0.33], [x, 1.024])
      }
      for (const [i, name] of [
        'SPIN CYCLE',
        '12   MAPLE ST',
        'MINI-MART',
        'BIKE SHOP',
        'DAILY BREAD',
      ].entries()) {
        const x = [3, 12, 18, 24, 33][i],
          g = group(props, x, 0, 4),
          closed = i === 0 || i === 4
        const color = ['#4b6167', '#9b4938', '#daaa6e', '#29766c', '#a34a33'][i]
        const accent = ['#394857', '#33444b', '#b73928', '#145554', '#713d32'][i]
        block(x, 2, 6, 4)
        box(g, color, 0, 3.81, -2, 6, 7.62, 4)
        if (i === 1 || i === 4) brick(g, 6, 7.619, ['#a44c37', '#9e4331', '#bc6045', '#bf6748', '#a54d36'])
        else for (let j = 0; j < 24; j++) box(g, accent, 0, 0.317 * j, 0.004, 6, 0.014, 0.018)
        box(g, cream, 0, 4.62, 0.08, 6, 0.145, 0.221)
        for (const k of [-1, 1]) {
          const a = group(g, 1.427 * k, 5.949, 0.073)
          box(a, cream, 0, 0, 0, 1.664, 2.097, 0.139)
          box(a, '#354655', 0, 0, 0.09, 1.49, 1.956, 0.06)
          for (const j of [-1, 1])
            box(a, (i + k) % 3 ? '#ffd994' : '#637685', j * 0.354, 0, 0.135, 0.642, 1.756, 0.03)
          box(a, cream, 0, 0.168, 0.148, 1.551, 0.074, 0.067)
          box(a, '#e1ba8c', 0, -0.986, 0.111, 1.924, 0.152, 0.419)
          if (i === 1 || i === 3) for (const j of [-1, 0, 1]) plant(a, j * 0.485, -0.928, 0.253, 0.483)
          box(g, cream, k * 2.902, 2.28, 0.071, 0.194, 4.56, 0.179)
        }
        if (i === 4) {
          // Cut three scallops right through the enamel so the bricks show through.
          sheet(
            g,
            paint(1080, 210, (c) => {
              c.fillStyle = '#552e28'
              c.fillRect(0, 0, 1080, 210)
              c.strokeStyle = '#f0b56c'
              c.lineWidth = 6
              c.strokeRect(12, 12, 1056, 186)
              c.fillStyle = cream
              c.font = '800 120px Outfit'
              c.textAlign = 'center'
              c.fillText(name, 484, 146, 882)
              c.globalCompositeOperation = 'destination-out'
              for (const [x, y, r] of [
                [1070, 20, 61],
                [1015, 92, 61],
                [1076, 149, 53],
              ]) {
                c.beginPath()
                c.arc(x, y, r, 0, Math.PI * 2)
                c.fill()
              }
            }),
            0,
            3.955,
            0.178,
            5.437,
            1.056,
          )
        } else {
          box(g, accent, 0, 3.967, 0.102, 5.427, 0.96, 0.188)
          sign(g, name, 0, 3.971, 0.201, 5.164, 0.804, accent)
        }
        if (closed) {
          box(g, '#343440', 0, 1.637, 0.075, 5.438, 3.274, 0.114)
          for (let j = 0; j < 22; j++) box(g, surface('#6c767b', 'chrome'), 0, j * 0.14 + 0.092, 0.157, 5.32, 0.128, 0.106)
          sign(g, 'CLOSED', 0, 1.577, 0.237, 1.899, 0.584, '#672825')
          spot(
            i === 0 ? 'laundry' : 'bakery',
            i === 0 ? 'Launderette · Closed' : 'Bakery · Closed',
            [x, 1.557, 4.215],
            [x, 5.182],
            true,
          )
          continue
        }
        if (i === 1) {
          windowView(g, 0.924, 1.667, 2.662, 1.861, livingRoom(!s.lightsOff?.lounge))
          spot('flat', 'Living room window', [x + 0.924, 1.667, 4.144], [x + 0.924, 5.4], true)
          block(x + 0.924, 4.2, 3.04, 0.4)
        } else {
          // Keep the entire player (including backpack and stride) in front
          // of the sill, pedals and handlebars, even when cutting the corner.
          block(x + 0.931, 4.54, 3.76, 1.08)
          box(g, cream, 0.931, 1.561, 0.079, 3.376, 2.35, 0.153)
          box(g, '#303d4c', 0.931, 1.561, 0.168, 3.188, 2.191, 0.075)
          box(g, '#99704b', 0.926, 0.624, 0.327, 3.292, 0.134, 0.553)
          if (i === 3) bike(g, 0.939, 0.697, 0.389, 0, coral)
          else
            for (let j = 0; j < 3; j++) {
              box(g, wood, 0.939, 0.831 + j * 0.584, 0.297, 3.155, 0.073, 0.293)
              for (let n = 0; n < 10; n++) {
                cylinder(
                  g,
                  palette[(j + Math.floor(n / 2)) % 6],
                  n * 0.303 - 0.442,
                  1.065 + j * 0.584,
                  0.308,
                  0.116,
                  0.396,
                )
                cylinder(g, cream, n * 0.303 - 0.442, 1.063 + j * 0.584, 0.308, 0.12, 0.127)
              }
            }
        }
        if (i !== 1)
          for (let j = 0; j < 14; j++) {
            const col = j % 2 ? cream : i === 2 ? coral : '#379789',
              u = -2.554 + j * 0.393
            box(g, col, u, 3.103, 0.502, 0.395, 0.095, 1.187).rotation.x = 0.285
            box(g, col, u, 2.816, 1.05, 0.395, 0.256, 0.099, 0.037)
          }
        exit(
          (['lounge', 'mart', 'shop'] as const)[i - 1],
          x - 1.797,
          false,
          [wood, '#b54935', '#226371'][i - 1],
        )
        plant(g, 2.381, 0, 0.768, 0.954)
        block(x + 2.381, 4.768, 0.706, 0.715)
      }
      for (const x of [-5, 41]) {
        box(props, '#725044', x, 4.18, 1, 10, 8.36, 6)
        for (let i = -4; i < 5; i++) box(props, '#423636', x + i, 2.166, 4.052, 0.885, 3.974, 0.15)
      }
      hot.find((h) => h.exit === 'lounge')!.label = 'Apartment'
      box(props, ink, 13.345, 0.011, 8.031, 1.488, 0.032, 0.797)
      for (let i = 0; i < 10; i++)
        box(props, '#726973', 12.701 + i * 0.144, 0.042, 8.031, 0.064, 0.034, 0.768)
      if (!s.chain && !s.bag.includes('link')) bulb(props, 13.34, 0.083, 8.016, 0.124)
      spot('drain', 'Drain', [13.345, 0.066, 8.031], [13.345, 7.194])
      actor('sol', 'Sol', 15.327, 5.53, [14.321, 6.09])
      const lamps = [4.77, 11.183, 19.593, 26.02, 34.643]
      const listener = person(root, 'headphones', 21.167, 6.91)
      actors.set('headphones', listener)
      const pos = listener.g.position
      const area: Rect = [0, pos.z - 0.34, 0, pos.z + 0.34]
      blocks.push(area)
      const marker: Hot = {
        id: 'headphones',
        label: 'Girl with headphones',
        large: true,
        at: [pos.x, 1.46, pos.z],
        go: [pos.x, pos.z - 1],
      }
      hot.push(marker)
      let direction = 1
      pace = (dt, playerX, playerZ) => {
        // Turn at the lamps, or give Jamie room to stand on the pavement.
        if (pos.x >= lamps[3]) direction = -1
        if (pos.x <= lamps[2]) direction = 1
        const ahead = (playerX - pos.x) * direction
        if (Math.abs(playerZ - pos.z) < 0.78 && ahead > 0 && ahead < 0.95) {
          if (pos.x === lamps[2] || pos.x === lamps[3]) return false
          direction *= -1
        }
        listener.face(direction * half)
        const walking = listener.turn(dt) < 0.32
        if (walking) pos.x = T.MathUtils.clamp(pos.x + direction * dt * 1.55, lamps[2], lamps[3])
        marker.at[0] = marker.go[0] = pos.x
        area[0] = pos.x - 0.38
        area[2] = pos.x + 0.38
        return walking
      }
      pace(0, 0, 0)
      actor('mae', 'Mae', 31.29, 5.751, [30.222, 6.189])
      for (const x of lamps) {
        const p = group(props, x, 0, 8.106)
        cylinder(p, ink, 0, 1.746, 0, 0.047, 3.492, 0.083)
        cylinder(p, ink, 0, 0.264, 0, 0.117, 0.525, 0.174)
        cylinder(p, ink, 0, 3.328, 0, 0.233, 0.1, 0.057)
        bulb(p, 0, 3.547, 0, 0.441)
        cylinder(p, ink, 0, 3.872, 0, 0.053, 0.235, 0.379)
        block(x, 8.106, 0.341, 0.357)
      }
      for (const x of [5.7, 24.8]) {
        const hydrant = group(props, x, 0, 8.1)
        cylinder(hydrant, coral, 0, 0.42, 0, 0.132, 0.838, 0.173)
        ball(hydrant, coral, 0, 0.814, 0, 0.289)
        cylinder(hydrant, gold, 0, 0.583, 0, 0.084, 0.471).rotation.z = half
        block(x, 8.1, 0.366, 0.366)
        spot('hydrant', 'Hydrant', [x, 0.542, 8.1], [x, 7.264])
      }
      for (let i = 0; i < 45; i++) {
        const x = (i * 4.435) % 36
        box(
          props,
          ['#bc5726', '#b17b39', '#986135'][i % 3],
          x,
          0.011,
          8.27 - 0.477 * Math.cos(i * 23),
          0.104,
          0.016,
          0.157,
        ).rotation.y = i
      }
      break
    }
    case 'mart':
    case 'shop': {
      const mart = room === 'mart'
      exit('street', 6.811, true)
      const dark = mart ? '#ad4336' : '#24364c'
      sign(props, mart ? 'NELL’S  MINI-MART' : 'GORD’S  CYCLES', 4.332, 3.311, 0.054, 5.971, 0.817, dark)
      for (const x of [2.56, 6.25]) {
        cylinder(props, ink, x, 3.707, 2.568, 0.019, 0.858)
        cylinder(props, surface(gold, 'brass'), x, 3.193, 2.568, 0.178, 0.311, 0.427)
        bulb(props, x, 3.037, 2.568, 0.16)
      }
      block(0.701, 2.705, 1.492, 5.216)
      block(4.483, 0.492, 6.96, 1.017)
      if (mart) {
        for (const [p, x, n] of [
          [left, -5, 9],
          [props, 1.671, 12],
        ] as const) {
          box(p, dark, x + n * 0.25, 1.397, 0.324, n * 0.5 + 0.4, 2.768, 0.443)
          for (let j = 0; j < 4; j++) {
            const y = 0.378 + j * 0.636
            box(p, cream, x + n * 0.25, y, 0.751, n * 0.5 + 0.35, 0.086, 0.593)
            for (let i = 0; i < n; i++) {
              const c = palette[(Math.floor(i / 2) + j * 3) % 6]
              if (j === 1) ball(p, c, x + i * 0.5, y + 0.232, 0.829, 0.381)
              else {
                box(p, c, x + i * 0.5, y + 0.258, 0.791, 0.407, 0.439, 0.384, 0.018)
                box(p, cream, x + i * 0.5, y + 0.27, 0.991, 0.297, 0.124, 0.014)
              }
            }
          }
        }
        spot('cans', 'Shelves', [2.581, 2.454, 0.906], [2.543, 1.965])
        spot('fruit', 'Apples', [1.016, 1.252, 3.643], [1.957, 3.61])
        if (s.cat === 'home') cat(root, 6.524, 1.824)
      } else {
        bike(left, -3.683, 1.071, 0.48, 0, coral)
        bike(left, -1.73, 0.021, 0.811, 0, mint)
        bike(props, 3.152, 0.959, 0.448, 0, gold)
        for (let i = 0; i < 5; i++) {
          const x = 5.122 + i * 0.499
          rod(props, ink, 0.057, [x, 1.352, 0.177], [x, 2.323, 0.177])
          ring(props, cream, x, 2.427, 0.181, 0.113, 0.036)
          box(props, i % 2 ? coral : gold, x, 1.561, 0.18, 0.168, 0.486, 0.157, 0.043)
        }
        spot('racer', 'Racing bike', [0.51, 1.871, 3.683], [1.997, 3.684], true)
        spot('tools', 'Spanners', [6.027, 1.912, 0.242], [6.528, 1.61])
      }
      const counter = group(props, 4.272, 0, 3.331)
      counter.scale.y = 0.72
      block(4.272, 3.331, 4.344, 1.19)
      shadow(counter, 0, 0, 6, 2.611)
      box(counter, dark, 0, 0.647, 0, 4.242, 1.294, 1.096, 0.056)
      box(counter, '#fea84a', 0, 1.347, 0, 4.425, 0.15, 1.32, 0.048)
      sign(counter, mart ? 'OPEN  24 HRS' : 'REPAIRS', 0, 0.721, 0.558, 2.127, 0.584, dark)
      box(counter, ink, -1.285, 1.553, 0, 0.815, 0.28, 0.702, 0.036)
      box(counter, ink, -1.285, 1.882, -0.043, 0.804, 0.513, 0.17, 0.038)
      sign(counter, '£ 0.00', -1.285, 1.865, 0.051, 0.722, 0.304, '#183549', '#7affaa')
      if (mart) spot('till', 'Till', [2.99, 1.345, 3.39], [2.993, 4.481])
      actor(mart ? 'nell' : 'gord', mart ? 'Nell' : 'Gord', 4.922, 2.327, [4.91, 4.438])
      plant(props, 7.099, 0, 6.849, 1.63)
      block(7.098, 6.834, 1, 1)
      rug(props, 4.256, 5.483, 3.232, 1.975)
      break
    }
  }
  batch(props)
  if (ride) batch(ride)
  const lamps = fixtures(props)
  const traffic = street ? [car(root, '#efaa17', true), car(root, '#36748b'), car(root, '#a94432')] : []
  for (const vehicle of traffic) vehicle.visible = false
  return {
    root,
    setFixtures(on: boolean) {
      lamps(on)
      if (rocker) rocker.rotation.x = on ? 0.23 : -0.23
    },
    hot,
    actors,
    blocks,
    width,
    depth,
    ride,
    traffic,
    pace,
    peek: root.getObjectByName('peeking'),
  }
}
