import * as T from 'three'
import { freezeHouse } from '../batch'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { randomSource, smooth } from '../../core/math'
import { coastalGarden, promenade } from './garden'
import { coastDistance } from './ocean'
function sandHeight(x: number, z: number) {
  const d = coastDistance(x, z)
  const dunes = smooth(10, 22, Math.max(-z, x)) * smooth(-1, -6, d)
  const contour =
    0.63 * Math.cos(0.43 * x + 0.26 * z) +
    0.38 * Math.sin(0.38 * z - 0.5 * x) +
    0.18 * Math.sin(x + 0.8 * z)
  return (
    -0.45 -
    Math.max(0, d) * 0.245 +
    dunes * (0.67 + contour * 0.43) * smooth(1, 3, Math.abs(x - promenade(z))) +
    0.032 * Math.sin(3 * x + z) * Math.cos(z * 1.41)
  )
}
export function shoreline(map: T.Texture, normalMap: T.Texture) {
  const group = new T.Group(),
    random = randomSource(2345)
  const geom = new T.PlaneGeometry(64, 64, 122, 122).rotateX(-Math.PI / 2).translate(11, 0, -11)
  const attr = geom.getAttribute('position')
  const colors: number[] = []
  const sand = new T.Color(0xedd4ad),
    wet = new T.Color(0xa99577)
  const hills = new T.Color(0x778258)
  const stretch = (v: number) => v + 0.15 * Math.max(0, v - 20) ** 2
  for (let i = 0; i < attr.count; i++) {
    const x = stretch(attr.getX(i)),
      z = -stretch(-attr.getZ(i))
    attr.setX(i, x)
    attr.setZ(i, z)
    const d = coastDistance(x, z)
    const shade =
      0.87 + random() * 0.15 + 0.04 * Math.sin(x * 2.6 + z) + 0.04 * Math.sin(x * 0.65 - z * 1.34)
    const nearBase = smooth(8.88, 9.6, Math.max(Math.abs(x), Math.abs(z)))
    const tint = sand
      .clone()
      .lerp(wet, smooth(0.64, 1.75, d + 0.15 * Math.sin(x * 3 + z * 2)))
      .lerp(hills, smooth(9, 12.8, Math.max(x, -z) + 0.45 * Math.cos(z + x)) * smooth(0.2, -2.8, d))
      .multiplyScalar(shade * (0.5 + 0.5 * nearBase))
    colors.push(tint.r, tint.g, tint.b)
    attr.setY(i, sandHeight(x, z))
    geom.getAttribute('uv').setXY(i, x / 3, z / 3)
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geom.computeVertexNormals()
  const grain = new Uint8Array(256 * 256 * 4)
  const sandRand = randomSource(112)
  for (let i = 0; i < grain.length; i += 4) {
    const n = 244 - sandRand() ** 3 * 104
    grain.set([n, n, n, 255], i)
  }
  const dust = new T.DataTexture(grain, 256, 256)
  dust.wrapS = dust.wrapT = T.RepeatWrapping
  dust.minFilter = T.LinearMipmapLinearFilter
  dust.magFilter = T.LinearFilter
  dust.generateMipmaps = true
  dust.needsUpdate = true
  const beach = new T.Mesh(
    geom,
    new T.MeshStandardMaterial({
      vertexColors: true,
      map: dust,
      normalMap,
      normalScale: new T.Vector2(0.085, 0.085),
      roughness: 0.96,
    }),
  )
  beach.receiveShadow = true
  group.add(beach)
  const rockGeom = new T.IcosahedronGeometry(1, 1)
  const rockPoints = rockGeom.getAttribute('position')
  for (let i = 0; i < rockPoints.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(rockPoints, i)
    const r = 1 + 0.22 * Math.sin(v.x * 6 + v.y * 3) * Math.cos(v.z * 4 - v.y * 5)
    rockPoints.setXYZ(i, v.x * r, v.y * r, v.z * r)
  }
  rockGeom.computeVertexNormals()
  const rocks = new T.InstancedMesh(
    rockGeom,
    new T.MeshStandardMaterial({ map, normalMap, roughness: 0.94 }),
    210,
  )
  const transform = new T.Object3D()
  for (let j = 0; j < rocks.count; j++) {
    const front = j < 55
    const x = front ? 8.4 + random() * 6 : -10.1 - random() * 5.65
    const z = front ? 8 + random() * 6 : (j % 2 ? 9 : -4) - random() * 12
    const size = 0.08 + random() ** 3 * (front ? 0.8 : 1.1)
    transform.position.set(x, Math.max(-1.35, sandHeight(x, z)) - 0.11, z)
    transform.rotation.set(random() * 0.36, random() * 6, random() * 0.35)
    transform.scale.set(size * 1.55, size * (0.36 + random() * 0.32), size * 0.89)
    transform.updateMatrix()
    rocks.setMatrixAt(j, transform.matrix)
    rocks.setColorAt(j, new T.Color(0xc3d0db).multiplyScalar(0.5 + random() * 0.55))
  }
  rocks.castShadow = rocks.receiveShadow = true
  group.add(rocks)
  const blade = new T.ConeGeometry(0.047, 1, 3, 1, true).translate(0, 0.5, 0)
  const hedge = new T.InstancedMesh(blade, new T.MeshStandardMaterial({ roughness: 1 }), 6400)
  let count = 0
  for (let j = 0; j < 400; j++) {
    const back = j < 240
    const x = back ? random() * 32 - 10 : j % 3 ? 9.3 + random() * 10 : -9.25 - random() * 1.35
    const z = back ? -9.3 - random() * 12 : random() * 20 - 11
    if (coastDistance(x, z) > 0.3 || Math.abs(x - promenade(z)) < 1.33) continue
    const size = (back ? 0.26 : 0.17) + random() * (back ? 0.69 : 0.41)
    const tint = new T.Color().setHSL(0.17 + random() * 0.063, 0.29, 0.12 + random() * 0.16)
    for (let k = 0; k < 16; k++) {
      const u = x + random() * 0.33,
        v = z + random() * 0.33
      transform.position.set(u, sandHeight(u, v) - 0.04, v)
      transform.rotation.set(random() - 0.5, random() * 6, random() * 1.55 - 0.78)
      transform.scale.setScalar(size * (0.5 + random()))
      transform.updateMatrix()
      hedge.setMatrixAt(count, transform.matrix)
      hedge.setColorAt(count++, tint.clone().multiplyScalar(0.6 + random() * 0.8))
    }
  }
  hedge.count = count
  hedge.receiveShadow = true
  group.add(hedge, coastalGarden(sandHeight))
  return group
}
export function pool(lite = false) {
  const mirror = new Reflector(new T.PlaneGeometry(12, 4), {
    textureWidth: lite ? 256 : 512,
    textureHeight: lite ? 160 : 320,
    multisample: 0,
    clipBias: 0.002,
    color: 0xabc8d0,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.set(-2, -0.008, 6)
  const mat = mirror.material as T.ShaderMaterial
  mat.fragmentShader = mat.fragmentShader.replace(
    'vec4 base = texture2DProj( tDiffuse, vUv );',
    `
    vec2 p = vUv.xy / vUv.w;
    float bend=sin(213.0*p.y+sin(45.0*p.x))*sin(113.0*p.y+p.x*23.0)+0.47*sin(449.0*p.y+cos(p.x*59.0));
    vec4 base = texture2D(tDiffuse,p+vec2(0.0007,0.0028)*bend);
    base.rgb=base.rgb*.72+vec3(.013,.048,.053)+bend*.006;
 `,
  )
  mat.transparent = true
  mat.uniforms.strength = { value: 0 }
  mat.fragmentShader =
    'uniform float strength;\n' +
    mat.fragmentShader.replace(
      'blendOverlay( base.rgb, color ), 1.0',
      'blendOverlay( base.rgb, color ), strength',
    )
  return mirror
}
export function lighting() {
  const rig = new T.Group()
  const fixtures = new T.Group()
  const fixture = new T.MeshBasicMaterial({ color: 0xffe5b7 })
  const rim = new T.MeshStandardMaterial({ color: 0x48362b, metalness: 0.56, roughness: 0.36 })
  const housing = new T.CylinderGeometry(0.079, 0.079, 0.025, 20)
  const bulb = new T.CylinderGeometry(0.055, 0.055, 0.01, 20)
  for (const y of [3.035, 6.39]) {
    for (const x of [-7, -4.7, -2.3, 0, 2.3, 4.7, 7]) {
      const lamp = new T.Mesh(bulb, fixture),
        frame = new T.Mesh(housing, rim)
      frame.position.set(x, y, 2.58)
      lamp.position.set(x, y - 0.014, 2.58)
      fixtures.add(frame, lamp)
    }
  }
  const glow = document.createElement('canvas')
  glow.width = glow.height = 96
  const ctx = glow.getContext('2d')!
  const radial = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  radial.addColorStop(0, 'rgba(255,189,112,.73)')
  radial.addColorStop(0.37, 'rgba(255,179,96,.28)')
  radial.addColorStop(1, 'rgba(255,157,53,0)')
  ctx.fillStyle = radial
  ctx.fillRect(0, 0, 96, 96)
  const softLight = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: new T.CanvasTexture(glow),
    blending: T.AdditiveBlending,
  })
  const patch = new T.PlaneGeometry(1, 1)
  function spill(x: number, y: number, z: number, w: number, h: number, tilt = 0) {
    const area = new T.Mesh(patch, softLight)
    area.position.set(x, y, z)
    area.rotation.x = tilt
    area.scale.set(w, h, 1)
    fixtures.add(area)
  }
  for (const center of [-5, 0, 5.5]) {
    for (const side of [-1, 1]) spill(center + side * 1.37, 4.54, -2.448, 0.95, 1.14)
  }
  for (const center of [-5.38, 5.38]) {
    for (const side of [-1, 1]) spill(center + side * 1.29, 5.19, -8.09, 0.84, 2.42)
  }
  for (const x of [-6.638, -1.362, 2.97, 5.03])
    spill(x, x < 0 ? 3.042 : 3.09, -2.1, 2.3, 2.3, Math.PI / 2)
  for (const x of [-7, -4.7, -2.3, 0, 2.3, 4.7, 7]) spill(x, 0.007, 2.61, 2.5, 2.5, -Math.PI / 2)
  spill(-5.73, 2.62, -7.79, 2.8, 1.68)
  spill(-4.92, 0.842, -6.8, 0.88, 0.88, -Math.PI / 2)
  for (const x of [-5.38, 5.38]) spill(x, 5.941, -8.084, 4.34, 1.49)
  const housings = freezeHouse(fixtures)
  rig.add(housings)
  const sources = [
    [-4, 2.27, -0.9, 10],
    [4, 2.38, -1.35, 9],
    [3.42, 2.32, -5.71, 8],
    [-5.25, 2.3, -5.8, 6],
    [0.75, 5.41, -4.75, 6],
    [-5, 5.77, -0.92, 6],
    [0, 5.77, -0.92, 6],
    [5.5, 5.77, -0.92, 6],
    [-5.38, 5.88, -6.38, 8],
    [5.38, 5.88, -6.38, 8],
  ].map(([x, y, z, power]) => {
    const light = new T.PointLight(0xffd296, 0, 3.65, 2)
    light.position.set(x, y, z)
    rig.add(light)
    return { light, power }
  })
  return {
    rig,
    illuminate(t: number, outside: number) {
      const strength = smooth(3.96, 4.86, t)
      housings.visible = strength > 0.001
      softLight.opacity = strength * 0.52
      fixture.color.set(0xffe5b7).multiplyScalar(strength)
      for (const { light, power } of sources)
        light.intensity = strength * power * (1 + 0.5 * outside)
    },
  }
}
