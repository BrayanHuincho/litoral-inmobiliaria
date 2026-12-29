import * as T from 'three'
import { randomSource } from '../../core/math'
export function olive() {
  const tree = new T.Group(),
    rand = randomSource(174),
    up = new T.Vector3(0, 1, 0)
  const wood = new T.MeshStandardMaterial({ color: 0x654631, roughness: 0.93 })
  function branch(a: T.Vector3, b: T.Vector3, start: number, end: number) {
    const axis = b.clone().sub(a)
    const segment = new T.Mesh(new T.CylinderGeometry(end, start, axis.length() + 0.045, 9), wood)
    segment.position.lerpVectors(a, b, 0.5)
    segment.quaternion.setFromUnitVectors(up, axis.normalize())
    tree.add(segment)
  }
  const leaf = new T.BufferGeometry()
  leaf.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, 0, -0.029, 0.027, 0.072, 0, 0.01, 0.085, 0.029, 0.027, 0.072, 0, 0.064, 0.18],
      3,
    ),
  )
  leaf.setIndex([0, 1, 2, 2, 1, 4, 0, 2, 3, 3, 2, 4])
  leaf.computeVertexNormals()
  const leaves = new T.InstancedMesh(
    leaf,
    new T.MeshLambertMaterial({ side: T.DoubleSide }),
    9 * 5 * 112,
  )
  leaves.castShadow = leaves.receiveShadow = true
  tree.add(leaves)
  const placement = new T.Object3D(),
    tint = new T.Color(),
    silver = new T.Color(0xb3bd83)
  let index = 0
  const base = new T.Vector3(0, -0.04, 0),
    bend = new T.Vector3(0.18, 0.73, 0.06),
    fork = new T.Vector3(0.07, 1.32, 0.04)
  branch(base, bend, 0.244, 0.155)
  branch(bend, fork, 0.17, 0.13)
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4
    const radius = 0.78 + rand() * 0.95
    const tip = new T.Vector3(
      Math.cos(angle) * radius + 0.21,
      2.04 + (1.76 - radius) * 1.38 + rand() * 0.51,
      Math.sin(angle) * radius,
    )
    const elbow = tip.clone().lerp(i % 3 === 0 ? bend : fork, 0.52)
    elbow.y -= 0.16 * rand()
    branch(i % 3 === 0 ? bend : fork, elbow, 0.088, 0.06)
    branch(elbow, tip, 0.061, 0.026)
    for (let j = 0; j < 5; j++) {
      const a = angle + j * 2.4
      const center = tip
        .clone()
        .add(new T.Vector3(Math.cos(a) * 0.45, rand() * 0.56, Math.sin(a) * 0.47))
      branch(tip, center, 0.028, 0.008)
      for (let k = 0; k < 112; k++) {
        const theta = rand() * Math.PI * 2,
          r = Math.sqrt(rand()),
          h = (rand() - 0.43) * Math.sqrt(1 - r * r)
        placement.position.set(
          center.x + Math.cos(theta) * r * 0.62,
          center.y + h * 0.74,
          center.z + Math.sin(theta) * r * 0.55,
        )
        placement.rotation.set(0.58 - h * 2.5 - rand(), theta, rand() * 2 - 0.9)
        placement.scale.setScalar(0.68 + rand() * 0.81)
        placement.updateMatrix()
        leaves.setMatrixAt(index, placement.matrix)
        tint.set(0x36472b).lerp(silver, Math.min(1, Math.max(0, h * 0.72 + rand() * 0.54)))
        leaves.setColorAt(index++, tint)
      }
    }
  }
  return tree
}
export function finish(kind: 'stone' | 'wood' | 'water' | 'tile') {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 512
  const ctx = surface.getContext('2d')!
  const random = randomSource(8749)
  const pixels = ctx.createImageData(512, 512)
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const idx = (y * 512 + x) * 4
      const veins = Math.sin(
        0.24 * y + 0.3 * Math.sin(x * 0.025) + 0.34 * Math.sin(y * 0.067) + random(),
      )
      let channel = 225 + random() * 22 + veins * 6
      if (kind === 'wood') {
        channel = 192 + 32 * Math.sin(0.56 * x + 2 * Math.sin(0.012 * y + 0.09 * x)) + random() * 24
      } else if (kind === 'stone') {
        channel += 9 * Math.sin(y * 0.12 + veins) + random() * 10 - (random() > 0.97 ? 50 : 0)
        if (x % 64 === 0 || y % 128 === 0) channel = 186
      } else if (kind === 'water') {
        const flow =
          Math.sin(y * 0.43 + Math.sin(x * 0.034 + y * 0.13) * 2) +
          Math.sin(0.27 * y + 0.04 * x + Math.sin(x * 0.058 - y * 0.067))
        channel = 215 + flow * 16 + Math.pow(Math.max(0, flow), 3) * 9 + random() * 5
      } else if (kind === 'tile' && (x % 32 === 0 || y % 32 === 0)) channel = 188
      pixels.data[idx] = pixels.data[idx + 1] = pixels.data[idx + 2] = channel
      pixels.data[idx + 3] = 255
    }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(surface)
  map.colorSpace = T.SRGBColorSpace
  return map
}
