// Work in radians without wrapping the actor's current rotation at ±π.
export function turnAngle(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

export function turnTowards(from: number, to: number, dt: number) {
  const delta = turnAngle(from, to)
  // Cap angular speed on reversals and ease into the last few degrees.
  const step = Math.min(9 * dt, Math.abs(delta) * (1 - Math.exp(-18 * dt)))
  return from + (Math.abs(delta) < 0.001 ? delta : Math.sign(delta) * step)
}
