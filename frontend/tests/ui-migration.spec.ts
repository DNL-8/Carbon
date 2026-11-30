import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'
import { login } from './google-login'

const widths = [360, 390, 1280] as const

async function viewport(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}

async function accessibility(page: Page) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([])
}

test('interface sem MUI: 360/390/1280 px, foco e movimento reduzido', async ({ page, request }, info) => {
  test.setTimeout(180_000)
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset?profiles=false')).ok()).toBeTruthy()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const directives: string[] = []
    document.addEventListener('securitypolicyviolation', event => directives.push(event.effectiveDirective))
    Object.defineProperty(window, '__carbonCspDirectives', { value: directives })
  })
  let externalIcons = 0
  page.on('request', request => {
    const host = new URL(request.url()).hostname
    if (host === 'iconify.design' || host.endsWith('.iconify.design')) externalIcons++
  })
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Acessar o Murim' })).toBeVisible()
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 })
    await viewport(page)
    await page.screenshot({ path: info.outputPath('homologacao-login-' + width + '.png'), animations: 'disabled' })
  }
  await login(page, 'a')
  await page.getByRole('textbox', { name: 'Nome do herói' }).fill('Herói de homologação responsiva')
  await page.getByRole('button', { name: 'Criar ficha' }).click()
  await expect(page.getByRole('heading', { name: 'Seu herói' })).toBeVisible()
  await expect(page.locator('style[data-emotion]')).toHaveCount(0)
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ui-background').trim())).toBe('#09090b')
  const metrics: Array<{ width: number; navLinks: number; minimumLinkHeight: number; dialogWidth: number }> = []
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 })
    const nav = page.getByRole('navigation', { name: width >= 1024 ? 'Menu principal' : 'Menu principal móvel', exact: true })
    const links = nav.getByRole('link')
    await expect(nav).toBeVisible()
    await expect(links).toHaveCount(8)
    await expect(nav.locator('svg[data-app-icon][aria-hidden="true"]')).toHaveCount(8)
    const heights = await links.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().height))
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44)
    await viewport(page)
    await accessibility(page)
    await page.screenshot({ path: info.outputPath('homologacao-inicio-' + width + '.png'), animations: 'disabled' })
    const opener = page.getByRole('button', { name: 'Personalizar personagem', exact: true })
    await opener.focus()
    await opener.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Personalizar personagem' })
    await expect(dialog).toBeVisible()
    await expect.poll(() => dialog.evaluate(element => element.contains(document.activeElement))).toBe(true)
    await dialog.getByRole('radio', { name: 'Murim · artista marcial' }).check()
    await viewport(page)
    await accessibility(page)
    const rect = await dialog.boundingBox()
    expect(rect).not.toBeNull()
    if (!rect) throw Error('Diálogo sem área visível')
    expect(rect.x).toBeGreaterThanOrEqual(0)
    expect(rect.x + rect.width).toBeLessThanOrEqual(width + 1)
    await page.screenshot({ path: info.outputPath('homologacao-personalizar-' + width + '.png'), animations: 'disabled' })
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(opener).toBeFocused()
    metrics.push({ width, navLinks: heights.length, minimumLinkHeight: Math.min(...heights), dialogWidth: rect.width })
  }
  expect(externalIcons).toBe(0)
  const diagnostic = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    const staticAssets = resources.filter(entry => ['script', 'css', 'link'].includes(entry.initiatorType) && new URL(entry.name).origin === location.origin)
    const directives = (window as Window & { __carbonCspDirectives?: string[] }).__carbonCspDirectives ?? []
    return {
      navigationMs: navigation ? { domContentLoaded: navigation.domContentLoadedEventEnd, load: navigation.loadEventEnd } : null,
      sameOriginStaticResources: staticAssets.length,
      staticTransferBytes: staticAssets.reduce((sum, entry) => sum + entry.transferSize, 0),
      cspDirectives: [...new Set(directives)].sort(),
    }
  })
  await writeFile(info.outputPath('homologacao-diagnostico-ui.json'), JSON.stringify({
    project: info.project.name, viewport: metrics, externalIconRequests: externalIcons, ...diagnostic,
    note: 'Chromium, fixture sintética e loopback; cache pode zerar transferSize; não representa hardware físico nem produção. CSP é diagnóstico, revisar violações antes de publicar.',
  }, null, 2) + '\n')
})

type CspViolation = { stage: string; directive: string; blocked: string; source: string; line: number; column: number; disposition: string }

test('CSP da interface: login, diálogo e Sonner sem instrumentação axe', async ({ page, request }, info) => {
  test.setTimeout(90_000)
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset?profiles=false')).ok()).toBeTruthy()
  await page.addInitScript(() => {
    const state = { stage: 'navigation', violations: [] as CspViolation[] }
    Object.defineProperty(window, '__carbonCspAudit', { value: state })
    document.addEventListener('securitypolicyviolation', event => {
      function category(value: string) {
        if (['inline', 'eval', 'wasm-eval', 'trusted-types-sink', 'trusted-types-policy'].includes(value)) return value
        if (!value) return 'empty'
        try {
          const parsed = new URL(value, location.origin)
          if (parsed.origin !== location.origin) return 'external'
          return parsed.pathname.startsWith('/_next/static/') ? parsed.pathname : 'same-origin-document'
        } catch { return 'other' }
      }
      state.violations.push({
        stage: state.stage, directive: event.effectiveDirective,
        blocked: category(event.blockedURI), source: category(event.sourceFile),
        line: event.lineNumber, column: event.columnNumber, disposition: event.disposition,
      })
    })
  })
  const records: CspViolation[] = []
  const checkpoint = async (stage: string) => {
    const events = await page.evaluate(next => {
      const state = (window as Window & { __carbonCspAudit?: { stage: string; violations: CspViolation[] } }).__carbonCspAudit
      if (!state) throw Error('Diagnóstico CSP não instalado')
      state.stage = next
      return state.violations.splice(0)
    }, stage)
    records.push(...events)
  }
  try {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Acessar o Murim' })).toBeVisible()
    await checkpoint('login')
    await login(page, 'a')
    await expect(page.getByRole('textbox', { name: 'Nome do herói' })).toBeVisible()
    await checkpoint('profile')
    await page.getByRole('textbox', { name: 'Nome do herói' }).fill('Herói CSP')
    await page.getByRole('button', { name: 'Criar ficha' }).click()
    await expect(page.getByRole('heading', { name: 'Seu herói' })).toBeVisible()
    await checkpoint('open-dialog')
    await page.getByRole('button', { name: 'Personalizar personagem', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Personalizar personagem' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('radio', { name: 'Murim · artista marcial' }).check()
    await checkpoint('save-and-toast')
    await dialog.getByRole('button', { name: 'Concluir' }).click()
    await expect(page.locator('[data-sonner-toast]').getByText('Aparência salva.', { exact: true })).toBeVisible()
    await expect(dialog).not.toBeVisible()
    await checkpoint('finished')
  } finally {
    await writeFile(info.outputPath('homologacao-diagnostico-csp.json'), JSON.stringify({ project: info.project.name, violations: records, note: 'Fluxo independente de axe; nenhum nonce, amostra de script ou dado pessoal.' }, null, 2) + '\n')
  }
  expect(records.filter(record => record.disposition === 'enforce'), 'Violações CSP efetivas da interface; revisar diagnóstico no artefato').toEqual([])
})
