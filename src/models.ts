import * as T from 'three'
import { turnAngle, turnTowards } from './motion.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
type Parent = T.Object3D
const finishes = {
  matte: { roughness: 0.86, metalness: 0 },
  chrome: { roughness: 0.25, metalness: 0.88 },
  enamel: { roughness: 0.32, metalness: 0.22 },
  wood: { roughness: 0.57, metalness: 0 },
  brass: { roughness: 0.31, metalness: 0.72 },
}
type Finish = keyof typeof finishes
const materials = new Map<string, T.MeshStandardMaterial>()
export function surface(color: string, finish: Finish) {
  const key = finish + color
  if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({ color, ...finishes[finish] }))
  return materials.get(key)!
}
type Paint = string | T.MeshStandardMaterial
const shapes = new Map<string, T.BufferGeometry>()
const pi = Math.PI
export const ink = '#25233b',
  cream = '#fff0cf',
  wood = '#b56342',
  gold = '#ffb52c',
  coral = '#f15037',
  mint = '#35c9bc'
export function group(p: Parent, x = 0, y = 0, z = 0, angle = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = angle
  p.add(g)
  return g
}
function shape(key: string, make: () => T.BufferGeometry) {
  if (!shapes.has(key)) shapes.set(key, make())
  return shapes.get(key)!
}
function add(p: Parent, geo: T.BufferGeometry, c: string | T.Material, x: number, y: number, z: number) {
  const m = new T.Mesh(geo, typeof c === 'string' ? surface(c, 'matte') : c)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  p.add(m)
  return m
}
export function box(
  p: Parent,
  c: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  const m = add(
    p,
    r
      ? shape([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r * 0.48))
      : shape('cube', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  )
  if (!r) m.scale.set(w, h, d)
  return m
}
export function ball(
  p: Parent,
  c: string | T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
) {
  const m = add(
    p,
    shape('ball', () => new T.IcosahedronGeometry(0.5, 1)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function cylinder(p: Parent, c: Paint, x: number, y: number, z: number, r: number, h: number, b = r) {
  return add(
    p,
    shape('c' + [r, h, b], () => new T.CylinderGeometry(r, b, h, 12)),
    c,
    x,
    y,
    z,
  )
}
export function ring(p: Parent, c: Paint, x: number, y: number, z: number, r: number, t: number) {
  return add(
    p,
    shape('r' + [r, t], () => new T.TorusGeometry(r, t, 8, 40)),
    c,
    x,
    y,
    z,
  )
}
export type Pt = [number, number, number]
export function rod(p: Parent, c: Paint, r: number, a: Pt, b: Pt) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    mid = A.clone().lerp(B, 0.5),
    dir = B.sub(A)
  const m = add(
    p,
    shape('rod', () => new T.CylinderGeometry(1, 1, 1, 10)),
    c,
    mid.x,
    mid.y,
    mid.z,
  )
  m.scale.set(r, dir.length(), r)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
  return m
}
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  draw(a.getContext('2d')!)
  const map = new T.CanvasTexture(a)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })
}
export function sheet(
  p: Parent,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  floor = false,
) {
  const m = add(
    p,
    shape('plane', () => new T.PlaneGeometry()),
    mat,
    x,
    y,
    z,
  )
  m.scale.set(w, h, 1)
  if (floor) m.rotation.x = -pi / 2
  m.castShadow = false
  return m
}
const shade = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#260c2bbe')
  g.addColorStop(0.54, '#30153667')
  g.addColorStop(1, '#250f3000')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
shade.userData.shared = true
export function shadow(p: Parent, x: number, z: number, w: number, d: number, y = 0.018) {
  return sheet(p, shade, x, y, z, w, d, true)
}
const light = new T.MeshBasicMaterial({ color: '#fff7b5', toneMapped: false })
const unlit = surface('#b8aaa0', 'matte')
export function fixtures(root: T.Group) {
  const lamps: T.Mesh[] = []
  const halos: T.Sprite[] = []
  root.traverse((obj) => {
    if (obj.name === 'bulb' && obj instanceof T.Mesh) lamps.push(obj)
    if (obj.name === 'halo' && obj instanceof T.Sprite) halos.push(obj)
  })
  return (on: boolean) => {
    for (const lamp of lamps) lamp.material = on ? light : unlit
    for (const halo of halos) halo.visible = on
  }
}
const halo = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#ffe6aadb')
  g.addColorStop(0.23, '#ffad4777')
  g.addColorStop(1, '#ff924600')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
const glow = new T.SpriteMaterial({
  map: halo.map,
  blending: T.AdditiveBlending,
  transparent: true,
  depthWrite: false,
})
export function bulb(p: Parent, x: number, y: number, z: number, r = 0.09) {
  const glass = ball(p, light, x, y, z, r)
  glass.castShadow = false
  glass.name = 'bulb'
  const a = new T.Sprite(glow)
  a.name = 'halo'
  a.scale.setScalar(r * 7)
  a.position.set(x, y, z)
  p.add(a)
}
export function sign(
  p: Parent,
  label: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg: string,
  fg = cream,
) {
  return sheet(
    p,
    paint(600, Math.round((600 * h) / w), (c) => {
      const h = c.canvas.height
      c.fillStyle = bg
      c.fillRect(0, 0, 600, h)
      c.fillStyle = fg
      c.font = '900 ' + Math.min(h * 0.72, 920 / label.length) + 'px Outfit,sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(label, 300, h * 0.53, 560)
    }),
    x,
    y,
    z,
    w,
    h,
  )
}

// Bake rigid props together once. Keep the moving parts and decals independent.
// One draw call per surface finish, preserving roughness and metalness after merging.
const solids = new Map<string, T.MeshStandardMaterial>()
export function batch(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  const batches = new Map<T.MeshStandardMaterial, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]>()
  root.traverse((m) => {
    if (!(m instanceof T.Mesh) || !(m.material instanceof T.MeshStandardMaterial) || m.userData.baked) return
    const { roughness, metalness } = m.material
    const key = roughness + ':' + metalness
    if (!solids.has(key))
      solids.set(key, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness, metalness }))
    const material = solids.get(key)!
    if (!batches.has(material)) batches.set(material, [])
    batches.get(material)!.push(m)
  })
  // Write every part straight into one buffer. Copying and merging them one by one
  // took long enough to freeze Jamie in the doorway.
  const size = ({ index, attributes }: T.BufferGeometry) => (index ?? attributes.position).count
  const place = new T.Matrix4(), tilt = new T.Matrix3(), v = new T.Vector3()
  for (const [material, parts] of batches) {
    const count = parts.reduce((sum, m) => sum + size(m.geometry), 0)
    const [position, normal, color] = [0, 0, 0].map(() => new Float32Array(count * 3))
    let k = 0
    for (const m of parts) {
      const { index, attributes } = m.geometry
      place.multiplyMatrices(inv, m.matrixWorld)
      tilt.getNormalMatrix(place)
      for (let i = 0; i < size(m.geometry); i++, k += 3) {
        const n = index ? index.getX(i) : i
        v.fromBufferAttribute(attributes.position, n).applyMatrix4(place).toArray(position, k)
        v.fromBufferAttribute(attributes.normal, n).applyNormalMatrix(tilt).toArray(normal, k)
        m.material.color.toArray(color, k)
      }
      m.removeFromParent()
    }
    const geometry = new T.BufferGeometry()
    for (const [name, data] of Object.entries({ position, normal, color }))
      geometry.setAttribute(name, new T.BufferAttribute(data, 3))
    add(root, geometry, material, 0, 0, 0).userData.baked = true
  }
}
export function bike(
  p: Parent,
  x: number,
  y: number,
  z: number,
  angle: number,
  color = gold,
  chain = true,
  tyre = true,
) {
  const g = group(p, x, y, z, angle),
    alloy = surface('#c2c3c4', 'chrome')
  for (const k of [-1, 1]) {
    const a = k * 0.84,
      wheel = group(g, a, 0.55, 0)
    wheel.name = 'wheel'
    if (!tyre && k === 1) {
      wheel.scale.y = 0.88
      wheel.position.y = 0.49
    }
    ring(wheel, ink, 0, 0, 0, 0.51, 0.064)
    ring(wheel, '#edbc81', 0, 0, 0, 0.462, 0.023)
    ring(wheel, alloy, 0, 0, 0, 0.433, 0.018)
    for (let j = 0; j < 9; j++) {
      const dx = 0.43 * Math.cos((j * pi) / 9),
        dy = 0.43 * Math.sin((j * pi) / 9)
      rod(wheel, surface('#a6a4af', 'chrome'), 0.007, [-dx, -dy, 0], [dx, dy, 0])
    }
    ball(wheel, ink, 0, 0, 0, 0.12)
  }
  const back: Pt = [-0.84, 0.55, 0],
    pedal: Pt = [-0.16, 0.46, 0],
    seat: Pt = [-0.39, 1.16, 0],
    neck: Pt = [0.56, 1.17, 0]
  for (const [a, b] of [
    [back, pedal],
    [back, seat],
    [pedal, seat],
    [seat, neck],
    [pedal, [0.62, 0.92, 0] as Pt],
    [neck, [0.84, tyre ? 0.55 : 0.49, 0] as Pt],
  ])
    rod(g, surface(color, 'enamel'), 0.052, a, b)
  rod(g, ink, 0.038, seat, [-0.46, 1.4, 0])
  box(g, ink, -0.45, 1.4, 0, 0.42, 0.12, 0.23, 0.056)
  rod(g, alloy, 0.038, neck, [0.51, 1.39, 0])
  rod(g, ink, 0.04, [0.51, 1.39, 0], [0.65, 1.46, 0])
  rod(g, ink, 0.036, [0.65, 1.46, -0.36], [0.65, 1.46, 0.36])
  for (const k of [-1, 1]) {
    rod(g, '#773c30', 0.052, [0.65, 1.46, 0.21 * k], [0.65, 1.46, 0.38 * k])
    box(g, ink, -0.16 + 0.16 * k, 0.46 + 0.1 * k, 0.17 * k, 0.19, 0.06, 0.14)
    rod(g, alloy, 0.03, [-0.16, 0.46, 0.1 * k], [-0.16 + 0.16 * k, 0.56 - (1 - k) * 0.1, 0.14 * k])
    if (chain) rod(g, ink, 0.016, [-0.84, 0.55 + 0.065 * k, 0.08], [-0.16, 0.46 + 0.145 * k, 0.08])
  }
  ring(g, ink, -0.16, 0.46, 0.085, 0.146, 0.028)
  ring(g, alloy, -0.84, 0.55, 0.07, 0.07, 0.02)
  return g
}
// A small stack of elliptical cross sections. Flat triangle normals keep the
// silhouettes and the seams legible, even on a phone.
type Section = [height: number, width: number, depth: number, forward?: number, across?: number]
function form(p: Parent, c: string, sections: Section[], sides = 8) {
  const geo = shape('form' + sides + JSON.stringify(sections), () => {
    const coords: number[] = []
    const loops = sections.map(([y, w, d, z = 0, x = 0]) =>
      Array.from({ length: sides }, (_, i) => {
        const a = ((i + 0.5) * 2 * pi) / sides
        return [x + w * 0.5 * Math.sin(a), y, z + d * 0.5 * Math.cos(a)]
      }),
    )
    const first = loops[0],
      last = loops.at(-1)!
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides
      for (let k = 1; k < loops.length; k++) {
        const a = loops[k - 1],
          b = loops[k]
        coords.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i])
      }
      if (i > 0 && i < sides - 1)
        coords.push(...first[0], ...first[j], ...first[i], ...last[0], ...last[i], ...last[j])
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array((coords.length / 3) * 2), 2))
    g.computeVertexNormals()
    return g
  })
  return add(p, geo, c, 0, 0, 0)
}
export function person(p: Parent, who: string, x: number, z: number) {
  const hero = who === 'me',
    mechanic = who === 'gord',
    clerk = who === 'nell',
    kit = who === 'kit',
    headphones = who === 'headphones',
    courier = who === 'sol'
  const g = group(p, x, 0, z, hero ? 0.43 : 0.64),
    body = group(g),
    head = group(body, 0, 1.908, 0.012)
  const skin = clerk || courier ? '#ad6343' : mechanic ? '#d68d62' : kit ? '#e8a57d' : '#eda578'
  const hair = mechanic ? '#bcac97' : kit ? '#38201f' : hero ? '#532d21' : '#241c20'
  const top = hero
    ? '#e79016'
    : kit
      ? '#76508c'
      : clerk
        ? '#cd4936'
        : mechanic
          ? '#397c77'
          : headphones
            ? '#5276aa'
            : courier
              ? '#c45232'
              : '#496c51'
  const jeans = courier ? '#928066' : kit ? '#413445' : '#30445b'
  const legs: T.Group[] = [],
    shins: T.Group[] = [],
    ankles: T.Group[] = [],
    arms: T.Group[] = [],
    elbows: T.Group[] = []
  for (const k of [-1, 1]) {
    const leg = group(g, k * 0.124, 1.005, 0),
      shin = group(leg, 0, -0.451, 0.028)
    legs.push(leg)
    shins.push(shin)
    form(leg, jeans, [
      [-0.519, 0.176, 0.18, 0.029],
      [-0.42, 0.205, 0.226, 0.032],
      [-0.17, 0.24, 0.273, 0],
      [0.05, 0.242, 0.285, -0.012],
    ])
    form(shin, jeans, [
      [-0.414, 0.167, 0.184, -0.038],
      [-0.362, 0.18, 0.189, -0.04],
      [-0.2, 0.204, 0.23, -0.039],
      [0.018, 0.188, 0.21],
    ])
    // Rotate the shoe separately around the ankle so the planted sole stays flat.
    const ankle = group(shin, 0, -0.397, -0.038)
    ankle.name = 'ankle'
    ankles.push(ankle)
    const shoe = group(ankle, 0, 0.397, 0.038)
    form(shoe, cream, [
      [-0.554, 0.222, 0.396, 0.031],
      [-0.505, 0.23, 0.404, 0.032],
    ])
    form(shoe, hero ? '#bc3b29' : '#403438', [
      [-0.506, 0.223, 0.397, 0.03],
      [-0.452, 0.214, 0.368, 0.023],
      [-0.38, 0.175, 0.208, -0.04],
    ])
    for (let i = 0; i < 3; i++)
      box(shoe, cream, 0, -0.432 + i * 0.014, 0.139 - i * 0.019, 0.116, 0.009, 0.017).rotation.x = 0.58
    const arm = group(body, k * 0.28, 1.553, 0)
    arm.rotation.z = k * 0.105
    const elbow = group(arm, 0, -0.345, -0.025)
    arms.push(arm)
    elbows.push(elbow)
    form(arm, top, [
      [-0.398, 0.152, 0.192, -0.023],
      [-0.17, 0.199, 0.221, -0.025],
      [0.015, 0.19, 0.222],
      [0.082, 0.105, 0.137, 0, -k * 0.034],
    ])
    form(elbow, clerk || mechanic ? skin : top, [
      [-0.295, 0.117, 0.128, 0.049],
      [-0.121, 0.158, 0.18, 0.015],
      [0.026, 0.153, 0.185],
    ])
    if (!clerk && !mechanic)
      form(elbow, top, [
        [-0.32, 0.12, 0.138, 0.054],
        [-0.271, 0.142, 0.152, 0.046],
      ])
    form(elbow, skin, [
      [-0.483, 0.072, 0.092, 0.073],
      [-0.422, 0.093, 0.153, 0.064],
      [-0.301, 0.098, 0.116, 0.052],
    ])
    rod(elbow, skin, 0.027, [-k * 0.034, -0.36, 0.108], [-k * 0.055, -0.416, 0.155])
    for (let j = 0; j < 3; j++)
      rod(elbow, skin, 0.017, [0, -0.444, 0.025 + j * 0.042], [-0.018 * k, -0.496, 0.044 + j * 0.039])
  }
  form(body, top, [
    [0.94, 0.515, 0.36],
    [1.029, 0.57, 0.381],
    [1.23, 0.513, 0.36],
    [1.49, 0.601, 0.39],
    [1.598, 0.598, 0.323],
    [1.666, 0.24, 0.238],
  ])
  form(body, skin, [
    [1.599, 0.215, 0.231],
    [1.839, 0.18, 0.202],
  ])
  form(head, skin, [
    [-0.21, 0.16, 0.168, 0.084],
    [-0.152, 0.317, 0.337, 0.036],
    [-0.028, 0.409, 0.412, 0.014],
    [0.122, 0.409, 0.417],
    [0.211, 0.313, 0.339],
    [0.252, 0.155, 0.19],
  ])
  form(
    head,
    skin,
    [
      [-0.061, 0.079, 0.08, 0.198],
      [-0.045, 0.066, 0.084, 0.219],
      [0.038, 0.035, 0.029, 0.194],
    ],
    5,
  )
  for (const k of [-1, 1]) {
    ball(head, skin, k * 0.197, -0.024, 0, 0.063, 0.114, 0.081)
    box(head, '#352025', k * 0.088, 0.003, 0.202, 0.032, 0.046, 0.021)
    box(head, hair, k * 0.089, 0.06, 0.203, 0.103, 0.021, 0.022).rotation.z = k * 0.14
    if (kit || clerk) {
      for (const j of [-1, 1]) {
        box(head, ink, k * 0.094, j * 0.054, 0.215, 0.159, 0.018, 0.019)
        box(head, ink, k * 0.094 + j * 0.074, 0, 0.215, 0.015, 0.118, 0.019)
      }
      rod(head, ink, 0.01, [k * 0.174, 0.035, 0.213], [k * 0.205, 0.012, 0])
    }
  }
  if (kit || clerk) box(head, ink, 0, 0.017, 0.22, 0.043, 0.015, 0.014)
  form(head, hair, [
    [-0.116, 0.33, 0.237, -0.096],
    [0.086, 0.46, 0.404, -0.036],
    [0.216, 0.448, 0.43, -0.012],
    [0.283, 0.263, 0.33, -0.013],
  ])
  if (mechanic) {
    form(head, hair, [
      [-0.266, 0.149, 0.166, 0.086],
      [-0.181, 0.31, 0.314, 0.073],
      [-0.129, 0.355, 0.362, 0.041],
    ])
    for (const k of [-1, 1])
      box(head, hair, k * 0.051, -0.088, 0.212, 0.123, 0.042, 0.06).rotation.z = -k * 0.25
    form(head, ink, [
      [0.125, 0.488, 0.505],
      [0.276, 0.477, 0.508],
      [0.357, 0.313, 0.339],
      [0.374, 0.18, 0.23],
    ])
    cylinder(head, '#374053', 0, 0.169, 0, 0.255, 0.086)
  } else if (clerk || headphones) {
    ball(head, hair, 0, 0.223, -0.176, 0.329, 0.287, 0.292)
    for (const k of [-1, 1]) box(head, hair, k * 0.176, 0.037, 0.12, 0.061, 0.21, 0.101).rotation.x = 0.23
  } else if (!hero && !courier) {
    for (let j = -2; j <= 2; j++) {
      const a = group(head, j * 0.079, 0.186, 0.126)
      a.rotation.z = -0.46
      a.rotation.y = j * 0.22
      form(
        a,
        hair,
        [
          [-0.137 + (j + 2) * 0.025, 0.026, 0.024, 0.057],
          [0.021, 0.156, 0.199],
          [0.122, 0.111, 0.144, -0.035],
          [0.154, 0.019, 0.02, -0.044],
        ],
        5,
      )
    }
  }
  if (hero || courier) {
    const red = hero ? '#c83a29' : '#eaa730'
    form(
      head,
      red,
      [
        [0.134, 0.535, 0.564],
        [0.234, 0.533, 0.559],
        [0.33, 0.415, 0.426],
        [0.367, 0.177, 0.199],
      ],
      10,
    )
    ball(head, red, 0, 0.16, 0.252, 0.475, 0.037, 0.356)
    box(head, cream, 0, 0.222, 0.248, 0.11, 0.074, 0.021).rotation.x = -0.2
    ball(head, red, 0, 0.359, 0, 0.056, 0.043, 0.056)
    form(body, top, [
      [1.359, 0.215, 0.18, -0.194],
      [1.583, 0.563, 0.401, -0.108],
      [1.663, 0.49, 0.39, -0.102],
    ])
    for (const k of [-1, 1]) {
      rod(body, cream, 0.009, [k * 0.071, 1.625, 0.116], [k * 0.069, 1.389, 0.202])
      rod(body, '#244752', 0.031, [k * 0.209, 1.619, -0.104], [k * 0.209, 1.51, 0.159])
      rod(body, '#244752', 0.029, [k * 0.209, 1.51, 0.159], [k * 0.23, 1.188, 0.086])
    }
    box(body, '#17646a', 0, 1.315, -0.239, 0.438, 0.491, 0.203, 0.044)
    box(body, '#214558', 0, 1.246, -0.347, 0.382, 0.232, 0.069, 0.021)
    box(body, cream, 0, 1.303, -0.386, 0.126, 0.043, 0.015)
    box(body, top, 0, 1.147, 0.174, 0.339, 0.17, 0.047, 0.021)
  } else if (mechanic || clerk) {
    const apron = mechanic ? '#283443' : '#294f44'
    form(body, apron, [
      [0.823, 0.579, 0.408],
      [1.224, 0.553, 0.402],
    ])
    box(body, apron, 0, 1.337, 0.186, 0.362, 0.374, 0.036)
    box(body, cream, 0.071, 1.45, 0.211, 0.133, 0.069, 0.012)
    for (const k of [-1, 1]) rod(body, apron, 0.023, [k * 0.143, 1.498, 0.193], [k * 0.157, 1.64, 0])
  } else if (kit) {
    for (const y of [1.267, 1.335]) cylinder(body, '#e6c0a2', 0, y, 0, 0.273, 0.032).scale.z = 0.705
    ball(head, hair, 0, 0.201, -0.26, 0.28, 0.325, 0.246)
  }
  if (headphones) {
    ring(head, '#222539', 0, 0.056, 0, 0.256, 0.025)
    for (const k of [-1, 1]) {
      ball(head, '#183643', k * 0.217, 0, 0, 0.134, 0.212, 0.195)
      ball(head, mint, k * 0.267, 0, 0, 0.078, 0.167, 0.158)
    }
  }
  shadow(g, 0, 0, 0.924, 0.658, 0.045)
  g.scale.setScalar(mechanic ? 1.077 : kit ? 0.965 : 1)
  ;[...ankles, ...shins, ...legs, ...elbows, ...arms, head, body].forEach(batch)
  const mouth = box(head, '#782e27', 0, -0.12, 0.207, 0.084, 0.016, 0.015)
  const thigh = Math.hypot(0.451, 0.028)
  const calf = Math.hypot(0.397, 0.038)
  const sole = 0.157
  const step = headphones ? 0.68 : 0.78
  let stride = 0.5,
    blend = 0
  let lastX = x,
    lastZ = z,
    lastTime = 0
  let facing = g.rotation.y
  let turn = 0
  const feet = ankles.map(() => ({ forward: 0, lift: 0, tilt: 0 }))
  return {
    g,
    face(yaw: number, immediate = false) {
      facing = yaw
      if (immediate) g.rotation.y = yaw
    },
    turn(dt: number) {
      const remaining = turnAngle(g.rotation.y, facing)
      turn = T.MathUtils.clamp(remaining, -1, 1)
      g.rotation.y = turnTowards(g.rotation.y, facing, dt)
      return Math.abs(turnAngle(g.rotation.y, facing))
    },
    ride(phase: number) {
      body.position.set(0, 0.34, -0.18)
      body.rotation.x = 0.412
      head.rotation.x = -0.4
      arms.forEach((arm, i) => {
        arm.rotation.x = -0.79
        arm.rotation.z = 0
        elbows[i].rotation.x = -0.377
        const a = phase + i * pi
        ankles[i].rotation.x = 0
        legs[i].position.set(i ? 0.17 : -0.17, 1.26, 0)
        legs[i].rotation.x = -0.75 - 0.54 * Math.cos(a)
        shins[i].rotation.x = 0.81 + 0.57 * Math.cos(a + 0.7)
      })
    },
    animate(t: number, walking: boolean, talk: boolean) {
      const dt = Math.min(0.08, t - lastTime)
      const distance = Math.hypot(g.position.x - lastX, g.position.z - lastZ) / g.scale.x
      lastTime = t
      lastX = g.position.x
      lastZ = g.position.z
      blend = T.MathUtils.clamp(blend + (walking ? dt : -dt) / 0.16, 0, 1)
      if (walking) stride = (stride + distance / step) % 2
      else if (!blend) stride = 0.5

      // Each planted foot moves back by exactly the distance travelled. The other
      // swings through, dropping the toe first and raising it before heel strike.
      let hip = 0.996 - blend * (0.035 + 0.062 * Math.cos(pi * stride) ** 2)
      for (const [i, foot] of feet.entries()) {
        const phase = (stride + i) % 2
        const swing = Math.max(0, phase - 1) * pi
        const z = phase <= 1 ? 0.5 - phase : -0.5 * Math.cos(swing)
        foot.forward = T.MathUtils.lerp(i ? 0.045 : -0.045, z * step, blend)
        foot.lift = 0.115 * Math.sin(swing) ** 2 * blend
        foot.tilt = 0.19 * Math.sin(swing * 2) * Math.sin(swing) * blend
        // Keep both ankles in reach, with a slight bend even on the support leg.
        hip = Math.min(hip, sole + foot.lift + Math.sqrt(0.84 ** 2 - foot.forward ** 2))
      }
      for (const [i, leg] of legs.entries()) {
        const { forward, lift, tilt } = feet[i]
        const down = hip - sole - lift
        const bend = Math.acos(
          T.MathUtils.clamp(
            (down * down + forward * forward - thigh * thigh - calf * calf) / (2 * thigh * calf),
            -1,
            1,
          ),
        )
        const angle =
          Math.atan2(forward, down) + Math.atan2(calf * Math.sin(bend), thigh + calf * Math.cos(bend))
        leg.position.y = hip
        leg.rotation.x = Math.atan2(0.028, 0.451) - angle
        shins[i].rotation.x = bend - Math.atan2(0.038, 0.397) - Math.atan2(0.028, 0.451)
        ankles[i].rotation.x = tilt - leg.rotation.x - shins[i].rotation.x
        const armSwing = Math.cos(pi * (stride + i))
        arms[i].rotation.x = T.MathUtils.lerp(talk && i ? -0.38 : 0.063, 0.065 + 0.28 * armSwing, blend)
        const rest = headphones ? -1.29 : talk && i ? -0.862 + 0.217 * Math.sin(7 * t) : -0.217
        elbows[i].rotation.x = T.MathUtils.lerp(rest, -0.31 + 0.07 * armSwing, blend)
      }
      body.position.y = hip - 1.005 + (1 - blend) * 0.009 * Math.sin(3 * t)
      body.rotation.y = T.MathUtils.lerp(0.022 * Math.sin(t * 2), -0.08 * Math.cos(pi * stride), blend) + 0.13 * turn
      head.rotation.x = headphones ? 0.26 + 0.052 * Math.sin(t * 7) : talk ? 0.066 * Math.sin(t * 9) : -0.065
      head.rotation.y = 0.21 * turn + (walking ? 0 : 0.096 * Math.sin(t * 1.61 + x))
      mouth.scale.y = talk ? 0.026 + 0.022 * Math.sin(t * 22) : 0.015
    },
  }
}
export function cat(p: Parent, x: number, z: number) {
  const g = group(p, x, 0, z, 0.62),
    c = '#ed7a21'
  ball(g, c, 0, 0.26, 0, 0.5, 0.48, 0.74)
  ball(g, c, 0, 0.5, 0.247, 0.6, 0.464, 0.491)
  ball(g, cream, 0, 0.406, 0.431, 0.295, 0.17, 0.136)
  for (const k of [-1, 1]) {
    cylinder(g, c, k * 0.177, 0.714, 0.249, 0.008, 0.26, 0.126)
    ball(g, ink, k * 0.125, 0.526, 0.459, 0.055, 0.077, 0.053)
    ball(g, cream, k * 0.144, 0.086, 0.24, 0.137, 0.157, 0.22)
  }
  for (const k of [-1, 1])
    for (let i = 0; i < 3; i++)
      rod(g, cream, 0.006, [k * 0.105, 0.428, 0.484], [k * 0.361, 0.362 + i * 0.062, 0.476])
  ball(g, '#723334', 0, 0.446, 0.504, 0.065, 0.051, 0.041)
  rod(g, c, 0.063, [0, 0.27, -0.28], [0.225, 0.615, -0.535])
  rod(g, cream, 0.061, [0.225, 0.615, -0.535], [0.21, 0.724, -0.5])
  shadow(g, 0, 0, 1, 1, 0.036)
  batch(g)
  return g
}

export function car(p: Parent, color: string, taxi = false) {
  const g = group(p, 0, -0.11, 0)
  const paintwork = surface(color, 'enamel')
  box(g, paintwork, 0, 0.689, 0, 4.458, 0.711, 1.826, 0.213)
  box(g, '#243542', -0.129, 1.247, 0, 2.677, 0.656, 1.638, 0.205)
  box(g, paintwork, -0.127, 1.602, 0, 2.491, 0.129, 1.612, 0.146)
  for (const k of [-1, 1]) {
    box(g, color, -0.291, 1.322, k * 0.811, 0.09, 0.551, 0.066)
    for (const j of [-1, 1]) {
      box(g, color, -0.123 + j * 1.242, 1.306, k * 0.774, 0.124, 0.637, 0.102).rotation.z = j * 0.276
      cylinder(g, '#222431', k * 1.454, 0.401, j * 0.849, 0.391, 0.269).rotation.x = pi / 2
      cylinder(g, '#ded5bf', k * 1.454, 0.401, j * 0.991, 0.229, 0.032).rotation.x = pi / 2
      cylinder(g, '#47434a', k * 1.454, 0.401, j * 1.013, 0.095, 0.031).rotation.x = pi / 2
      box(g, ink, k * 0.657, 0.918, j * 0.923, 0.171, 0.039, 0.023)
    }
    box(g, surface('#d7ccae', 'chrome'), k * 2.209, 0.443, 0, 0.122, 0.124, 1.737)
    box(g, '#a62323', -2.216, 0.831, k * 0.636, 0.088, 0.211, 0.355)
    bulb(g, 2.242, 0.805, k * 0.612, 0.222)
  }
  if (taxi) {
    box(g, cream, -0.231, 1.773, 0, 0.658, 0.228, 0.351, 0.047)
    sign(g, 'TAXI', -0.231, 1.772, 0.18, 0.611, 0.206, '#ffdb76', ink)
    for (const k of [-1, 1]) box(g, ink, 0, 0.731, k * 0.917, 4.252, 0.086, 0.016)
  }
  shadow(g, 0, 0, 6.97, 3.581)
  batch(g)
  return g
}
