// Keep the web build cacheable. This optional second artifact embeds everything for offline play.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, extname, dirname } from 'node:path'
const dist = resolve('dist')
const types = {
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
}
function dataUrl(file) {
  const mime = types[extname(file)]
  if (!mime) throw new Error('Unknown asset ' + file)
  return 'data:' + mime + ';base64,' + readFileSync(file).toString('base64')
}
let html = readFileSync(resolve(dist, 'index.html'), 'utf8')
const pad = dataUrl(resolve(dist, 'pad.svg'))
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => {
  const cssPath = resolve(dist, href)
  const css = readFileSync(cssPath, 'utf8').replace(/url\(["']?([^)'"]+)["']?\)/g, (_, file) => {
    if (file.startsWith('data:')) return 'url(' + file + ')'
    return 'url(' + dataUrl(resolve(dirname(cssPath), file)) + ')'
  })
  return '<style>' + css + '</style>'
})
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const code = readFileSync(resolve(dist, src), 'utf8').replace(/<\/script/gi, '<\\/script')
  const embedded = code.replace(/\.\/(?:voices\/[a-z]+-\d+\.mp3|(?:games|cast)\.webp)/g, (file) =>
    dataUrl(resolve(dist, file)),
  )
  return '<script type="module">' + embedded + '</script>'
})
html = html.replaceAll('./pad.svg', pad)
const notices = readFileSync(resolve(dist, 'THIRD-PARTY-NOTICES.txt'), 'utf8')
html = html.replace(
  '</body>',
  () => '<script type="text/plain" id="third-party-notices">' + notices + '</script></body>',
)
if (!html.includes('<style>') || !html.includes('<script type="module">') || html.includes('./assets/'))
  throw Error('Check generated HTML asset paths')
mkdirSync('release', { recursive: true })
writeFileSync('release/Marketing Science Arcade.html', html)
console.log('Offline edition written to release/Marketing Science Arcade.html')
