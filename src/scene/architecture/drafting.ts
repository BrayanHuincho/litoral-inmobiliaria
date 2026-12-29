import * as T from 'three'
import { smooth } from '../../core/math'
export function draft() {
  const paper = document.createElement('canvas')
  paper.width = paper.height = 2048
  const pen = paper.getContext('2d')!
  pen.translate(1024, 1024)
  pen.scale(92, 92)
  pen.fillStyle = '#f8f4ea'
  pen.fillRect(-9, -9, 18, 18)
  pen.fillStyle = '#e8d9c3'
  pen.fillRect(-9, 2, 18, 7)
  pen.fillStyle = '#c1d9d6'
  pen.fillRect(-8, 4, 12, 4)
  pen.fillStyle = '#e1e6db'
  pen.fillRect(-8, -8, 5, 4)
  pen.fillRect(1, -8, 7, 4)
  pen.fillStyle = '#fffaf1'
  for (const x of [5, 6.5]) pen.fillRect(x, 4, 1, 2.4)
  pen.fillStyle = '#313f3c'
  pen.strokeStyle = '#264646'
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  function label(x: number, z: number, value: string, size = 0.38) {
    pen.font = '500 ' + size * 92 + 'px Arial'
    pen.save()
    pen.translate(x, z)
    pen.scale(1 / 92, 1 / 92)
    pen.fillText(value, 0, 0)
    pen.restore()
  }
  function line(x: number, z: number, x2: number, z2: number, w = 0.026) {
    pen.lineWidth = w
    pen.beginPath()
    pen.moveTo(x, z)
    pen.lineTo(x2, z2)
    pen.stroke()
  }
  function rect(x: number, z: number, w: number, d: number) {
    pen.lineWidth = 0.026
    pen.strokeRect(x, z, w, d)
  }
  pen.globalAlpha = 0.085
  for (let i = -10; i <= 10; i++) {
    line(-10, i, 10, i, 0.017)
    line(i, -10, i, 10, 0.017)
  }
  pen.globalAlpha = 1
  pen.save()
  pen.fillStyle = '#e2d5c3'
  pen.fillRect(-6.58, -3.12, 5.14, 3.4)
  pen.fillStyle = '#fffbf4'
  for (const [x, z, w, d] of [
    [-6, -2.7, 4, 1.1],
    [-7.83, -7.77, 4.6, 1.18],
    [1.3, -7.77, 6.48, 0.93],
    [2, -5, 4, 0.7],
  ]) {
    pen.fillRect(x, z, w, d)
    rect(x, z, w, d)
  }
  pen.fillStyle = '#bc936c'
  for (const [x, z, w, d] of [
    [2, -2.6, 3.6, 1.4],
    [-5.3, -1, 2.6, 0.85],
  ]) {
    pen.fillRect(x, z, w, d)
    rect(x, z, w, d)
  }
  pen.fillStyle = '#c1b29e'
  pen.fillRect(-2.83, -7.6, 3.66, 1.044)
  for (const x of [-2.15, 0.15]) {
    pen.fillRect(x - 0.68, -6.556, 1.36, 2.376)
    for (let i = 0; i <= 9; i++) line(x - 0.68, -4.18 - i * 0.264, x + 0.68, -4.18 - i * 0.264)
    line(x, -4.39, x, -7.04)
  }
  line(-2.15, -7.04, 0.15, -7.04)
  line(0.15, -4.39, -0.04, -4.65)
  line(0.15, -4.39, 0.34, -4.65)
  pen.globalAlpha = 0.28
  for (let i = 0; i < 35; i++) line(-9, 2 + i * 0.2, 9, 2 + i * 0.2, 0.012)
  pen.globalAlpha = 1
  pen.fillStyle = '#96c9c9'
  pen.fillRect(-8, 4, 12, 4)
  rect(-8, 4, 12, 4)
  for (const x of [5, 6.5]) {
    pen.fillStyle = '#fffbf4'
    pen.fillRect(x, 4, 1, 2.4)
    rect(x, 4, 1, 2.4)
  }
  function canopy(x: number, z: number, r: number) {
    pen.save()
    pen.translate(x, z)
    pen.fillStyle = '#1f343331'
    pen.beginPath()
    pen.arc(0.32, 0.24, r, 0, Math.PI * 2)
    pen.fill()
    for (let j = 0; j < 74; j++) {
      const a = j * 2.4,
        d = r * Math.sqrt(j / 92)
      pen.beginPath()
      pen.fillStyle = ['#829374', '#aab294', '#687e68', '#bec2a4'][j % 4]
      pen.arc(d * Math.cos(a), d * Math.sin(a), r * (0.26 - 0.0012 * j), 0, Math.PI * 2)
      pen.fill()
    }
    pen.restore()
  }
  canopy(8.21, 6.94, 1.09)
  for (let i = 0; i < 24; i++) canopy(-8.5, -7.85 + i * 0.42, 0.32 + 0.085 * Math.sin(i))
  for (let i = 0; i < 13; i++) canopy(8.5, -7.84 + i * 0.45, 0.33)
  pen.restore()
  label(-5.5, -10.32, '5.00')
  label(-1, -10.32, '4.00')
  label(4.5, -10.32, '7.00')
  label(-5.5, -5.55, 'ESTUDIO')
  label(-1, -6.74, 'ESCALERA', 0.23)
  label(4, -6, 'COCINA')
  label(3.8, 0.25, 'COMEDOR')
  label(-4, 0.62, 'SALA')
  label(-2, 3, 'TERRAZA')
  label(-2, 6, 'PISCINA')
  label(0, 9.8, 'P A C Í F I C O', 0.31)
  for (const x of [-8, -3, 1, 8]) line(x, -8, x, -4, 0.14)
  line(-8, -8, 8, -8, 0.15)
  line(-8, -4, -4, -4, 0.13)
  line(1, -4, 1, -4.5, 0.13)
  line(-8, -4, -8, 2, 0.07)
  line(8, -4, 8, 2, 0.07)
  for (let k = 0; k < 11; k++) rect(-8 + 1.6 * k - 0.055, 1.89, 0.11, 0.22)
  for (let k = 0; k < 3; k++) {
    rect(2.22 + k * 1.2, -3.19, 0.66, 0.54)
    rect(2.22 + k * 1.2, -1.2, 0.66, 0.54)
  }
  rect(1.3, -7.77, 6.48, 0.93)
  rect(-7.83, -7.77, 4.6, 1.18)
  rect(-5.95, -2.72, 3.9, 0.29)
  rect(-6, -2.43, 0.36, 0.82)
  rect(-2.36, -2.43, 0.36, 0.82)
  line(-4, -2.43, -4, -1.6)
  for (const x of [5, 6.5]) rect(x + 0.04, 4.07, 0.92, 0.67)
  pen.globalAlpha = 0.23
  for (let k = 0; k < 16; k++) line(-8, 4 + k * 0.25, 4, 4 + k * 0.25, 0.02)
  pen.globalAlpha = 1
  for (const x of [-4, -1.3]) {
    pen.beginPath()
    pen.arc(x, -4, 0.96, -Math.PI / 2, 0)
    pen.stroke()
    line(x, -4, x, -4.96)
  }
  pen.save()
  pen.rotate(-Math.PI / 2)
  label(3, -10.46, '10.00')
  label(-5, -10.46, '6.00')
  pen.restore()
  const texture = new T.CanvasTexture(paper)
  texture.colorSpace = T.SRGBColorSpace
  const layer = new T.Mesh(
    new T.PlaneGeometry(2048 / 92, 2048 / 92),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  )
  layer.rotation.x = -Math.PI / 2
  layer.position.y = 0.03
  return {
    layer,
    fade(t: number) {
      layer.visible = t < 1.25
      layer.material.opacity = 1 - smooth(0.1, 1.25, t)
    },
  }
}
