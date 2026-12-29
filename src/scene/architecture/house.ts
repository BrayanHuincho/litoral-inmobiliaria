import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { freezeHouse } from '../batch'
import { survey } from './guides'
import { draft } from './drafting'
import { olive, finish } from '../environment/landscape'
import { smooth } from '../../core/math'
export function createHouse(marble: T.Texture, wood: T.Texture) {
  const group = new T.Group()
  const cube = new T.BoxGeometry()
  const cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.13)
  const stone = new T.MeshStandardMaterial({
    color: 0xfffafa,
    roughness: 0.42,
    map: marble,
  })
  stone.bumpMap = stone.map
  stone.bumpScale = 0.002
  const floor = new T.MeshStandardMaterial({ color: 0xefe5d3, map: finish('tile') })
  const oak = new T.MeshStandardMaterial({ color: 0xffffff, map: wood, roughness: 0.48 })
  const dark = new T.MeshStandardMaterial({ color: 0x292522 })
  const linen = new T.MeshStandardMaterial({ color: 0xf7eee0 })
  const water = new T.MeshStandardMaterial({
    color: 0x589d9c,
    map: finish('water'),
    roughness: 0.12,
    metalness: 0.18,
  })
  const glass = new T.MeshStandardMaterial({
    color: 0xa7c1cd,
    roughness: 0.07,
    metalness: 0.81,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  })
  const actions: ((t: number) => void)[] = []
  function box(
    material: T.Material,
    start: number,
    duration: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    motion: 'rise' | 'span' | 'reach' | 'land' = 'rise',
  ) {
    const part = new T.Mesh(material === linen ? cushion : cube, material)
    if (material === stone || material === oak) {
      const geometry = cube.clone()
      const uv = geometry.getAttribute('uv')
      const normals = geometry.getAttribute('normal')
      for (let i = 0; i < uv.count; i++) {
        const u = normals.getX(i) ? d : w
        const v = normals.getY(i) ? d : h
        if (material === stone) {
          const pos = geometry.getAttribute('position')
          const along = normals.getX(i) ? z + pos.getZ(i) * d : x + pos.getX(i) * w
          const up = normals.getY(i) ? z + pos.getZ(i) * d : y + h * (0.5 + pos.getY(i))
          uv.setXY(i, along / 3.8, up / 3.8)
        } else uv.setXY(i, (uv.getX(i) * u + x) / 2.6, (uv.getY(i) * v + y) / 2.6)
      }
      part.geometry = geometry
    }
    part.castShadow = material !== glass
    part.receiveShadow = true
    group.add(part)
    actions.push((t) => {
      const k = smooth(start, start + duration, t)
      part.visible = k > 0.001
      const dx = motion === 'span' ? w * k : w
      const dy = motion === 'rise' ? h * k : h
      const dz = motion === 'reach' ? d * k : d
      const lift = motion === 'land' ? (1 - k) * 1.65 : 0
      part.scale.set(dx, dy, dz)
      if (motion === 'land') part.scale.multiplyScalar(smooth(0, 0.28, k))
      part.position.set(x + (dx - w) / 2, y + dy / 2 + lift, z + (dz - d) / 2)
    })
    return part
  }
  const plan = draft()
  group.add(plan.layer)
  actions.push(plan.fade, survey(group))
  const pencil = new T.LineBasicMaterial({ color: 0x6a7065, transparent: true })
  const vertices: number[] = []
  function line(x: number, z: number, u: number, v: number) {
    vertices.push(x, 0.038, z, u, 0.038, v)
  }
  function outline(x: number, z: number, w: number, d: number) {
    line(x, z, x + w, z)
    line(x + w, z, x + w, z + d)
    line(x + w, z + d, x, z + d)
    line(x, z + d, x, z)
  }
  outline(-9, -9, 18, 18)
  outline(-8, -8, 16, 10)
  outline(-7.8, -7.8, 15.6, 9.6)
  outline(-8, 4, 12, 4)
  outline(-8, -8, 5, 4)
  outline(-3, -8, 4, 4)
  outline(1, -8, 7, 4)
  outline(2, -5, 4, 0.7)
  outline(2, -2.6, 3.6, 1.4)
  outline(-6, -2.7, 4, 1.1)
  outline(-5.3, -1, 2.6, 0.85)
  outline(5, 4, 1, 2.4)
  outline(6.5, 4, 1, 2.4)
  for (const x of [-2.15, 0.15])
    for (let i = 0; i <= 9; i++) line(x - 0.68, -4.18 - i * 0.264, x + 0.68, -4.18 - i * 0.264)
  for (const z of [-8, 2, 8]) {
    line(-10.3, z, -8, z)
    line(-10.3, z + 0.25, -9.8, z - 0.25)
  }
  for (const x of [-8, -3, 1, 8]) {
    line(x, -10.2, x, -8)
    line(x - 0.24, -9.66, x + 0.24, -10.14)
  }
  line(-10, -8, -10, 8)
  line(-8, -9.9, 8, -9.9)
  const drawing = new T.BufferGeometry()
  drawing.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  const ink = new T.LineSegments(drawing, pencil)
  group.add(ink)
  actions.push((t) => {
    pencil.opacity = 1 - smooth(0.38, 1.48, t)
    ink.visible = t < 1.48
  })
  box(stone, 0.06, 0.52, 0, -0.5, 0, 17.99, 0.379, 17.99)
  for (let i = 0; i < 8; i++) {
    const slab = box(
      floor,
      0.37 + i * 0.043,
      0.31,
      0,
      -0.12,
      -9 + ((i + 0.5) * 13) / 8,
      18,
      0.12,
      13 / 8,
      'span',
    )
    slab.geometry = cube.clone()
    const uv = slab.geometry.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setY(j, (uv.getY(j) + 7 - i) / 8)
  }
  box(stone, 0.4, 0.56, 6.5, -0.12, 6, 5, 0.12, 4)
  box(stone, 0.4, 0.56, -8.5, -0.12, 6, 1, 0.12, 4)
  box(stone, 0.4, 0.56, 0, -0.12, 8.5, 18, 0.12, 1)
  const mosaic = new T.MeshStandardMaterial({
    color: 0x619899,
    roughness: 0.44,
    map: finish('tile'),
  })
  box(mosaic, 0.8, 0.36, -2, -0.12, 6, 12, 0.023, 4, 'span')
  for (let i = 0; i < 16; i++) {
    for (const side of [-1, 1]) {
      box(stone, 0.78 + 0.016 * i, 0.18, -7.625 + i * 0.75, 0, 6 + side * 2.14, 0.746, 0.032, 0.277)
    }
  }
  for (const x of [-8.14, 4.14]) box(stone, 1.04, 0.19, x, 0, 6, 0.27, 0.032, 4, 'reach')
  box(water, 3.98, 0.55, -2, -0.096, 6, 12, 0.075, 4, 'span')
  for (let i = 0; i < 3; i++)
    box(stone, 0.55 + i * 0.08, 0.25, 0, -0.5, 9.2 + i * 0.4, 7, 0.4 - i * 0.14, 0.4)
  for (const x of [-7.8, -3, 1, 7.8])
    for (const z of [-7.8, -4, 1.8]) box(dark, 1 + (x + 8) * 0.014, 0.6, x, 0, z, 0.18, 3.1, 0.18)
  for (const [i, x] of [-7.8, -3, 1, 7.8].entries()) {
    for (const z of [-7.8, -4, 1.8]) {
      box(dark, 0.84 + i * 0.049, 0.16, x, 0, z, 0.34, 0.055, 0.34)
      box(dark, 1.46 + i * 0.05, 0.18, x, 2.86, z, 0.28, 0.24, 0.28)
    }
    box(dark, 1.54 + i * 0.058, 0.29, x, 2.908, -3.03, 0.118, 0.19, 9.9, 'reach')
    box(dark, 1.59 + i * 0.058, 0.27, x, 2.9, -3.03, 0.209, 0.028, 9.9, 'reach')
  }
  for (const [i, z] of [-7.8, -4, 1.8].entries()) {
    box(dark, 1.56 + i * 0.066, 0.286, 0, 2.94, z, 15.88, 0.153, 0.144, 'span')
    box(dark, 1.61 + i * 0.066, 0.286, 0, 2.93, z, 15.88, 0.022, 0.213, 'span')
  }
  for (let i = 0; i < 14; i++)
    box(oak, 1.745 + i * 0.017, 0.157, -7.28 + i * 1.12, 3.01, -0.98, 0.066, 0.084, 5.78, 'reach')
  for (let i = 0; i < 8; i++) box(stone, 1.19 + 0.04 * i, 0.49, -7 + 2 * i, 0, -7.9, 2, 3.1, 0.2)
  for (const x of [-7.9, -3, 1, 7.9])
    box(stone, 1.29 + (x + 8) * 0.011, 0.49, x, 0, -6, 0.2, 3.1, 4)
  box(oak, 1.44, 0.72, -5.97, 0, -4, 4.06, 3.1, 0.2)
  const glow = new T.MeshBasicMaterial({ color: 0xffdd9b })
  const tread = 0.264,
    rise = 0.175,
    startZ = -4.18,
    turnZ = startZ - 9 * tread
  for (const upper of [false, true]) {
    for (let i = 0; i < 9; i++) {
      const n = i + (upper ? 10 : 0),
        x = upper ? 0.15 : -2.15
      const z = startZ - (upper ? 8.5 - i : i + 0.5) * tread
      const top = (n + 1) * rise
      const t = 1.28 + n * 0.033
      box(oak, t, 0.22, x, upper ? top - 0.218 : 0, z, 1.36, upper ? 0.218 : top, tread)
      box(floor, t + 0.06, 0.19, x, top, z, 1.364, 0.021, tread)
      box(
        glow,
        4.05 + 0.014 * n,
        0.43,
        x,
        top - 0.021,
        z + (upper ? -1 : 1) * 0.133,
        1.235,
        0.014,
        0.008,
        'span',
      )
    }
  }
  box(oak, 1.578, 0.25, -1, 0, turnZ - 0.522, 3.66, 1.75, 1.044)
  box(floor, 1.61, 0.28, -1, 1.75, turnZ - 0.522, 3.66, 0.021, 1.044)
  for (let j = 0; j < 8; j++) {
    const x = -8.5 + ((j + 0.5) * 17) / 8
    box(stone, 2.01 + 0.041 * j, 0.224, x, 3.1, -0.34, 17 / 8, 0.4, 7.68, 'land')
  }
  box(stone, 1.94, 0.275, 0, 3.1, -8.05, 17, 0.4, 0.9, 'span')
  box(stone, 2, 0.28, -5.67, 3.1, -5.89, 5.66, 0.4, 3.42, 'span')
  box(stone, 2.08, 0.28, 4.67, 3.1, -5.89, 7.66, 0.4, 3.42, 'span')
  box(oak, 2.36, 0.23, 0, 3.045, 2.68, 16.5, 0.05, 1.6)
  for (const x of [-8.24, 8.24]) box(stone, x < 0 ? 2.31 : 2.52, 0.43, x, 3.5, -2.5, 0.52, 2.95, 12)
  box(stone, 2.39, 0.63, 0, 3.5, -8.3, 16, 2.95, 0.4)
  for (const x of [-2.1, 3.1]) box(stone, 2.56 + x * 0.035, 0.37, x, 3.5, -0.23, 0.15, 2.95, 4.46)
  for (let i = 0; i < 8; i++) {
    box(
      stone,
      3.03 + i * 0.034,
      0.246,
      -8.5 + ((i + 0.5) * 17) / 8,
      6.45,
      -2.5,
      17 / 8,
      0.44,
      12,
      'land',
    )
  }
  box(oak, 3.28, 0.18, 0, 6.4, 2.7, 16, 0.05, 1.6)
  box(floor, 3.41, 0.24, 0, 6.89, -2.55, 16.5, 0.055, 11.45, 'span')
  for (const z of [-8.4, 3.4]) box(stone, 3.39, 0.22, 0, 6.89, z, 17, 0.22, 0.2)
  for (const x of [-8.4, 8.4]) box(stone, 3.39, 0.22, x, 6.89, -2.5, 0.2, 0.22, 11.6)
  for (let i = 0; i < 4; i++) {
    box(dark, 3.8, 0.34, -6 + i * 1.5, 6.95, -6.2, 1.34, 0.09, 2.7)
    box(glass, 3.83, 0.34, -6 + i * 1.5, 7.04, -6.2, 1.28, 0.036, 2.64)
  }
  for (const y of [0, 3.5]) {
    const h = y ? 2.95 : 3.1
    for (let i = 0; i < 10; i++) {
      const x = -8 + i * 1.6
      if ((!y && (i === 4 || i === 5)) || (y && i === 2)) continue
      box(glass, 3.42 + i * 0.032, 0.54, x + 0.8, y, 2, 1.58, h, 0.035)
      box(dark, 3.37 + i * 0.032, 0.56, x, y, 2, 0.06, h, 0.09)
    }
  }
  for (const x of [-7.95, 7.95]) {
    box(glass, 3.48, 0.55, x, 0, -1, 0.035, 3.1, 6)
    for (let i = 0; i < 4; i++) box(dark, 3.46, 0.5, x, 0, 2 - i * 1.5, 0.09, 3.1, 0.065)
  }
  for (let i = 0; i < 48; i++)
    box(oak, 3.56 + i * 0.011, 0.48, -2.05 + i * 0.161, 3.5, 3.21, 0.077, 2.95, 0.26)
  box(glass, 3.74, 0.53, -5, 3.5, 3.34, 5.95, 1.05, 0.04)
  box(dark, 4.12, 0.22, -5, 4.55, 3.34, 5.95, 0.035, 0.045)
  for (const y of [0, 3.5]) {
    box(dark, 3.32, 0.45, 0, y + 0.004, 2, 16, 0.008, 0.147, 'span')
    box(dark, 3.64, 0.45, 0, y + (y ? 2.88 : 3.012), 2, 16, 0.044, 0.134, 'span')
  }
  for (let i = 0; i < 20; i++) {
    box(oak, 3.94 + i * 0.023, 0.26, 6.52, 0.005, 4.125 + i * 0.247, 4.67, 0.048, 0.241, 'span')
  }
  for (const z of [3.49, 3.38]) box(dark, 3.6, 0.45, 0, 3.49, z, 16.9, 0.018, 0.018)
  for (const x of [5.5, 7]) {
    box(oak, 4.3, 0.49, x, 0, 5.2, 1, 0.18, 2.4)
    box(linen, 4.44, 0.45, x, 0.41, 4.46, 0.96, 0.2, 0.99).rotation.x = 0.53
    box(linen, 4.51, 0.41, x, 0.18, 5.2, 0.96, 0.16, 2.35)
  }
  for (const x of [-7.65, -2.65, 6, 7.65]) {
    for (let n = 0; n < 8; n++) {
      const curtain = box(
        linen,
        3.94 + n * 0.012,
        0.72,
        x + n * 0.078,
        3.5,
        1.76 + Math.sin(n * 2.6) * 0.055,
        0.11,
        2.91,
        0.092,
      )
      curtain.rotation.y = 0.18 * Math.sin(n)
    }
  }
  const furnishing = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => box(m, 4.26, 0.6, x, y, z, w, h, d)
  for (const y of [1.18, 1.74, 2.3]) furnishing(oak, -7.56, y, -5.84, 0.48, 0.05, 3.1)
  furnishing(glass, -1.69, 3.5, -4.15, 2.3, 1.03, 0.035)
  furnishing(oak, -1.69, 4.53, -4.15, 2.34, 0.045, 0.06)
  for (const x of [-2.82, -0.56]) furnishing(dark, x, 3.5, -4.15, 0.04, 1.04, 0.04)
  for (const side of [-1, 1]) {
    const x = side * 5.58
    box(stone, 2.52 + side * 0.065, 0.34, side * 3.05, 3.5, -6.48, 0.12, 2.95, 3.14)
    box(oak, 2.62 + side * 0.05, 0.34, x + side * 0.75, 3.5, -4.92, 3.3, 2.95, 0.12)
    furnishing(stone, x, 3.5, -6.56, 4.88, 0.025, 3.05)
  }
  for (const x of [-5, 0, 5.5]) {
    box(oak, 2.68 + x * 0.013, 0.32, x, 3.5, -2.53, 3.3, 2.94, 0.14)
    furnishing(glow, x, 4.74, -2.44, 2.9, 0.018, 0.016)
  }
  const bronze = new T.MeshStandardMaterial({ color: 0x866046, metalness: 0.64, roughness: 0.31 })
  for (const y of [3.13, 6.5]) {
    box(bronze, 3.57, 0.52, 0, y, 3.512, 17, 0.039, 0.027, 'span')
    box(glow, 4.23, 0.55, 0, y - 0.019, 3.508, 16.88, 0.012, 0.012, 'span')
    for (const side of [-1, 1]) {
      box(bronze, 3.42, 0.43, 8.506 * side, y, -2.49, 0.024, 0.041, 12, 'reach')
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      box(oak, 3.72 + j * 0.041, 0.52, 8.54 * side, 3.527, -7.94 + j * 0.115, 0.095, 2.89, 0.061)
    box(bronze, 3.66, 0.63, side * 8.075, 3.51, 3.518, 0.032, 2.94, 0.029)
    box(glow, 4.31, 0.52, side * 8.104, 3.58, 3.514, 0.014, 2.81, 0.017)
    for (const z of [-6.49, -4.49, -2.49, -0.49, 1.51])
      box(bronze, 3.55, 0.7, side * 8.503, 3.51, z, 0.012, 2.931, 0.016)
  }
  const tree = freezeHouse(olive())
  tree.name = 'olive'
  tree.position.set(8.21, 0.39, 6.94)
  group.add(tree)
  box(stone, 4.25, 0.48, 8.21, 0, 6.94, 1.23, 0.39, 1.48)
  box(bronze, 4.32, 0.41, 8.21, 0.39, 6.94, 1.15, 0.022, 1.39)
  box(oak, 4.35, 0.39, 8.21, 0.412, 6.94, 1.08, 0.01, 1.32)
  actions.push((t) => {
    tree.scale.setScalar(smooth(4.45, 5, t))
    tree.visible = t > 4.45
  })
  return {
    group,
    build(t: number) {
      for (const action of actions) action(t)
    },
  }
}
