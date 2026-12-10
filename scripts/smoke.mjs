// 用真的 Chrome 打開網站，確認前台功能正常。由 npm test 在假的 Firebase 裡執行，不會碰到正式資料
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { SAMPLES } from '../src/data/samples.js'

let base = process.env.SMOKE_URL
let server, env
if (!base) {
  const { preview } = await import('vite')
  const { initializeTestEnvironment } = await import('@firebase/rules-unit-testing')
  const { doc, setDoc } = await import('firebase/firestore')
  server = await preview({ build: { outDir: 'dist-emulator' }, preview: { port: 4173, strictPort: true } })
  base = 'http://localhost:4173/nest/'
  env = await initializeTestEnvironment({ projectId: 'demo-nest', firestore: { host: '127.0.0.1', port: 8080 } })
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore()
    for (const [kind, items] of Object.entries(SAMPLES)) {
      for (const { id, ...data } of items) await setDoc(doc(db, kind, id), { ...data, archived: false })
    }
    await setDoc(doc(db, 'menu', 'hidden'), { ...SAMPLES.menu[0], name: '已封存的測試品', archived: true })
  })
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
const problems = []
let step = ''

async function open(width, height, path = '') {
  const page = await browser.newPage({ viewport: { width, height } })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => problems.push(`${step}: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.location().url.includes('fonts.g')) problems.push(`${step}: ${m.text()}`)
  })
  await page.goto(base + path, { waitUntil: 'domcontentloaded' })
  return page
}
const noSidewaysScroll = async (page) => {
  const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])
  assert.ok(content <= screen, `內容寬 ${content} 超出螢幕寬 ${screen}`)
}

try {
  step = '首頁'
  const desktop = await open(1366, 800)
  await desktop.getByRole('heading', { level: 1, name: '巢．研究所' }).waitFor()
  await desktop.waitForFunction(() => {
    const paths = [...document.querySelectorAll('.hero .nest path')]
    return paths.length > 80 && paths.every((p) => Number(getComputedStyle(p).opacity) > 0.99)
  })
  await noSidewaysScroll(desktop)

  step = '樣式'
  await desktop.locator('.label').waitFor()
  assert.equal(await desktop.evaluate(() => getComputedStyle(document.querySelector('.title')).writingMode), 'vertical-rl')
  assert.equal(await desktop.evaluate(() => getComputedStyle(document.querySelector('.label')).display), 'block')
  assert.equal(await desktop.evaluate(() => getComputedStyle(document.querySelector('.header')).borderBottomColor), 'rgb(184, 141, 69)')

  step = '紙質紋理'
  await desktop.evaluate(async () => {
    const image = new Image()
    image.src = getComputedStyle(document.querySelector('.sheet')).backgroundImage.match(/url\("(.+?)"\)/)[1]
    await image.decode()
  })

  step = '捲動浮現與巢穴切換'
  const deep = desktop.getByRole('button', { name: /沉睡深巢/ })
  await deep.scrollIntoViewIfNeeded()
  await deep.click()
  await desktop.getByRole('img', { name: /塞滿抱枕/ }).waitFor()
  await desktop.waitForFunction(() => getComputedStyle(document.querySelector('.band > div')).opacity === '1')

  step = '注意事項蓋章'
  assert.equal(await desktop.locator('.rules li').count(), 8)
  await desktop.getByRole('button', { name: '我已閱讀，自願成為樣本' }).click()
  await desktop.getByText('植物已經知道您來了').waitFor()

  step = '換頁到觀察紀錄'
  await desktop.getByRole('link', { name: '觀察紀錄' }).click()
  await desktop.getByRole('heading', { level: 1, name: '觀察紀錄' }).waitFor()
  await desktop.waitForFunction(() => window.scrollY === 0 && getComputedStyle(document.querySelector('main')).opacity === '1')
  assert.match(await desktop.title(), /^觀察紀錄/)
  assert.match(await desktop.locator('.logs li').first().innerText(), /042/)
  await desktop.getByRole('button', { name: '改由最舊開始' }).click()
  assert.match(await desktop.locator('.logs li').first().innerText(), /017/)

  step = '研究員名冊'
  await desktop.getByRole('link', { name: '研究員名冊' }).click()
  const cards = desktop.locator('.staff-card')
  await cards.first().waitFor()
  const total = await cards.count()
  await desktop.getByRole('button', { name: '值班中', exact: true }).click()
  await desktop.waitForFunction((n) => {
    const shown = [...document.querySelectorAll('.staff-card')]
    return shown.length > 0 && shown.length < n && shown.every((card) => card.querySelector('.duty'))
  }, total)
  await cards.first().click()
  await desktop.getByRole('dialog').getByText('給樣本的備註').waitFor()
  await desktop.keyboard.press('Escape')
  await desktop.getByRole('dialog').waitFor({ state: 'detached' })

  step = '菜單'
  await desktop.getByRole('link', { name: '研究介質' }).click()
  await desktop.getByRole('heading', { name: /黑咖啡/ }).waitFor()
  assert.equal(await desktop.getByText('已封存的測試品').count(), 0)
  await desktop.getByRole('button', { name: /培養基/ }).click()
  await desktop.getByRole('heading', { name: /厚片吐司/ }).waitFor()
  await desktop.getByRole('heading', { name: /黑咖啡/ }).waitFor({ state: 'detached' })

  step = '直接打開內頁網址'
  const direct = await open(1366, 800, 'booking/')
  await direct.getByRole('heading', { level: 1, name: '棲息預約' }).waitFor()

  step = '後台入口'
  assert.equal(await desktop.locator('a[href*="admin"]').count(), 0)
  const admin = await open(1366, 800, 'admin/')
  await admin.getByRole('heading', { name: '內部登入' }).waitFor()
  assert.equal(await admin.getByRole('navigation').count(), 0)

  step = '手機版'
  const phone = await open(390, 844)
  await phone.getByRole('heading', { level: 1, name: '巢．研究所' }).waitFor()
  await noSidewaysScroll(phone)
  await phone.getByRole('button', { name: '目錄' }).click()
  await phone.getByRole('link', { name: '研究員名冊' }).click()
  await phone.getByRole('heading', { level: 1, name: '研究員名冊' }).waitFor()
  await phone.getByRole('button', { name: '目錄' }).waitFor()
  await noSidewaysScroll(phone)

  assert.deepEqual(problems, [])
  console.log('全部通過')
} catch (error) {
  const text = `${step}: ${error.message} ${problems.join(' | ')}`.replaceAll('\n', ' ')
  console.log(`::error title=網站測試失敗::${text}`)
  process.exitCode = 1
} finally {
  await browser.close()
  await server?.close()
  await env?.clearFirestore()
  await env?.cleanup()
}
