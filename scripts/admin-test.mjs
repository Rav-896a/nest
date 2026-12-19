// 用假的 Firebase 測試資料庫權限與後台登入。由 npm run test:admin 執行，不會碰到正式資料。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const PASSWORD = 'test-only-password'
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
let step = ''
let env, server, browser

async function createAccount(email) {
  const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=test', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
  })
  return (await response.json()).localId
}

async function testRules() {
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore()
    await setDoc(doc(db, 'members/boss'), { name: '店長', role: 'admin', active: true })
    await setDoc(doc(db, 'members/staff'), { name: '組員', role: 'staff', active: true })
    await setDoc(doc(db, 'members/former'), { name: '前組員', role: 'staff', active: false })
    await setDoc(doc(db, 'menu/coffee'), { name: '咖啡', archived: false })
    await setDoc(doc(db, 'menu/old'), { name: '舊品項', archived: true })
    await setDoc(doc(db, 'secret/x'), { value: 1 })
    await setDoc(doc(db, 'categories/hidden'), { name: '封存分類', archived: true })
  })
  const as = (uid) => env.authenticatedContext(uid).firestore()
  const visitor = env.unauthenticatedContext().firestore()
  const boss = as('boss')
  const staff = as('staff')
  const newMember = { name: '新人', role: 'staff', active: true }

  // 訪客、自行註冊的陌生帳號、已停用的組員，待遇都一樣
  for (const [who, db] of [['訪客', visitor], ['陌生帳號', as('stranger')], ['已停用組員', as('former')]]) {
    step = `權限：${who}`
    await assertSucceeds(getDoc(doc(db, 'menu/coffee')))
    await assertSucceeds(getDocs(query(collection(db, 'menu'), where('archived', '==', false))))
    await assertFails(getDoc(doc(db, 'menu/old')))
    await assertFails(getDocs(collection(db, 'menu')))
    await assertFails(setDoc(doc(db, 'menu/hack'), { name: 'x', archived: false }))
    await assertFails(updateDoc(doc(db, 'menu/coffee'), { name: 'x' }))
    await assertFails(deleteDoc(doc(db, 'menu/coffee')))
    await assertFails(getDocs(collection(db, 'members')))
    await assertFails(getDoc(doc(db, 'members/boss')))
    await assertFails(getDoc(doc(db, 'secret/x')))
    await assertFails(getDoc(doc(db, 'categories/hidden')))
  }
  step = '權限：自行開通'
  await assertFails(setDoc(doc(as('stranger'), 'members/stranger'), newMember))
  await assertFails(updateDoc(doc(as('former'), 'members/former'), { active: true }))

  step = '權限：網站文字'
  await assertSucceeds(getDoc(doc(visitor, 'site/text')))
  await assertFails(setDoc(doc(visitor, 'site/text'), { shopServer: 'x' }))
  await assertFails(setDoc(doc(as('stranger'), 'site/text'), { shopServer: 'x' }))
  await assertFails(setDoc(doc(staff, 'site/other'), { shopServer: 'x' }))
  await assertSucceeds(setDoc(doc(staff, 'site/text'), { shopServer: 'x' }))
  await assertFails(deleteDoc(doc(staff, 'site/text')))
  await assertSucceeds(deleteDoc(doc(boss, 'site/text')))

  step = '權限：排班'
  const shift = { date: '2026-12-20', start: '21:00', end: '23:00', title: '', publicNote: '', onDuty: [] }
  await assertSucceeds(setDoc(doc(staff, 'shifts/a'), { ...shift, status: 'draft', published: false }))
  await assertFails(setDoc(doc(staff, 'shifts/bad'), { ...shift, status: 'draft', published: true }))
  await assertFails(getDoc(doc(visitor, 'shifts/a')))
  await assertFails(setDoc(doc(as('stranger'), 'shifts/x'), { ...shift, status: 'draft', published: false }))
  await assertSucceeds(updateDoc(doc(staff, 'shifts/a'), { status: 'confirmed', published: true }))
  await assertSucceeds(getDoc(doc(visitor, 'shifts/a')))
  await assertSucceeds(getDocs(query(collection(visitor, 'shifts'), where('published', '==', true))))
  await assertFails(getDocs(collection(visitor, 'shifts')))
  await assertSucceeds(setDoc(doc(staff, 'shifts/a/signups/staff'), { answer: 'yes', name: '組員', note: '' }))
  await assertFails(setDoc(doc(staff, 'shifts/a/signups/boss'), { answer: 'no', name: '店長', note: '' }))
  await assertFails(setDoc(doc(staff, 'shifts/a/signups/staff'), { answer: 'sure', name: '組員', note: '' }))
  await assertFails(getDocs(collection(visitor, 'shifts/a/signups')))
  await assertFails(deleteDoc(doc(staff, 'shifts/a')))
  await assertSucceeds(deleteDoc(doc(boss, 'shifts/a')))

  step = '權限：點餐'
  const order = (code) => ({
    name: '測試客人', nest: '單人獨居巢', spot: '', email: '', note: '', code,
    items: [{ id: 'latte', name: '拿鐵', plain: '', price: 4000, qty: 1, needsEmail: false }],
    total: 4000, status: 'new', reportSent: false, createdAt: serverTimestamp(),
  })
  await assertFails(addDoc(collection(visitor, 'orders'), order('1234')))
  await assertFails(setDoc(doc(visitor, 'site/ordering'), { open: true }))
  await assertFails(setDoc(doc(visitor, 'passcodes/1234'), { active: true }))
  await assertSucceeds(setDoc(doc(staff, 'site/ordering'), { open: true }))
  await assertSucceeds(setDoc(doc(staff, 'passcodes/1234'), { active: true }))
  await assertFails(getDoc(doc(visitor, 'passcodes/1234')))
  await assertFails(getDocs(collection(visitor, 'passcodes')))
  await assertFails(getDoc(doc(visitor, 'staffOnly/ordering')))
  await assertFails(addDoc(collection(visitor, 'orders'), order('9999')))
  await assertFails(addDoc(collection(visitor, 'orders'), { ...order('1234'), status: 'paid' }))
  await assertFails(addDoc(collection(visitor, 'orders'), { ...order('1234'), name: '' }))
  const placed = await assertSucceeds(addDoc(collection(visitor, 'orders'), order('1234')))
  await assertSucceeds(getDoc(doc(visitor, 'orders', placed.id)))
  await assertFails(getDocs(collection(visitor, 'orders')))
  await assertFails(getDocs(collection(as('stranger'), 'orders')))
  await assertFails(updateDoc(doc(visitor, 'orders', placed.id), { status: 'paid' }))
  await assertSucceeds(getDocs(collection(staff, 'orders')))
  await assertSucceeds(updateDoc(doc(staff, 'orders', placed.id), { status: 'accepted' }))
  await assertFails(updateDoc(doc(staff, 'orders', placed.id), { total: 1 }))
  await assertFails(updateDoc(doc(staff, 'orders', placed.id), { status: 'free' }))
  await assertFails(deleteDoc(doc(staff, 'orders', placed.id)))
  await assertSucceeds(deleteDoc(doc(boss, 'orders', placed.id)))
  await assertSucceeds(setDoc(doc(staff, 'site/ordering'), { open: false }))
  await assertFails(addDoc(collection(visitor, 'orders'), order('1234')))

  step = '權限：組員'
  await assertSucceeds(getDocs(collection(staff, 'menu')))
  await assertSucceeds(setDoc(doc(staff, 'menu/tea'), { name: '茶', archived: false }))
  await assertSucceeds(updateDoc(doc(staff, 'menu/tea'), { archived: true }))
  await assertFails(deleteDoc(doc(staff, 'menu/tea')))
  await assertFails(updateDoc(doc(staff, 'members/staff'), { role: 'admin' }))
  await assertFails(setDoc(doc(staff, 'members/new'), newMember))
  await assertFails(deleteDoc(doc(staff, 'members/former')))
  await assertFails(getDoc(doc(staff, 'secret/x')))

  step = '權限：管理員'
  await assertSucceeds(deleteDoc(doc(boss, 'menu/tea')))
  await assertSucceeds(setDoc(doc(boss, 'members/new'), newMember))
  await assertFails(setDoc(doc(boss, 'members/new2'), { ...newMember, role: 'god' }))
  await assertFails(updateDoc(doc(boss, 'members/boss'), { active: false }))
  await assertFails(deleteDoc(doc(boss, 'members/boss')))
  await env.clearFirestore()
}

async function testAdminPage() {
  const bossId = await createAccount('boss@example.com')
  const staffId = await createAccount('staff@example.com')
  await env.withSecurityRulesDisabled((context) =>
    setDoc(doc(context.firestore(), 'members', bossId), { name: '店長', role: 'admin', active: true }))

  server = await preview({ build: { outDir: 'dist-emulator' }, preview: { port: 4174, strictPort: true } })
  browser = await chromium.launch({ channel: 'chrome' })
  const problems = []
  const signIn = async (email, password = PASSWORD) => {
    const page = await (await browser.newContext()).newPage()
    page.setDefaultTimeout(15000)
    page.on('pageerror', (e) => problems.push(e.message))
    await page.goto('http://localhost:4174/nest/admin')
    await page.getByLabel('電子郵件').fill(email)
    await page.getByLabel('密碼').fill(password)
    await page.getByRole('button', { name: '登入', exact: true }).click()
    return page
  }

  step = '後台：密碼錯誤'
  const wrong = await signIn('boss@example.com', 'wrong-password')
  await wrong.getByText('帳號或密碼不正確').waitFor()

  step = '後台：未開通的帳號'
  const staff = await signIn('staff@example.com')
  await staff.getByRole('heading', { name: '帳號尚未開通' }).waitFor()
  assert.equal(await staff.locator('.admin-code').innerText(), staffId)

  step = '後台：管理員開通組員'
  const boss = await signIn('boss@example.com')
  await boss.getByRole('heading', { name: '店長，您好' }).waitFor()
  await boss.getByRole('button', { name: '組員帳號' }).click()
  await boss.getByLabel('名稱').fill('小榛')
  await boss.getByLabel('開通碼').fill(staffId)
  await boss.getByRole('button', { name: '開通帳號' }).click()
  await boss.getByText('已開通小榛的帳號').waitFor()

  step = '後台：組員畫面自動更新'
  await staff.getByRole('heading', { name: '小榛，您好' }).waitFor()
  assert.equal(await staff.getByText('組員帳號').count(), 0)

  step = '後台：匯入與編輯菜單'
  const stored = async (path) => {
    let data
    await env.withSecurityRulesDisabled(async (c) => { data = (await getDoc(doc(c.firestore(), path))).data() })
    return data
  }
  await boss.getByRole('button', { name: '菜單', exact: true }).click()
  await boss.getByRole('button', { name: '匯入範例資料' }).click()
  await boss.getByRole('button', { name: '一號刺激劑（黑咖啡）' }).click()
  await boss.getByLabel('價格（Gil）').fill('3200')
  await boss.getByRole('button', { name: '儲存' }).click()
  await boss.getByText('已儲存').waitFor()
  assert.equal((await stored('menu/black-coffee')).price, 3200)
  assert.equal((await stored('categories/stimulant')).name, '刺激劑')

  step = '後台：組員封存，但不能永久刪除'
  await staff.getByRole('button', { name: '菜單', exact: true }).click()
  await staff.getByRole('button', { name: '一號刺激劑（黑咖啡）' }).click()
  assert.equal(await staff.getByLabel('價格（Gil）').inputValue(), '3200')
  assert.equal(await staff.getByRole('button', { name: '永久刪除' }).count(), 0)
  await staff.getByRole('button', { name: '封存', exact: true }).click()
  await staff.getByText('已封存，前台不再顯示').waitFor()
  assert.equal((await stored('menu/black-coffee')).archived, true)
  await boss.getByRole('button', { name: '取消封存' }).waitFor()

  step = '後台：新增後永久刪除'
  await boss.getByRole('button', { name: '新增品項' }).click()
  await boss.getByLabel('分類').selectOption('medium')
  await boss.getByLabel('研究所品名').fill('測試培養基')
  await boss.getByRole('button', { name: '儲存' }).click()
  await boss.getByText('已新增').waitFor()
  boss.once('dialog', (dialog) => dialog.accept())
  await boss.getByRole('button', { name: '永久刪除' }).click()
  await boss.getByText('已永久刪除').waitFor()
  assert.equal(await boss.getByRole('button', { name: /測試培養基/ }).count(), 0)

  step = '後台：研究員截圖'
  await boss.getByRole('button', { name: '研究員', exact: true }).click()
  await boss.getByRole('button', { name: '匯入範例資料' }).click()
  await boss.getByRole('button', { name: /蕨/ }).click()
  await boss.locator('input[type=file]').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') })
  await boss.getByRole('img', { name: '目前的截圖' }).waitFor()
  await boss.getByRole('button', { name: '儲存' }).click()
  await boss.getByText('已儲存').waitFor()
  assert.match((await stored('researchers/r-01')).photo, /^data:image\/(webp|jpeg);base64,/)

  step = '後台：修改網站文字'
  await boss.getByRole('button', { name: '網站文字' }).click()
  await boss.getByLabel('伺服器').fill('Mana／Elemental')
  await boss.getByLabel('條文').fill('第一條測試規則\n第二條測試規則')
  await boss.getByRole('button', { name: '儲存網站文字' }).click()
  await boss.getByText('已儲存，首頁重新整理後就會看到').waitFor()
  const home = await (await browser.newContext()).newPage()
  await home.goto('http://localhost:4174/nest/')
  await home.getByText('Mana／Elemental').waitFor()
  assert.equal(await home.locator('.rules li').count(), 2)
  assert.ok((await stored('site/text')).preface.includes('星海彼端'))

  step = '後台：排班'
  const now = new Date()
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  await boss.getByRole('button', { name: '排班', exact: true }).click()
  await boss.getByRole('button', { name: '新增營業日' }).click()
  await boss.getByLabel('日期').fill(day)
  await boss.getByLabel('活動名稱').fill('測試營業')
  await boss.getByRole('button', { name: '新增營業日' }).click()
  await boss.getByText('已新增營業日').waitFor()
  await staff.getByRole('button', { name: '排班', exact: true }).click()
  await staff.getByRole('button', { name: '可以', exact: true }).click()
  await staff.getByText('已回覆「可以」').waitFor()
  await boss.locator('.signups').getByText('小榛').waitFor()
  await boss.getByRole('checkbox', { name: '蕨' }).click()
  await boss.getByRole('checkbox', { name: '蕨', checked: true }).waitFor()
  await boss.getByText('已更新值班研究員').waitFor()
  await boss.getByRole('button', { name: '公告營業' }).click()
  await boss.getByText('已公告').first().waitFor()
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto('http://localhost:4174/nest/')
  await visitor.getByText('測試營業').waitFor()
  await visitor.getByText('值班：蕨').waitFor()
  await visitor.goto('http://localhost:4174/nest/staff')
  await visitor.getByRole('button', { name: '查看蕨的檔案' }).getByText('值班中').waitFor()

  step = '後台：點餐'
  await boss.getByRole('button', { name: '點餐', exact: true }).click()
  await boss.getByRole('button', { name: '開放點餐' }).click()
  const code = await boss.locator('.gate-code').innerText()
  assert.match(code, /^[0-9]{4}$/)
  const guest = await (await browser.newContext()).newPage()
  guest.on('pageerror', (e) => problems.push(e.message))
  await guest.goto('http://localhost:4174/nest/order')
  await guest.getByRole('button', { name: '多一份緩釋型刺激劑' }).click()
  await guest.getByRole('button', { name: '多一份緩釋型刺激劑' }).click()
  await guest.getByRole('button', { name: '多一份個人研究報告' }).click()
  await guest.getByText('共 18,000 Gil').waitFor()
  await guest.getByLabel('角色名稱').fill('路過的樣本')
  await guest.getByLabel('您在哪一座巢').selectOption('沉睡深巢')
  await guest.getByLabel('信箱').fill('sample@example.com')
  await guest.getByLabel('當日通行碼').fill('0000')
  await guest.getByRole('button', { name: '送出訂單' }).click()
  await guest.getByText('沒有送出成功').waitFor()
  await guest.getByLabel('當日通行碼').fill(code)
  await guest.getByRole('button', { name: '送出訂單' }).click()
  await guest.getByText('已送出，等待研究員確認').waitFor()

  step = '後台：接單與寄報告'
  const card = boss.locator('.order', { hasText: '路過的樣本' })
  await card.getByText('沉睡深巢').waitFor()
  await card.getByText('sample@example.com').waitFor()
  await card.getByRole('button', { name: '接單' }).click()
  await guest.getByText('研究員已接單').waitFor()
  await card.getByRole('button', { name: '標記報告已寄出' }).click()
  await card.getByRole('button', { name: '改回尚未寄出' }).waitFor()
  await staff.getByRole('button', { name: '點餐', exact: true }).click()
  await staff.locator('.order', { hasText: '路過的樣本' }).getByRole('button', { name: '已送達' }).click()
  await guest.getByText('已送達，請慢用').waitFor()
  assert.equal(await staff.getByRole('button', { name: '永久刪除' }).count(), 0)

  step = '後台：停止點餐'
  await boss.getByRole('button', { name: '停止點餐' }).click()
  await guest.getByText('目前沒有開放網站點餐').waitFor()

  step = '後台：停用組員'
  await boss.getByRole('button', { name: '組員帳號' }).click()
  await boss.getByRole('button', { name: '停用小榛' }).click()
  await staff.getByRole('heading', { name: '帳號尚未開通' }).waitFor()

  step = '後台：登出'
  await boss.getByRole('button', { name: '登出' }).click()
  await boss.getByRole('heading', { name: '內部登入' }).waitFor()
  assert.deepEqual(problems, [])
}

try {
  env = await initializeTestEnvironment({
    projectId: 'demo-nest',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  })
  await testRules()
  await testAdminPage()
  console.log('全部通過')
} catch (error) {
  console.log(`::error title=後台測試失敗::${`${step}: ${error.stack}`.replaceAll('\n', ' ')}`)
  process.exitCode = 1
} finally {
  await browser?.close()
  await server?.close()
  await env?.cleanup()
}
process.exit()
