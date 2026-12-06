// ThreatMind add-on for Muse-Chat-MCP (github.com/duclm1x1/Muse-Chat-MCP): full-resolution media download + last frame for chaining.
// The original muse_media only gets the 498 px chat thumbnails. This opens each media in Muse's
// viewer ([data-hatch-media-lightbox]) and fetches the real blob; videos come from [data-hatch-video-src].
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

async function fetchB64(page, url) {
  return page.evaluate(async (u) => {
    const res = await fetch(u); const bytes = new Uint8Array(await res.arrayBuffer())
    let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
    return { mime: res.headers.get('content-type') || '', b64: btoa(s) }
  }, url)
}

export async function fullMedia(page, { dir, messages = 1, prefix = 'muse', lastFrame = false } = {}) {
  fs.mkdirSync(dir, { recursive: true })
  await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  const msgs = page.locator('[data-message-role="assistant"]')
  const total = await msgs.count()
  const saved = []; let k = 0
  const stamp = Date.now().toString(36)
  for (let mi = Math.max(0, total - messages); mi < total; mi++) {
    const vids = await msgs.nth(mi).locator('[data-hatch-video-src]').evaluateAll((els) => els.map((e) => ({ src: e.getAttribute('data-hatch-video-src'), label: e.getAttribute('aria-label') })))
    for (const v of vids) {
      const r = await fetchB64(page, v.src)
      const f = path.join(dir, `${prefix}_${stamp}_${String(++k).padStart(2, '0')}.mp4`)
      fs.writeFileSync(f, Buffer.from(r.b64, 'base64'))
      const item = { kind: 'video', label: v.label, file: f }
      if (lastFrame) {
        const lf = f.replace(/\.mp4$/, '_last.png')
        try { execFileSync('ffmpeg', ['-v', 'error', '-y', '-sseof', '-0.05', '-i', f, '-frames:v', '1', lf]); item.last_frame = lf } catch (e) { item.last_frame_error = String(e.message || e) }
      }
      saved.push(item)
    }
    const btns = msgs.nth(mi).locator('button[aria-label^="Open generated"], button[aria-label^="Abrir imagem gerada"]')
    const nb = await btns.count()
    for (let bi = 0; bi < nb; bi++) {
      const label = await btns.nth(bi).getAttribute('aria-label')
      await btns.nth(bi).scrollIntoViewIfNeeded().catch(() => {})
      await btns.nth(bi).click(); await page.waitForTimeout(1500)
      for (let t = 0; t < 30; t++) {
        const big = await page.evaluate(() => { const d = document.querySelector('[data-hatch-media-lightbox]'); if (!d) return 0; return Math.max(0, ...[...d.querySelectorAll('img')].map((e) => e.naturalWidth || 0)) })
        if (big > 600) break
        await page.waitForTimeout(500)
      }
      const url = await page.evaluate(() => {
        const d = document.querySelector('[data-hatch-media-lightbox]'); if (!d) return null
        let best = null, area = 0
        for (const e of d.querySelectorAll('img')) { const a = (e.naturalWidth || 0) * (e.naturalHeight || 0); if (a > area) { area = a; best = e } }
        return best ? { src: best.currentSrc || best.src, w: best.naturalWidth, h: best.naturalHeight } : null
      })
      if (!url) { await page.keyboard.press('Escape'); saved.push({ label, error: 'viewer did not open' }); continue }
      const r = await fetchB64(page, url.src)
      await page.keyboard.press('Escape'); await page.waitForTimeout(600)
      const ext = r.mime.includes('png') ? '.png' : r.mime.includes('jpeg') ? '.jpg' : '.webp'
      const f = path.join(dir, `${prefix}_${stamp}_${String(++k).padStart(2, '0')}${ext}`)
      fs.writeFileSync(f, Buffer.from(r.b64, 'base64'))
      saved.push({ kind: 'image', label, file: f, w: url.w, h: url.h })
    }
  }
  return { saved }
}
