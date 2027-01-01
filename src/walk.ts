export type Point = [number, number]
export type Rect = [number, number, number, number]
export type MapArea = { width: number; depth: number; blocks: Rect[] }
const step = 0.2
export function clear({ width, depth, blocks }: MapArea, x: number, z: number) {
  return (
    x >= 0.34 &&
    x <= width - 0.34 &&
    z >= 0.34 &&
    z <= depth - 0.34 &&
    !blocks.some(([a, b, c, d]) => x > a - 0.24 && z > b - 0.24 && x < c + 0.24 && z < d + 0.24)
  )
}
// Out through a doorway, rounding the last corner so nobody stops to turn in front of it.
export function leave(from: Point, route: Point[], go: Point, through: Point): Point[] {
  const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const near = (p: Point, reach: number) =>
    mix(go, p, Math.min(1, reach / (Math.hypot(p[0] - go[0], p[1] - go[1]) || 1)))
  const a = near(route.at(-2) ?? from, 0.8),
    b = near(through, 0.6)
  const bend = Array.from({ length: 9 }, (_, i) => mix(mix(a, go, i / 8), mix(go, b, i / 8), i / 8))
  return [...route.slice(0, -1), ...bend, through]
}
// Flood the connected floor, including when a tap falls inside furniture.
export function path(area: MapArea, from: Point, to: Point): Point[] {
  const stride = Math.round(area.width / step) + 1
  const key = (x: number, z: number) => Math.round(z / step) * stride + Math.round(x / step)
  const pos = (id: number): Point => [(id % stride) * step, Math.floor(id / stride) * step]
  let start = key(...from)
  if (!clear(area, ...pos(start))) {
    let dist = Infinity
    for (let i = 0; i < (stride * area.depth) / step; i++) {
      const [x, z] = pos(i),
        d = Math.hypot(from[0] - x, from[1] - z)
      if (d < dist && clear(area, x, z)) {
        start = i
        dist = d
      }
    }
  }
  const queue = [start],
    prev = new Map([[start, -1]])
  let best = start,
    dist = Infinity
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i],
      [x, z] = pos(id),
      d = (x - to[0]) ** 2 + (z - to[1]) ** 2
    if (d < dist) {
      best = id
      dist = d
    }
    if (d < 0.001) break
    for (const off of [1, -1, stride, -stride]) {
      const n = id + off
      if (!prev.has(n) && clear(area, ...pos(n))) {
        queue.push(n)
        prev.set(n, id)
      }
    }
  }
  const route: Point[] = []
  for (let k = best; k !== -1; k = prev.get(k)!) route.unshift(pos(k))
  // Straighten each run, sampling along the shortcut to avoid cutting a corner.
  const out: Point[] = []
  let last = from
  for (let i = 0; i < route.length;) {
    let j = route.length - 1
    for (; j > i; j--) {
      const dx = route[j][0] - last[0],
        dz = route[j][1] - last[1],
        n = Math.ceil(Math.hypot(dx, dz) / 0.065)
      let ok = true
      for (let a = 1; a <= n; a++)
        if (!clear(area, last[0] + (dx * a) / n, last[1] + (dz * a) / n)) {
          ok = false
          break
        }
      if (ok) break
    }
    out.push((last = route[j]))
    i = j + 1
  }
  return out
}
