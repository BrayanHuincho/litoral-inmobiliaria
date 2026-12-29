import { balcony, sailboats } from './interiors/balcony'
import { finishes, studio } from './interiors/craft'
import { bedrooms } from './interiors/suites'
import { socialRooms } from './interiors/social'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { createOcean } from './environment/ocean'
import { travel } from './walk'
import { livingWalls, upperWalls } from './interiors/walls'
import { batchAssembly, freezeHouse } from './batch'
import { dressRooms } from './interiors/film'
import * as T from 'three'
import { createHouse } from './architecture/house'
import { shoreline, pool, lighting } from './environment/site'
import { smooth } from '../core/math'
const ease = (v: number) => v * v * (3 - 2 * v)
export function mountVilla(
  host: HTMLDivElement,
  progress: () => number,
  orbit: () => number,
  fail: () => void,
  onReady = () => {},
) {
  const light = matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency <= 4
  const renderer = new T.WebGLRenderer({
    antialias: !light,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const canvas = renderer.domElement
  canvas.addEventListener('webglcontextlost', fail)
  host.appendChild(canvas)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, 0.075, 180)
  let active = true,
    loaded = false,
    presented = false
  const manager = new T.LoadingManager()
  manager.onLoad = () => {
    loaded = true
    update()
  }
  manager.onError = () => {
    if (active) fail()
  }
  const loader = new T.TextureLoader(manager)
  const env = loader.load('./costa.webp', () => {
    if (!active) return
    env.mapping = T.EquirectangularReflectionMapping
    env.colorSpace = T.SRGBColorSpace
    scene.environment = env
    scene.environmentIntensity = 0.52
    update()
  })
  const horizon = new T.Mesh(
    new T.SphereGeometry(110, 64, 32).scale(-1, 1, 1),
    new T.MeshBasicMaterial({
      map: env,
      transparent: true,
      depthWrite: false,
      side: T.FrontSide,
      color: 0xececec,
    }),
  )
  horizon.renderOrder = -100
  horizon.rotation.y = 0.25
  scene.add(horizon)
  function texture(name: string, normal = false) {
    const map = loader.load('./' + name + '.webp', update)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    if (!normal) map.colorSpace = T.SRGBColorSpace
    return map
  }
  const shore = shoreline(texture('rock_face_03_diff'), texture('rock_face_03_nor_gl', true)),
    mirror = pool(light),
    lights = lighting()
  const ocean = createOcean(env, horizon.rotation.y)
  shore.add(ocean.mesh)
  scene.add(shore, mirror, lights.rig)
  const terrain: T.Material[] = []
  shore.traverse((child) => {
    if (child instanceof T.Mesh && child !== ocean.mesh) {
      child.renderOrder = -10
      child.material.transparent = true
      terrain.push(child.material)
    }
  })
  const sun = new T.DirectionalLight(0xffd4a3, 2.4)
  sun.position.set(-20, 12, 14)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -18,
    right: 18,
    top: 18,
    bottom: -18,
    near: 0.05,
    far: 68,
  })
  sun.shadow.mapSize.setScalar(light ? 768 : 1536)
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.00015
  const sky = new T.HemisphereLight(0xfff4ed, 0x957d72, 0.69)
  scene.add(sun, sky)
  const marble = texture('cuarcita'),
    wood = texture('wood_table_001_diff')
  marble.wrapS = marble.wrapT = T.MirroredRepeatWrapping
  const home = createHouse(marble, wood)
  const palette = finishes(wood, marble, texture('paisajes'))
  const groundDecor = new T.Group(),
    suiteDecor = new T.Group()
  dressRooms(groundDecor, marble, wood)
  socialRooms(studio(groundDecor, palette))
  bedrooms(studio(suiteDecor, palette))
  balcony(studio(suiteDecor, palette))
  const boats = new T.Group()
  sailboats(studio(boats, palette))
  const fleet = freezeHouse(boats)
  fleet.traverse((obj) => obj.layers.set(1))
  scene.add(fleet)
  livingWalls(studio(groundDecor, palette))
  upperWalls(studio(suiteDecor, palette))
  const lower = freezeHouse(groundDecor),
    upper = freezeHouse(suiteDecor)
  upper.position.y = 3.5
  const vanity = new Reflector(new T.PlaneGeometry(2.285, 1.294), {
    textureWidth: light ? 256 : 512,
    textureHeight: light ? 146 : 288,
    multisample: 0,
    clipBias: 0.003,
    color: 0x898683,
  })
  lower.traverse((obj) => obj.layers.set(1))
  upper.traverse((obj) => obj.layers.set(1))
  camera.layers.enable(1)
  mirror.getReflectionCamera(camera).layers.disable(1)
  scene.add(lower, upper, vanity)
  const syncBatches = batchAssembly(home.group)
  let shadowStage = -1,
    slow = 0
  let width = 1,
    height = 1
  let budget = light ? 480000 : 1250000
  let resizePending = true
  function size() {
    resizePending = false
    width = host.clientWidth
    height = host.clientHeight
    const density = Math.min(
      devicePixelRatio,
      1.65,
      Math.sqrt(budget / Math.max(1, width * height)),
    )
    if (
      canvas.width !== Math.floor(width * density) ||
      canvas.height !== Math.floor(height * density)
    )
      renderer.setDrawingBufferSize(width, height, density)
  }
  scene.add(home.group)
  let inView = true
  let frame = 0,
    turn = orbit(),
    last = 0,
    position = progress()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function render(now: number) {
    frame = 0
    if (!active || !loaded || !inView) return
    if (resizePending) size()
    const target = progress()
    const elapsed = now - last
    if (elapsed > 34 && elapsed < 800 && budget > 350000 && Math.abs(position - target) > 0.001) {
      if (++slow === 8) {
        budget = Math.max(340000, budget * 0.7)
        size()
        slow = 0
      }
    } else slow = Math.max(0, slow - 1)
    const dt = Math.min(80, elapsed)
    last = now
    if (!presented || Math.abs(position - target) > 3) position = target
    else position += (target - position) * (1 - Math.exp(-dt * 0.036))
    if (Math.abs(position - target) < 0.0005 || reduced.matches) position = target
    else update()
    const t = Math.min(5, position)
    const walking = position > 5
    const knot = Math.max(0, position - 6)
    const joining = smooth(5, 6, position)
    lower.scale.y = smooth(3.95, 4.73, t)
    upper.scale.y = smooth(4.04, 4.85, t)
    lower.visible = lower.scale.y > 0.001 && knot < 26
    upper.visible = upper.scale.y > 0.001 && (knot < 6 || knot > 22)
    if (t < 1 || shadowStage < 1) {
      host.style.setProperty('--drawing', String(1 - smooth(0.2, 0.8, t)))
      host.parentElement?.style.setProperty('--stage-ink', t < 0.5 ? 'var(--ink)' : '#fffaf0')
    }
    if (t !== shadowStage) {
      home.build(t)
      syncBatches()
      shadowStage = t
      renderer.shadowMap.needsUpdate = t > 0.001
    }
    turn += (orbit() - turn) * (1 - Math.exp(-dt * 0.009))
    if (Math.abs(turn - orbit()) < 0.001 || reduced.matches) turn = orbit()
    else update()
    const lift = smooth(0, 1.44, t)
    const reveal = smooth(2.75, 5, t)
    const spin =
      lift *
      ((turn * Math.PI) / 2 - 0.8 + 0.335 * ease(t / 5) + 0.32 * Math.sin(Math.PI * ease(t / 5)))
    const ratio = width / Math.max(1, height)
    const elevation =
      1.5706 -
      lift * 0.73 -
      0.46 * smooth(1, 4, t) -
      0.18 * smooth(1.22, 2.04, t) * (1 - smooth(2.04, 2.87, t)) -
      0.32 * reveal +
      reveal * 0.142 * smooth(1.25, 0.68, ratio)
    const y = 2.65 * smooth(0.7, 4.7, t) + 0.95 * smooth(1.2, 2.1, t) * (1 - smooth(2.8, 4.16, t))
    const wide = ratio > 1.22
    const radius =
      (1 - 0.095 * smooth(1.15, 2, t) * (1 - smooth(2.45, 3.4, t))) *
      Math.max(
        (wide ? 41 : 52) + lift * 1.4 - reveal * 18,
        ((wide ? 48 : 32) + lift * 7 - reveal * (wide ? 10 : 11)) / ratio,
      )
    camera.aspect = ratio
    const shift = wide ? -width * (0.145 - 0.032 * reveal) : 0
    camera.setViewOffset(
      width,
      height,
      shift,
      wide ? height * 0.035 : -height * 0.105,
      width,
      height,
    )
    const shoreFade = smooth(0.35, 0.88, t)
    ocean.update(position, shoreFade)
    for (const material of terrain) {
      material.opacity = shoreFade
    }
    shore.position.y = -1.3 * (1 - smooth(0.26, 0.88, t))
    const reflection = smooth(4.52, 4.89, t) * (1 - smooth(5, 6, knot) + smooth(49, 50, knot))
    mirror.visible = reflection > 0
    ;(mirror.material as T.ShaderMaterial).uniforms.strength.value = reflection
    vanity.visible = (knot > 27 && knot < 32) || (knot > 42 && knot < 46)
    vanity.position.set(knot < 35 ? 5.38 : -5.38, 5.18, -7.995)
    shore.visible = shoreFade > 0
    fleet.visible = t > 1.3
    camera.fov = 42
    lights.illuminate(t, 1 - joining)
    sun.intensity = 2.45 - reveal * 1.33
    sky.intensity = 0.78 - reveal * 0.44
    horizon.material.opacity = smooth(0.26, 1, t)
    horizon.visible = horizon.material.opacity > 0 && !!env.image
    camera.position.set(
      Math.sin(spin) * radius * Math.cos(elevation),
      y + radius * Math.sin(elevation),
      Math.cos(spin) * radius * Math.cos(elevation),
    )
    camera.lookAt(0, y, 0)
    scene.environmentIntensity = 0.1 + smooth(0.2, 0.75, t) * 0.36 - reveal * 0.21
    camera.updateProjectionMatrix()
    if (walking) {
      const projection = 1 - joining
      const origin = camera.position.clone(),
        rotation = camera.quaternion.clone()
      travel(camera, knot)
      if (projection > 0) {
        camera.position.lerp(origin, projection)
        camera.quaternion.slerp(rotation, projection)
        camera.fov += (42 - camera.fov) * projection
        camera.setViewOffset(
          width,
          height,
          shift * projection,
          height * (wide ? 0.035 : -0.105) * projection,
          width,
          height,
        )
      }
      sun.intensity += joining * 0.46
      sky.intensity += joining * 0.25
      scene.environmentIntensity += joining * 0.18
    }
    if (host.style.getPropertyValue('--entering') !== String(joining))
      host.style.setProperty('--entering', String(joining))
    horizon.position.copy(camera.position)
    renderer.render(scene, camera)
    if (!presented) {
      presented = true
      onReady()
    }
  }
  function update() {
    if (active && loaded && !frame) frame = requestAnimationFrame(render)
  }
  const near = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting
      if (inView) update()
    },
    { rootMargin: '340px' },
  )
  near.observe(host)
  const resize = new ResizeObserver(() => {
    resizePending = true
    update()
  })
  resize.observe(host)
  return {
    update,
    dispose() {
      active = false
      near.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      scene.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose()
        if (obj instanceof T.Mesh || obj instanceof T.LineSegments) {
          obj.geometry.dispose()
          obj.material.normalMap?.dispose()
          obj.material.map?.dispose()
          obj.material.dispose()
        }
      })
      ocean.dispose()
      mirror.dispose()
      vanity.dispose()
      env.dispose()
      sun.shadow.dispose()
      canvas.removeEventListener('webglcontextlost', fail)
      canvas.remove()
      host.parentElement?.style.removeProperty('--stage-ink')
      renderer.dispose()
    },
  }
}
