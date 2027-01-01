/** Optional artwork build. Render the actual opening scene with no HUD. */
import type { WebGLRenderer, Scene, OrthographicCamera } from 'three'
export async function makeCard(renderer: WebGLRenderer, scene: Scene, cam: OrthographicCamera) {
  const logo = new Image()
  logo.src = import.meta.env.BASE_URL + 'assets/ui/logo.webp'
  await logo.decode()
  await document.fonts.load('600 26px Outfit')
  const card = document.createElement('canvas')
  card.width = 1200
  card.height = 630
  const c = card.getContext('2d')!
  const bg = c.createRadialGradient(843, 276, 53, 844, 328, 837)
  bg.addColorStop(0, '#704967')
  bg.addColorStop(0.67, '#322647')
  bg.addColorStop(1, '#201b39')
  c.fillStyle = bg
  c.fillRect(0, 0, 1200, 630)
  renderer.setPixelRatio(2)
  renderer.setSize(880, 660, false)
  cam.top = 4.72
  cam.bottom = -4.72
  cam.right = 6.294
  cam.left = -6.294
  cam.updateProjectionMatrix()
  renderer.render(scene, cam)
  c.drawImage(renderer.domElement, 440, 12, 810, 608)
  c.drawImage(logo, 9, 115, 538, 242)
  c.textAlign = 'center'
  c.fillStyle = '#ffefd2'
  c.font = '600 26px Outfit'
  c.fillText('One flat tyre. One missing cat.', 283, 401)
  c.fillText('One last ride before dark.', 283, 435)
  const a = document.createElement('a')
  a.href = card.toDataURL('image/jpeg', 0.91)
  a.download = 'og-image.jpg'
  a.textContent = 'Save social card'
  document.body.replaceChildren(card, a)
  a.style.cssText =
    'position:absolute;top:10px;left:10px;color:white;background:#31314c;padding:10px;cursor:pointer'
}
