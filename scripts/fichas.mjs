import sharp from 'sharp'
import { chromium } from 'playwright-core'
import { localServer } from './localServer.mjs'
import { mkdir } from 'node:fs/promises'
import { properties } from '../src/core/listings.ts'
const server = await localServer()
let browser
try {
  await mkdir('public/litoral/fichas', { recursive: true })
  await mkdir('var', { recursive: true })
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 794, height: 1123 },
  })
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  for (const home of properties) {
    await page
      .locator('.view-house')
      .filter({ hasText: home.name })
      .evaluate((el) => el.click())
    await page.emulateMedia({ media: 'print' })
    const sheet = page.locator('.brochure')
    await sheet.waitFor()
    const crop = await sharp('public/litoral/' + home.photo.slice(2))
      .resize(1600, 678)
      .jpeg({ quality: 88 })
      .toBuffer()
    await sheet.locator('figure img').evaluate(
      (img, src) => {
        img.src = src
      },
      'data:image/jpeg;base64,' + crop.toString('base64'),
    )
    await sheet.evaluate(async (el) => {
      await Promise.all([...el.querySelectorAll('img')].map((img) => img.decode()))
      await document.fonts.ready
      if (
        el.querySelector('section').getBoundingClientRect().bottom >
        el.querySelector('footer').getBoundingClientRect().top
      )
        throw Error('Contenido demasiado alto')
    })
    await page.evaluate((name) => {
      document.title = name + ' · Litoral Inmobiliaria'
    }, home.name)
    const file = await page.pdf({
      path: 'public/litoral/fichas/' + home.slug + '.pdf',
      printBackground: true,
      displayHeaderFooter: false,
      preferCSSPageSize: true,
    })
    if (file.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length !== 1)
      throw Error('Revisar paginación de ' + home.slug)
    await sheet.screenshot({ path: 'var/pdf-' + home.slug + '.jpg' })
    console.log(home.name, Math.round(file.length / 1024) + ' KB')
    await page.emulateMedia({ media: 'screen' })
    await page.keyboard.press('Escape')
    await sheet.waitFor({ state: 'detached', timeout: 2500 })
  }
} finally {
  await browser?.close()
  await server.close()
}
