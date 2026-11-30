import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'

// Reuse only the repository's existing, locked browser tooling. No app runtime import.
const require = createRequire(new URL('../../frontend/package.json', import.meta.url))
const { chromium } = require('@playwright/test')
const base = 'http://127.0.0.1:38180'
const output = path.resolve('game/build/reports')
await mkdir(output, { recursive: true })
const report = { sizes: {}, viewports: [], errors: [] }
for (const file of ['index.html','index.js','index.wasm','index.pck']) {
  const size = (await stat(path.resolve('game/build/web',file))).size
  assert(size > 0, file + ' vazio')
  report.sizes[file] = size
}
const browser = await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try {
  for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
    const page = await browser.newPage({viewport})
    try {
      const errors = []
      const failed = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', m => { if (m.type()==='error') errors.push(m.text()) })
      page.on('requestfailed', r => failed.push(r.url()+': '+r.failure()?.errorText))
      page.on('response', r => {if(r.status()>=400) failed.push(r.status()+' '+r.url())})
      const ready = page.waitForEvent('console',{predicate:m=>m.text().includes('CARBON_GAME_READY'),timeout:90000})
      await Promise.all([ready,page.goto(base+'/index.html',{waitUntil:'load',timeout:90000})])
      await page.locator('canvas').waitFor({state:'visible',timeout:15000})
      await page.waitForTimeout(1000)
      const canvas = await page.locator('canvas').evaluate(c=>({width:c.width,height:c.height,overflow:document.documentElement.scrollWidth>innerWidth}))
      const wasm = await page.request.get(base+'/index.wasm',{method:'HEAD'} )
      const mime = wasm.headers()['content-type'] ?? ''
      const result = { viewport,canvas,mime,errors,failed }
      report.viewports.push(result)
      await page.screenshot({path:path.join(output,'arena-'+viewport.width+'.png')})
      assert(canvas.width>0&&canvas.height>0&&!canvas.overflow,'canvas inválido ou overflow')
      assert(mime.includes('application/wasm'),'MIME WASM inválido')
      assert.deepEqual(errors,[])
      assert.deepEqual(failed,[])
    } finally { await page.close() }
  }
} catch (e) { report.errors.push(String(e)); throw e }
finally {
  await browser.close()
  await writeFile(path.join(output,'web-smoke.json'),JSON.stringify(report,null,2))
}
console.log('CARBON_WEB_SMOKE_OK')
