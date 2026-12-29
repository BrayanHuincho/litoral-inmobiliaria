import * as T from 'three'
import type { Studio } from './craft'
export function balcony(s: Studio) {
  const { box, f, shadow, disk, pot, tube, cushion } = s
  for (let i = 0; i < 11; i++) box(f.ash, -5, 0.016, 2.09 + i * 0.116, 5.95, 0.03, 0.113)
  for (let i = 0; i < 5; i++) {
    const x = -7.94 + 1.459 * i
    box(f.brass, x, 0.532, 3.315, 0.018, 1.016, 0.022)
    box(f.graphite, x, 0.104, 3.31, 0.053, 0.165, 0.051)
  }
  box(f.ash, -5, 1.091, 3.34, 5.95, 0.062, 0.083, 0.016)
  box(f.led, -5, 1.052, 3.292, 5.88, 0.011, 0.01)
  box(f.oak, -6.51, 0.222, 2.53, 1.64, 0.118, 0.733, 0.033)
  shadow(-6.51, 0.033, 2.53, 2.08, 1.1)
  for (const x of [-7.24, -5.78]) {
    for (const z of [2.265, 2.808]) disk(f.brass, x, 0.12, z, 0.033, 0.18)
    box(f.oak, x, 0.413, 2.53, 0.064, 0.484, 0.715, 0.029)
  }
  cushion(f.flax, -6.51, 0.357, 2.53, 1.427, 0.185, 0.713)
  for (const x of [-6.86, -6.16])
    cushion(f.linen, x, 0.665, 2.26, 0.738, 0.686, 0.245).rotation.x = -0.19
  cushion(f.moss, -6.997, 0.683, 2.503, 0.455, 0.484, 0.191).rotation.set(-0.23, 0.38, 0.1)
  cushion(f.clay, -6.027, 0.622, 2.529, 0.373, 0.382, 0.18).rotation.set(-0.23, -0.38, -0.105)
  shadow(-5.239, 0.035, 2.751, 0.748, 0.75)
  disk(f.oak, -5.239, 0.247, 2.751, 0.135, 0.43, 0.188)
  for (let j = 0; j < 24; j++) {
    const a = (j * Math.PI) / 12
    disk(f.ash, -5.239 + 0.166 * Math.cos(a), 0.246, 2.751 + 0.166 * Math.sin(a), 0.012, 0.394)
  }
  disk(f.alabaster, -5.239, 0.48, 2.751, 0.321, 0.058)
  disk(f.brass, -5.239, 0.449, 2.751, 0.317, 0.007)
  box(f.moss, -5.139, 0.516, 2.676, 0.183, 0.014, 0.215)
  box(f.parchment, -5.139, 0.53, 2.676, 0.18, 0.017, 0.21)
  box(f.moss, -5.139, 0.54, 2.676, 0.183, 0.004, 0.215)
  disk(f.china, -5.3, 0.52, 2.883, 0.092, 0.011)
  disk(f.china, -5.3, 0.573, 2.883, 0.052, 0.1, 0.036)
  disk(f.black, -5.3, 0.624, 2.883, 0.046, 0.002)
  s.place(new T.TorusGeometry(0.029, 0.006, 6, 16), f.china, -5.25, 0.577, 2.883)
  for (const [x, z, h] of [
    [-5.68, 3.116, 0.42],
    [-7.682, 3.099, 0.66],
    [-2.872, 2.83, 0.53],
  ]) {
    disk(f.brass, x, 0.055, z, 0.112, 0.042)
    disk(f.shade, x, h / 2 + 0.054, z, 0.089, h)
    disk(f.brass, x, h + 0.054, z, 0.109, 0.029)
    for (const side of [-1, 1]) disk(f.graphite, x + side * 0.098, h / 2 + 0.054, z, 0.007, h)
    tube(f.brass, 0.007, [
      [x - 0.084, h + 0.065, z],
      [x, h + 0.164, z],
      [x + 0.084, h + 0.065, z],
    ])
  }
  pot(-7.647, 0.039, 2.417, 2.23)
  pot(-2.476, 0.039, 2.517, 2.05)
  for (let i = 0; i < 11; i++) box(f.oak, -7.947, 1.474, 2.088 + i * 0.117, 0.062, 2.88, 0.052)
  box(f.led, -7.902, 1.458, 3.225, 0.017, 2.78, 0.016)
}
export function sailboats(s: Studio) {
  const { f, place, tube } = s
  for (const [x, z, k] of [
    [-24, 47, 0.79],
    [-56, 64, 0.47],
    [16, 84, 0.91],
  ]) {
    const hull = place(new T.SphereGeometry(1, 18, 8), f.china, x, -0.814, z)
    hull.scale.set(2.46 * k, 0.36 * k, 0.71 * k)
    tube(f.ash, 0.035, [
      [x, -0.87, z],
      [x, 5.13 * k - 0.87, z],
    ])
    for (const dir of [-1, 1]) {
      const sail = new T.BufferGeometry()
      sail.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            dir * 0.063,
            0,
            0,
            dir * 1.876,
            0.134,
            0,
            dir * 1.041,
            1.012,
            0.236,
            dir * 0.063,
            dir === 1 ? 4.348 : 3.574,
            0,
          ],
          3,
        ),
      )
      sail.setIndex(dir === 1 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3])
      sail.computeVertexNormals()
      place(sail, f.parchment, x, -0.345, z).scale.setScalar(k)
    }
  }
}
