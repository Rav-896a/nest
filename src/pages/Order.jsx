import { useEffect, useState } from 'react'
import { addDoc, collection, doc, onSnapshot, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
import Status from '../components/Status.jsx'
import useContent, { byOrder } from '../useContent.js'
import useSiteText from '../useSiteText.js'
import { formatGil, orderNumber, ORDER_STATUS } from '../ordering.js'

const SAVED = 'nest-orders'
const DAY = 18 * 60 * 60 * 1000

// 送出過的單號記在這台裝置上，方便客人回來看進度（瀏覽器不允許時就不記）
function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(SAVED) ?? '[]').filter((o) => Date.now() - o.at < DAY)
  } catch {
    return []
  }
}
function save(list) {
  try {
    localStorage.setItem(SAVED, JSON.stringify(list))
  } catch {
    // 無痕模式等情況存不了，不影響點餐
  }
}

function MyOrder({ id }) {
  const [order, setOrder] = useState(null)
  useEffect(() => onSnapshot(doc(db, 'orders', id), (s) => setOrder(s.data() ?? null), () => setOrder(null)), [id])
  if (!order) return null
  return (
    <li className={`my-order my-order-${order.status}`}>
      <p className="record-id">樣本單號 {orderNumber(id)}</p>
      <p>{order.items.map((i) => `${i.name}×${i.qty}`).join('、')}</p>
      <p className="my-order-status" role="status">{ORDER_STATUS[order.status]?.guest}</p>
    </li>
  )
}

function useOrdering() {
  const [state, setState] = useState({ status: 'loading' })
  useEffect(() => onSnapshot(
    doc(db, 'site', 'ordering'),
    (s) => setState({ status: 'ready', open: s.data()?.open === true }),
    () => setState({ status: 'error' }),
  ), [])
  return state
}

export default function Order() {
  const ordering = useOrdering()
  const categories = useContent('categories')
  const menu = useContent('menu')
  const text = useSiteText()
  const [mine, setMine] = useState(loadSaved)
  const [cart, setCart] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const ready = categories.status === 'ready' && menu.status === 'ready'
  const items = ready ? menu.items.filter((i) => i.available) : []
  const groups = ready
    ? [...categories.items].sort(byOrder)
      .map((c) => ({ ...c, items: items.filter((i) => i.category === c.id).sort(byOrder) }))
      .filter((c) => c.items.length)
    : []
  const chosen = items.filter((i) => cart[i.id] > 0)
  const total = chosen.reduce((sum, i) => sum + i.price * cart[i.id], 0)
  const needsEmail = chosen.some((i) => i.needsEmail)
  const nests = text ? [text.nestSingleName, text.nestSharedName, text.nestDeepName, '其他位置'] : []

  const setQty = (id, qty) => setCart({ ...cart, [id]: Math.max(0, Math.min(9, qty)) })

  async function submit(event) {
    event.preventDefault()
    if (chosen.length === 0) return setMessage('請先選擇至少一樣品項。')
    const f = event.currentTarget.elements
    setBusy(true)
    setMessage('')
    try {
      const ref = await addDoc(collection(db, 'orders'), {
        name: f.name.value.trim(),
        nest: f.nest.value,
        spot: f.spot.value.trim(),
        email: needsEmail ? f.email.value.trim() : '',
        note: f.note.value.trim(),
        code: f.code.value.trim(),
        items: chosen.map((i) => ({ id: i.id, name: i.name, plain: i.plain ?? '', price: i.price, qty: cart[i.id], needsEmail: Boolean(i.needsEmail) })),
        total,
        status: 'new',
        reportSent: false,
        createdAt: serverTimestamp(),
      })
      const next = [{ id: ref.id, at: Date.now() }, ...mine]
      save(next)
      setMine(next)
      setCart({})
      event.target.reset()
      setMessage(`已送出，樣本單號 ${orderNumber(ref.id)}。研究員確認後，下方的狀態會自動更新。`)
    } catch {
      setMessage('沒有送出成功。請確認通行碼是否正確；若研究員剛停止點餐，請直接在遊戲內告訴研究員。')
    }
    setBusy(false)
  }

  return (
    <article className="sheet page">
      <h1>點餐</h1>
      {mine.length > 0 && (
        <section className="my-orders">
          <h2>您的訂單</h2>
          <ul>{mine.map((o) => <MyOrder key={o.id} id={o.id} />)}</ul>
        </section>
      )}

      {ordering.status === 'loading' && <p className="status">確認營業狀態中…</p>}
      {ordering.status === 'error' && <p className="status">讀不到營業狀態，請重新整理頁面，或直接在遊戲內向研究員點餐。</p>}
      {ordering.status === 'ready' && !ordering.open && (
        <p className="status">目前沒有開放網站點餐。營業時間內，研究員會開放點餐並告訴您當日通行碼。</p>
      )}

      {ordering.status === 'ready' && ordering.open && (
        groups.length === 0 ? <Status states={[categories, menu]} empty="目前沒有可以點的品項，請直接在遊戲內向研究員點餐。" /> : (
          <form className="order-form" onSubmit={submit}>
            {groups.map((group) => (
              <fieldset key={group.id} className="order-group">
                <legend>{group.plain ? `${group.name}（${group.plain}）` : group.name}</legend>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.name}</strong>{item.plain && <small>{item.plain}</small>}
                        <span className="price">{formatGil(item.price)}</span>
                      </div>
                      <div className="qty" role="group" aria-label={`${item.name}的數量`}>
                        <button type="button" aria-label={`少一份${item.name}`} disabled={!cart[item.id]} onClick={() => setQty(item.id, (cart[item.id] ?? 0) - 1)}>−</button>
                        <output aria-live="polite">{cart[item.id] ?? 0}</output>
                        <button type="button" aria-label={`多一份${item.name}`} onClick={() => setQty(item.id, (cart[item.id] ?? 0) + 1)}>＋</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </fieldset>
            ))}

            <div className="order-summary">
              {chosen.length ? (
                <p>已選：{chosen.map((i) => `${i.name}×${cart[i.id]}`).join('、')}　共 <strong>{formatGil(total)}</strong></p>
              ) : <p>還沒有選擇品項。</p>}
            </div>

            <div className="order-fields">
              <label>角色名稱<input name="name" required maxLength={30} autoComplete="nickname" /></label>
              <label>
                您在哪一座巢
                <select name="nest" required defaultValue="">
                  <option value="" disabled>請選擇</option>
                  {nests.map((n) => <option key={n}>{n}</option>)}
                </select>
              </label>
              <label>位置備註<input name="spot" maxLength={50} placeholder="例如：窗邊第二座" /></label>
              {needsEmail && (
                <label>
                  信箱
                  <input name="email" type="email" required maxLength={100} autoComplete="email" />
                  <small>研究報告會寄到這個信箱，只有研究員看得到。</small>
                </label>
              )}
              <label>給研究員的備註<textarea name="note" rows={2} maxLength={200} /></label>
              <label>
                當日通行碼
                <input name="code" required inputMode="numeric" autoComplete="off" maxLength={8} />
                <small>請向在場的研究員索取。</small>
              </label>
            </div>
            <p role="status" className="order-message">{message}</p>
            <button type="submit" className="button" disabled={busy}>送出訂單</button>
            <p className="order-pay">結帳請在遊戲內以 Gil 支付給研究員。</p>
          </form>
        )
      )}
    </article>
  )
}
