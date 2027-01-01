import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Room } from './story.ts'

export function apartment(room: Room) {
  return room === 'bed' || room === 'lounge' || room === 'kitchen'
}

// Capture a floating-point environment once. Warm window reflections and
// cooler skylight stay available offline, including on the bicycle's chrome.
export function environment(renderer: T.WebGLRenderer, scene: T.Scene) {
  const studio = new RoomEnvironment()
  studio.traverse((object) => {
    if (object instanceof T.Mesh && object.material instanceof T.MeshLambertMaterial) {
      const tint = object.position.x < 0 ? '#ffcf9a' : '#c1d9ff'
      object.material.emissive.multiply(new T.Color(tint))
    }
  })
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(studio, 0.035).texture
  pmrem.dispose()
  studio.dispose()
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 1.06
}

export function lighting(scene: T.Scene) {
  const sun = new T.DirectionalLight('#ffebcc', 2.22)
  const sky = new T.HemisphereLight('#e1edff', '#d4a4a2', 0.76)
  const fill = new T.DirectionalLight('#ffcfb6', 0.48)
  scene.add(sky, sun, sun.target, fill)
  sun.position.set(11, 10, 9)
  sun.target.position.set(4, 0, 4)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 0.1, far: 38 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00035
  sun.shadow.normalBias = 0.024
  sun.shadow.radius = 3
  fill.position.set(-1, 6, 8)

  const lamp = new T.SpotLight('#ffbf76', 0, 8, 1.12, 0.78)
  lamp.castShadow = true
  lamp.shadow.mapSize.set(512, 512)
  lamp.shadow.camera.near = 0.12
  lamp.shadow.bias = -0.00065
  lamp.shadow.normalBias = 0.018
  lamp.shadow.radius = 3
  const bounce = new T.PointLight('#ffcb93', 0, 6)
  scene.add(lamp, lamp.target, bounce)

  function setRoom(room: Room) {
    lamp.visible = apartment(room)
    if (room === 'bed') {
      lamp.position.set(0.66, 1.73, 2.41)
      lamp.target.position.set(1.2, 1, 2.7)
      bounce.position.set(1.55, 2.5, 2.35)
    } else if (room === 'lounge') {
      lamp.position.set(5.67, 1.96, 0.85)
      lamp.target.position.set(4.6, 0, 2.2)
      bounce.position.set(5.6, 2.26, 1.34)
    } else {
      lamp.position.set(2.41, 2.22, 0.71)
      lamp.target.position.set(2.39, 1, 1.24)
      bounce.position.set(2.4, 2.45, 1.63)
    }
  }
  function illuminate(room: Room, power: number) {
    const home = apartment(room)
    const level = home ? power : 1
    lamp.intensity = (room === 'lounge' ? 10 : 4.4) * level
    bounce.intensity = room === 'street' ? 0 : (home ? 5 : 7) * level
    scene.environmentIntensity = 0.28 + 0.12 * level
    fill.intensity = 0.19 + 0.29 * level
    sun.shadow.intensity = 1 - 0.1 * level
  }
  return { sun, setRoom, illuminate }
}
