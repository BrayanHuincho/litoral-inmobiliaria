import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { randomSource } from '../../core/math'
export type XYZ = [number, number, number]
export type Finish = ReturnType<typeof finishes>
export type Studio = ReturnType<typeof studio>
function textile() {
  const rng = randomSource(52)
  const data = new Uint8Array(256 * 256 * 4)
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      const shade = 211 + 25 * Math.sin(x * 1.57) * Math.cos(y * 1.57) + rng() * 32
      data.set([shade, shade, shade, 255], (x + 256 * y) * 4)
    }
  const tex = new T.DataTexture(data, 256, 256)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = tex.needsUpdate = true
  tex.repeat.set(3, 3)
  return tex
}
function contactMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(22,13,8,.85)')
  g.addColorStop(0.52, 'rgba(22,13,8,.5)')
  g.addColorStop(1, 'rgba(22,13,8,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}
export function finishes(wood: T.Texture, marble: T.Texture, art: T.Texture) {
  const weave = textile()
  const cloth = (color: number) =>
    new T.MeshStandardMaterial({
      color,
      map: weave,
      bumpMap: weave,
      bumpScale: 0.018,
      roughness: 0.95,
    })
  const metal = (color: number) =>
    new T.MeshStandardMaterial({ color, metalness: 0.82, roughness: 0.19, envMapIntensity: 2.6 })
  const matte = (color: number) => new T.MeshStandardMaterial({ color, roughness: 0.72 })
  return {
    print: new T.MeshStandardMaterial({
      map: art,
      emissiveMap: art,
      emissive: 0xffffff,
      emissiveIntensity: 0.31,
      roughness: 0.76,
    }),
    celadon: new T.MeshStandardMaterial({ color: 0x568b80, roughness: 0.22, map: marble }),
    ash: new T.MeshStandardMaterial({ map: wood, color: 0xffebcd, roughness: 0.58 }),
    oak: new T.MeshStandardMaterial({ map: wood, roughness: 0.5 }),
    alabaster: new T.MeshStandardMaterial({ map: marble, color: 0xfff6ea, roughness: 0.35 }),
    linen: cloth(0xfff9ec),
    clay: cloth(0xb0714f),
    moss: cloth(0x465d55),
    flax: cloth(0xe9cfac),
    rug: cloth(0xb29d82),
    china: new T.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.17 }),
    brass: metal(0xe1b077),
    steel: metal(0xd4d7d9),
    graphite: metal(0x3d3933),
    black: matte(0x141412),
    leaves: matte(0x5a6942),
    ochre: matte(0x9b5635),
    parchment: matte(0xe7d5b4),
    shade: new T.MeshStandardMaterial({
      color: 0xffe8c2,
      emissive: 0xffb564,
      emissiveIntensity: 0.69,
      map: weave,
      side: T.DoubleSide,
    }),
    led: new T.MeshBasicMaterial({ color: 0xffdfa5 }),
    contact: new T.MeshBasicMaterial({ map: contactMap(), transparent: true, depthWrite: false }),
    screen: new T.MeshStandardMaterial({
      color: 0x141a1c,
      roughness: 0.12,
      metalness: 0.55,
      envMapIntensity: 0.5,
    }),
    glass: new T.MeshStandardMaterial({
      color: 0x86a3a8,
      opacity: 0.18,
      transparent: true,
      depthWrite: false,
      metalness: 0.54,
      roughness: 0.07,
      side: T.DoubleSide,
    }),
  }
}
export function studio(root: T.Group, f: Finish) {
  function place(g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = !m.transparent
    root.add(mesh)
    return mesh
  }
  function box(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    return place(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
  }
  function disk(m: T.Material, x: number, y: number, z: number, r: number, h: number, b = r) {
    return place(new T.CylinderGeometry(r, b, h, 16), m, x, y, z)
  }
  function lathe(m: T.Material, x: number, y: number, z: number, profile: number[][], ratio = 1) {
    const mesh = place(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        32,
      ),
      m,
      x,
      y,
      z,
    )
    mesh.scale.z = ratio
    return mesh
  }
  function tube(m: T.Material, r: number, points: XYZ[]) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    return place(
      new T.TubeGeometry(curve, points.length === 2 ? 1 : points.length * 4, r, 10, false),
      m,
      0,
      0,
      0,
    )
  }
  function shadow(x: number, y: number, z: number, w: number, d: number) {
    const s = place(new T.PlaneGeometry(w, d), f.contact, x, y + 0.004, z)
    s.rotation.x = -Math.PI / 2
    return s
  }
  function cushion(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const g = new T.SphereGeometry(1, 24, 16)
    const pos = g.getAttribute('position')
    const round = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.46)
    for (let i = 0; i < pos.count; i++) {
      const u = round(pos.getX(i)),
        v = round(pos.getY(i)),
        q = round(pos.getZ(i))
      const seam =
        Math.sin(29 * u + v * 4) * 0.024 * Math.pow(Math.abs(v), 4) +
        0.019 * Math.sin(22 * v + u * 4) * u * u
      pos.setXYZ(i, u * w * 0.5, v * h * 0.5, q * d * 0.5 * (1 + seam - 0.24 * u * u * v * v))
    }
    g.computeVertexNormals()
    return place(g, m, x, y, z)
  }
  function pot(x: number, y: number, z: number, k = 1) {
    shadow(x, y, z, 0.39 * k, 0.38 * k)
    lathe(f.ochre, x, y, z, [
      [0, 0],
      [0.1, 0],
      [0.13, 0.12],
      [0.11, 0.21],
      [0.07, 0.25],
      [0.07, 0.265],
      [0.05, 0.264],
      [0.04, 0.18],
      [0, 0.18],
    ]).scale.setScalar(k)
    for (let i = 0; i < 13; i++) {
      const phi = i * 2.4,
        s = Math.sin(phi),
        c = Math.cos(phi)
      const stem = place(
        new T.SphereGeometry(1, 8, 6),
        f.leaves,
        x + 0.079 * s * k,
        y + (0.32 + 0.013 * (i % 4)) * k,
        z + 0.079 * c * k,
      )
      stem.scale.set(0.033 * k, (0.13 + i * 0.004) * k, 0.022 * k)
      stem.rotation.set(c * 0.86, 0, -s * 0.86)
    }
  }
  return { place, box, disk, lathe, tube, shadow, cushion, pot, f }
}
