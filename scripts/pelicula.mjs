import { chromium } from 'playwright-core'
import sharp from 'sharp'
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 750 }, reducedMotion: 'reduce' })
  p.on('pageerror', console.error)
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 350))
  })
  await p.route('**/studio', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><style>body{margin:0}div{width:100vw;height:100vh}canvas{width:100%;height:100%}</style><div></div>',
    }),
  )
  await p.goto('http://localhost:3211/studio')
  const stops = await p.evaluate(async () => {
    const { mountVilla } = await import('/src/scene/villa.ts')
    window.position = 8
    window.live = mountVilla(
      document.querySelector('div'),
      () => window.position,
      () => 0,
      () => {
        window.failed = true
      },
      () => {
        window.ready = true
      },
    )
    return (await import('/src/scene/route.ts')).stops
  })
  await p.waitForFunction(() => window.ready || window.failed)
  if (await p.evaluate(() => window.failed)) throw new Error('No se pudo renderizar la casa')
  for (const [i, [k, name]] of stops.entries()) {
    await p.evaluate((n) => {
      window.position = n + 6
      window.live.update()
    }, k)
    await p.waitForTimeout(180)
    const frame = await p.screenshot()
    await sharp(frame)
      .webp({ quality: 84 })
      .toFile('public/litoral/visita-' + i + '.webp')
    await sharp(frame)
      .resize(320)
      .jpeg()
      .toFile('var/tour' + i + '.jpg')
    console.log(name)
  }
} finally {
  await b.close()
}
