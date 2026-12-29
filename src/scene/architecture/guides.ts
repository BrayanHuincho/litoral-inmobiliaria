import * as T from 'three'
import { smooth } from '../../core/math'
export function survey(group: T.Group) {
  const marks: number[] = [],
    outline: number[] = []
  const rectangle = (y: number) => {
    const x = 8.5,
      z = -8.5,
      w = 3.5
    outline.push(-x, y, z, x, y, z, x, y, z, x, y, w, x, y, w, -x, y, w, -x, y, w, -x, y, z)
  }
  rectangle(0)
  rectangle(0.4)
  for (const x of [-8.5, -3, 1, 8.5]) {
    for (const z of [-8.5, 3.5]) {
      marks.push(x, -3.1, z, x, 0.72, z)
      outline.push(x - 0.15, 0.4, z, x + 0.15, 0.4, z, x, 0.4, z - 0.15, x, 0.4, z + 0.15)
    }
    marks.push(x, 0, -8.5, x, 0, 3.5)
  }
  for (const z of [-8.5, -4, 1.8, 3.5]) marks.push(-8.5, 0, z, 8.5, 0, z)
  outline.push(-9, 0, 4.63, 9, 0, 4.63)
  for (const x of [-8.5, 8.5]) {
    outline.push(x, 0, 3.62, x, 0, 4.93, x - 0.14, 0, 4.49, x + 0.14, 0, 4.77)
  }
  const guides = new T.Group()
  const stroke = new T.LineBasicMaterial({ color: 0xfff4d6, transparent: true, depthWrite: false })
  const hatch = new T.LineDashedMaterial({
    color: 0xfff4d6,
    transparent: true,
    depthWrite: false,
    dashSize: 0.16,
    gapSize: 0.12,
  })
  for (const [points, mat] of [
    [marks, hatch],
    [outline, stroke],
  ] as const) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    const lines = new T.LineSegments(geometry, mat)
    lines.computeLineDistances()
    lines.renderOrder = 1
    guides.add(lines)
  }
  group.add(guides)
  return (t: number) => {
    const high = t > 2.34
    const u = high ? t - 2.34 : (t - 0.86) / 1.65
    const progress = smooth(0, 0.67, u)
    const fade = smooth(0, 0.28, u) * (1 - smooth(0.66, 0.892, u))
    guides.visible = fade > 0.002
    guides.position.y = (high ? 3.5 : 0) + (high ? 2.95 : 3.1) * progress
    guides.scale.y = progress * (high ? 2.95 / 3.1 : 1)
    stroke.opacity = 0.78 * fade
    hatch.opacity = 0.49 * fade
  }
}
