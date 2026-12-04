// Turns the single-file build (dist-single/index.html) into a page fragment for a hosted preview:
// no <html>/<head>/<body> wrapper, no service worker, and safe-area padding left to the host page.
// Usage: node scripts/build-artifact.mjs [output-path]
import { readFileSync, writeFileSync } from 'node:fs'

const out = process.argv[2] ?? 'dist-single/artifact.html'
const html = readFileSync('dist-single/index.html', 'utf8')
const part = (tag) => html.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]
const head = part('head')
const body = part('body')
if (!head || !body) throw new Error('dist-single/index.html has no <head>/<body>; run `npm run build:single` first')

const cleaned = head
  .replace(/<meta (charset|name="viewport"|name="theme-color"|name="apple[^>]*|name="description")[^>]*>/g, '')
  .replace(/<link rel="(icon|apple-touch-icon)"[^>]*>/g, '')
  .replace(/<title>[\s\S]*?<\/title>/, '')
  // the host page already pads for the phone's system bars
  .replaceAll('calc(env(safe-area-inset-top) + 10px)', '10px')
  .replaceAll('calc(env(safe-area-inset-bottom) + 8px)', '8px')
  .replaceAll('calc(env(safe-area-inset-bottom) + 22px)', '22px')
  .replaceAll('height:100dvh', 'height:100%')
  .replaceAll('max-height:88dvh', 'max-height:88%')

writeFileSync(out, `<title>Meridian</title>\n${cleaned.trim()}\n${body.trim()}\n`)
console.log(`wrote ${out} (${(Buffer.byteLength(cleaned + body) / 1024).toFixed(0)} KB)`)
