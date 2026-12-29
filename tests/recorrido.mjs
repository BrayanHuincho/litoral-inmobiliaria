import { localServer } from '../scripts/localServer.mjs'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const server = await localServer()
try {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', (error) => errors.push(error.message))
  p.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await p.setViewportSize({ width: 640, height: 400 })
  await p.route('**/studio', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><style>body{margin:0}div{width:100vw;height:100vh}canvas{width:100%;height:100%}</style><div></div>',
    }),
  )
  await p.goto(server.resolvedUrls.local[0] + 'studio')
  const report = await p.evaluate(async () => {
    const { mountVilla } = await import('/src/scene/villa.ts')
    const host = document.querySelector('div')
    let t = 0,
      instance
    await new Promise((resolve, reject) => {
      instance = mountVilla(
        host,
        () => t,
        () => 0,
        reject,
        resolve,
      )
    })
    const canvas = host.querySelector('canvas')
    const probe = document.createElement('canvas')
    probe.width = 80
    probe.height = 50
    const ctx = probe.getContext('2d', { willReadFrequently: true })
    const stages = [
      0, 0.1, 0.26, 0.28, 0.38, 0.49, 0.51, 0.6, 0.72, 0.85, 0.879, 0.88, 0.881, 1, 1.48, 1.95, 2,
      2.05, 2.5, 3, 3.5, 3.94, 4, 4.22, 4.38, 4.44, 4.51, 4.74, 4.849, 4.85, 4.851, 4.99, 4.999, 5,
      5.001, 5.1, 5.47, 5.6, 6,
    ]
    const sample = async (n) => {
      t = n
      instance.update()
      await new Promise(requestAnimationFrame)
      ctx.clearRect(0, 0, 80, 50)
      ctx.drawImage(canvas, 0, 0, 80, 50)
      return ctx.getImageData(0, 0, 80, 50).data
    }
    const difference = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length
    const frames = new Map()
    let drift = 0,
      coverage = 1
    for (const n of stages) {
      const frame = await sample(n)
      frames.set(n, frame)
      coverage = Math.min(coverage, frame.filter((v, i) => i % 4 === 3 && v > 0).length / 4000)
    }
    for (const n of [...stages].reverse()) {
      const frame = await sample(n)
      drift = Math.max(drift, difference(frame, frames.get(n)))
    }
    for (const n of [5, 0, 2, 3, 1, 4.99, 0, 1, 2, 3, 4, 5]) {
      const frame = await sample(n)
      drift = Math.max(drift, difference(frame, frames.get(n)))
    }
    instance.dispose()
    return {
      sampled: stages.length * 2 + 12,
      minCoverage: coverage,
      maxReverseDelta: drift,
      seams: [0.88, 4.85, 5].map((n) =>
        difference(frames.get(n), frames.get(+(n - 0.001).toFixed(3))),
      ),
    }
  })
  console.log(report)
  assert.ok(report.minCoverage > 0.1, 'Fotograma vacío en la construcción')
  assert.ok(report.maxReverseDelta < 3, 'El mismo punto de la obra cambia al retroceder')
  assert.ok(
    report.seams.every((v) => v < 4),
    'Cambio brusco al ensamblar la casa',
  )
  const collisions = await p.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { travel } = await import('/src/scene/walk.ts'),
      { createHouse } = await import('/src/scene/architecture/house.ts')
    const home = createHouse(new T.Texture(), new T.Texture())
    home.build(5)
    home.group.updateMatrixWorld(true)
    const camera = new T.PerspectiveCamera(),
      boxes = []
    home.group.children.forEach((m) => {
      if (m.visible && m.isMesh) boxes.push(new T.Box3().setFromObject(m).expandByScalar(0.095))
    })
    const failures = new Map()
    for (let i = 0; i <= 1040; i++) {
      travel(camera, i / 20)
      for (const b of boxes)
        if (b.containsPoint(camera.position))
          failures.set(b, [
            failures.get(b)?.[0] ?? i / 20,
            i / 20,
            b
              .getCenter(new T.Vector3())
              .toArray()
              .map((n) => +n.toFixed(2)),
          ])
    }
    return [...failures.values()]
  })
  assert.deepEqual(collisions, [])
  const clearance = await p.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { createHouse } = await import('/src/scene/architecture/house.ts')
    const { travel } = await import('/src/scene/walk.ts')
    const house = createHouse(new T.Texture(), new T.Texture())
    house.build(5)
    house.group.updateMatrixWorld(true)
    const tree = house.group.getObjectByName('olive')
    const camera = new T.PerspectiveCamera()
    const blocked = []
    const obstacles = house.group.children
      .filter((m) => m.isMesh && m.visible)
      .map((m) => new T.Box3().setFromObject(m))
    for (let i = 420; i <= 520; i++) {
      travel(camera, i / 20)
      const center = camera.position.clone()
      center.y -= 0.387
      const body = new T.Box3().setFromCenterAndSize(center, new T.Vector3(0.42, 1.325, 0.42))
      if (obstacles.some((box) => box.intersectsBox(body))) blocked.push(i / 20)
    }
    return { blocked, gap: new T.Box3().setFromObject(tree).min.z - 3.52 }
  })
  assert.deepEqual(clearance.blocked, [], 'El paso de la escalera debe quedar libre')
  assert.ok(clearance.gap > 0.35, 'El olivo invade el balcón')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
