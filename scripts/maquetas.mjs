import { chromium } from 'playwright-core'
import { preview } from 'vite'
import sharp from 'sharp'
const previewServer = await preview({
  preview: { host: '127.0.0.1', port: 0, open: false },
  logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const mobile = process.argv.includes('--mobile')
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 720, height: 1440 } : { width: 1740, height: 1100 },
    reducedMotion: 'reduce',
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log(msg.text().slice(0, 220))
  })
  await page.goto('http://127.0.0.1:' + previewServer.httpServer.address().port)
  await page.addStyleTag({
    content: '.mast,.stage-nav,.writing,.compare,.model:after{visibility:hidden!important}',
  })
  await page.locator('#construccion').evaluate((el) => el.scrollIntoView())
  await page.locator('.model:not(.pending):not(.lost) canvas').waitFor({ timeout: 20000 })
  for (let stage = 0; stage <= 5; stage++) {
    await page
      .locator('#construccion')
      .evaluate(
        (el, i) => scrollTo(0, el.offsetTop + (3.7 * el.firstElementChild.clientHeight * i) / 5),
        stage,
      )
    await page.waitForTimeout(1300)
    const png = await page.locator('.model canvas').screenshot({ timeout: 15000 })
    await sharp(png)
      .webp({ quality: 92 })
      .toFile('public/litoral/maqueta-' + (mobile ? 'movil-' : '') + stage + '.webp')
  }
} finally {
  await browser.close()
  await previewServer.close()
}
