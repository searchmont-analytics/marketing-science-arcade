// Verify both the independent HTML edition and the production site mounted under a Pages-style prefix.
import { chromium, expect } from '@playwright/test'
import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain',
}
const prefix = '/marketing-games/'
const allowed = new Map(
  readdirSync('dist', { recursive: true })
    .filter((name) => types[extname(name)])
    .map((name) => [prefix + name.split(sep).join('/'), name]),
)
allowed.set(prefix, 'index.html')
const host = createServer((request, response) => {
  const name = allowed.get(request.url)
  if (!name) return response.writeHead(404).end()
  response.writeHead(200, { 'Content-Type': types[extname(name)] }).end(readFileSync(resolve('dist', name)))
})
const browser = await chromium.launch({ channel: process.env.ARCADE_BROWSER || undefined })
try {
  await new Promise((done) => host.listen(0, '127.0.0.1', done))
  const web = 'http://127.0.0.1:' + host.address().port + prefix
  const file = pathToFileURL(resolve('release', 'Marketing Science Arcade.html')).href
  for (const target of [web, file]) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    const issues = []
    page.on('pageerror', (e) => issues.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) issues.push(r.url())
    })
    page.on('request', (r) => {
      if (!r.url().startsWith(target) && /^https?:/.test(r.url())) issues.push(r.url())
    })
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    if (target === file) await page.context().setOffline(true)
    await page.goto(target)
    await page.locator('.game-card').first().waitFor({ timeout: 5000 })
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.game-card')).toHaveCount(4)
    await expect(page.locator('.hero-art')).toHaveCSS('background-image', /url\(/)
    await expect(page.locator('.brand img')).toHaveJSProperty('complete', true)
    await page.getByRole('button', { name: 'How to play' }).tap()
    const artwork = page.locator('.demo-screen image')
    await expect(artwork).toHaveCount(4)
    await expect(artwork.first()).toHaveAttribute(
      'href',
      target === file ? /^data:image\/webp;base64,/ : './games.webp',
    )
    await page.getByRole('button', { name: 'Listen', exact: true }).tap()
    const voice = page.locator('.tour-film audio')
    await expect.poll(() => voice.evaluate((a) => a.currentTime)).toBeGreaterThan(0.1)
    await expect(voice).toHaveJSProperty('paused', false)
    if (target === file) {
      const recordings = readFileSync('release/Marketing Science Arcade.html', 'utf8').match(
        /data:audio\/mpeg;base64,/g,
      )
      expect(recordings).toHaveLength(
        readdirSync('dist/voices').filter((name) => name.endsWith('.mp3')).length,
      )
    }
    await page.getByRole('button', { name: 'Mute voice' }).tap()
    await expect(voice).toHaveJSProperty('paused', true)
    await page.locator('.tour-picker').getByRole('button', { name: 'Causality Court' }).tap()
    await page.getByRole('button', { name: 'Next', exact: true }).tap()
    await expect(page.locator('.demo-screen')).toContainText('Umbrellas')
    await expect(page.locator('.demo-screen')).toContainText('2 LINKS', { timeout: 7000 })
    await page.getByRole('button', { name: 'Close', exact: true }).tap()
    await page.locator('.game-card').first().tap()
    await page.locator('.levels button').first().tap()
    await page.getByRole('button', { name: 'Start round' }).tap()
    await page.getByText('Inspect response curves').tap()
    await expect(page.locator('.curves svg')).toBeVisible()
    await page.getByRole('button', { name: 'Equal split' }).tap()
    await page.getByRole('button', { name: 'Launch campaign' }).tap()
    for (const item of ['Underlying demand', 'Calendar effect', 'Prior ads still active']) {
      await page.getByRole('button', { name: item }).tap()
    }
    await page.getByRole('button', { name: 'Send forecast' }).tap()
    await expect(page.getByText('Score breakdown')).toBeVisible()
    expect(issues).toEqual([])
    await page.close()
    console.log(target === file ? 'Offline HTML passed' : 'Pages subdirectory passed')
  }
} finally {
  await browser.close()
  host.close()
}
