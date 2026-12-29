import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { randomSource } from '../../core/math'
import { coastDistance } from './ocean'
export const promenade = (z: number) => 13.16 + Math.sin(z * 0.205) * 1.62
function frond() {
  const points: number[] = []
  const point = (u: number, side: number) => {
    const breadth = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.7)
    points.push(
      2.48 * u + 0.28 * side ** 2 * breadth,
      1.03 * Math.sin(u * 2.96) - 0.49 * u - 0.27 * side ** 2 * breadth,
      0.44 * side * breadth,
    )
  }
  for (let i = 0; i < 16; i++) {
    for (const s of [-1, 1]) {
      point(i / 16, 0)
      point((i + 0.75) / 16, s)
      point((i + 1) / 16, 0)
      point(i / 16, 0)
      point(i / 16, s)
      point((i + 0.75) / 16, s)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.computeVertexNormals()
  return g
}
function foliage() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const rng = randomSource(711)
  for (let i = 0; i < 160; i++) {
    const a = rng() * 6.283,
      r = Math.sqrt(rng()) * 98
    const x = 128 + Math.cos(a) * r,
      y = 128 + Math.sin(a) * r,
      light = 0.94 - y * 0.00155 + rng() * 0.31
    for (let j = 0; j < 45; j++) {
      const angle = rng() * 6.283,
        d = Math.sqrt(rng()) * 21
      const c = Math.min(255, Math.round((115 + j * 2.2 + 51 * rng()) * light))
      ctx.fillStyle = 'rgb(' + c + ',' + c + ',' + c + ')'
      ctx.beginPath()
      ctx.ellipse(
        x + Math.cos(angle) * d,
        y + Math.sin(angle) * d,
        2.8,
        6.4,
        angle - 0.66,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }
  const map = new T.CanvasTexture(canvas)
  const planes = [0, 1, 2, 3].map((i) =>
    new T.PlaneGeometry(2.53, 2.6)
      .rotateX(-0.36)
      .translate(0, 0, 0.15)
      .rotateY((i * Math.PI) / 2),
  )
  planes.push(new T.PlaneGeometry(2.31, 2.31).rotateX(-Math.PI / 2).translate(0, 0.4, 0))
  const geometry = mergeGeometries(planes)
  const n = geometry.getAttribute('normal')
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0)
  return { geometry, map }
}
export function coastalGarden(height: (x: number, z: number) => number) {
  const group = new T.Group(),
    rand = randomSource(897),
    m = new T.Object3D()
  const shade = new T.Color()
  const leaf = foliage()
  function batch(geometry: T.BufferGeometry, count: number, double = false) {
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshLambertMaterial({
        map: geometry === leaf.geometry ? leaf.map : null,
        alphaTest: geometry === leaf.geometry ? 0.38 : 0,
        side: double ? T.DoubleSide : T.FrontSide,
      }),
      count,
    )
    mesh.material.forceSinglePass = true
    mesh.count = 0
    mesh.receiveShadow = true
    mesh.layers.set(1)
    group.add(mesh)
    return (
      color: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      yaw = 0,
      lean = 0,
    ) => {
      m.position.set(x, y, z)
      m.rotation.set(0, yaw, lean, 'YXZ')
      m.scale.set(w, h, d)
      m.updateMatrix()
      mesh.setMatrixAt(mesh.count, m.matrix)
      mesh.setColorAt(mesh.count++, shade.set(color).multiplyScalar(0.72 + rand() * 0.4))
    }
  }
  const trunk = batch(new T.CylinderGeometry(0.115, 0.215, 1, 8, 1, true), 240)
  const bush = batch(leaf.geometry, 4900)
  const fronds = batch(frond(), 400, true)
  const stone = batch(new T.BoxGeometry(), 80)
  const tree = batch(leaf.geometry, 200)
  const palette = [0x50653f, 0x394e36, 0x67784b, 0x899462, 0x425f45]
  const green = () => palette[Math.floor(rand() * palette.length)]
  function planting(x: number, z: number, r: number, y = height(x, z)) {
    const tint = green()
    for (let j = 0; j < 5; j++) {
      const a = j * 2.4,
        size = r * (0.38 + rand() * 0.41)
      bush(
        tint,
        x + Math.sin(a) * r * 0.54,
        y + r * 0.31,
        z + Math.cos(a) * r * 0.54,
        size,
        size * (0.67 + rand() * 0.61),
        size,
        a,
      )
    }
  }
  for (let i = 0; i < 530; i++) {
    const x = rand() * 50 - 10,
      z = rand() * 60 - 48
    if (Math.max(x, -z) < 10 || coastDistance(x, z) > -1.7 || Math.abs(x - promenade(z)) < 2.2)
      continue
    const r = 0.39 + rand() * Math.min(2.36, Math.max(x, -z) * 0.071)
    planting(x, z, r)
    if (i % 5 === 0 && Math.max(x, -z) > 14) {
      const h = 2.24 + rand() * 3.85,
        y = height(x, z)
      trunk(0x715340, x, y + h * 0.45, z, 1, h, 1)
      if (rand() < 0.52) {
        tree(0x2e4c3b, x, y + h * 0.68, z, h * 0.125, h * 0.61, h * 0.12, rand() * 6, 0.043)
      } else {
        planting(x, z, h * 0.37, y + h * 0.69)
      }
    }
  }
  for (let i = 0; i < 62; i++) {
    const z = 8 - i * 0.58,
      x = promenade(z)
    stone(
      0xe7d5ae,
      x,
      height(x, z) - 0.21,
      z,
      1.93,
      0.62,
      0.52,
      -Math.atan(0.332 * Math.cos(z * 0.205)),
    )
    for (const side of [-1, 1]) planting(x + side * (1.58 + rand() * 0.49), z, 0.45 + rand() * 0.48)
  }
  for (let j = 0; j < 64; j++) {
    const x = j < 32 ? 9.68 + rand() * 0.46 : -8.6 + (j - 32) * 0.57,
      z = j < 32 ? 7.8 - j * 0.55 : -9.7 - rand() * 0.49
    if (Math.abs(x - promenade(z)) > 1.55) planting(x, z, 0.54 + rand() * 0.57)
  }
  const palms = [
    [11, -2, 4.9],
    [10.9, -7, 3.4],
    [16, 4, 4.5],
    [-6, -11, 4.8],
    [2, -13, 5.2],
    [4, -13.6, 3.7],
    [9, -17, 4.3],
    [19, -8, 6.7],
    [21, -21, 5.4],
    [2, -24, 4.8],
    [15, 9, 3.1],
  ]
  for (const [x, z, h] of palms) {
    const y = height(x, z),
      a = rand() * 6.28,
      lean = 0.08 + rand() * 0.13,
      dx = -Math.cos(a) * Math.sin(lean) * h,
      dz = Math.sin(a) * Math.sin(lean) * h,
      dy = Math.cos(lean) * h
    trunk(0x816144, x + dx / 2, y + dy / 2 - 0.09, z + dz / 2, 0.9, h + 0.2, 0.9, a, lean)
    for (let j = 0; j < 17; j++) {
      const s = (0.63 + rand() * 0.33) * Math.min(1, h / 4.4)
      fronds(
        j < 8 ? 0x345936 : 0x718746,
        x + dx,
        y + dy,
        z + dz,
        s,
        s,
        s,
        a + j * 2.4,
        -0.59 + j * 0.081,
      )
    }
  }
  return group
}
