import { useEffect, useRef, useState } from 'react'
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc, where, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'
import Choices from '../components/Choices.jsx'
import { formatGil, orderNumber, ORDER_STATUS } from '../ordering.js'

const FAILED = '沒有儲存成功，請檢查網路後再試一次。'
const RECENT = 24 * 60 * 60 * 1000
// 每個狀態的下一步
const NEXT = { new: ['accepted', '接單'], accepted: ['delivered', '已送達'], delivered: ['paid', '已結帳'] }
const FILTERS = [
  { id: 'active', name: '進行中' },
  { id: 'done', name: '已結帳或取消' },
  { id: 'report', name: '待寄報告' },
]

const newCode = () => String(Math.floor(1000 + Math.random() * 9000))

// 開放／停止點餐。通行碼存成 passcodes/{通行碼}，客人讀不到，只有資料庫能核對
function Gate() {
  const [state, setState] = useState(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => onSnapshot(doc(db, 'site', 'ordering'), (s) => setState(s.data() ?? { open: false }), () => setMessage('讀不到點餐狀態，請重新整理頁面。')), [])

  async function open(code = newCode()) {
    try {
      const batch = writeBatch(db)
      if (code) batch.delete(doc(db, 'passcodes', code))
      batch.set(doc(db, 'passcodes', code), { active: true })
      batch.set(doc(db, 'site', 'ordering'), { open: true })
      batch.set(doc(db, 'staffOnly', 'ordering'), { code })
      await batch.commit()
      setMessage(`已開放點餐，今天的通行碼是 ${code}。`)
    } catch {
      setMessage(FAILED)
    }
  }

  async function close() {
    try {
      const batch = writeBatch(db)
      if (code) batch.delete(doc(db, 'passcodes', code))
      batch.set(doc(db, 'site', 'ordering'), { open: false })
      batch.set(doc(db, 'staffOnly', 'ordering'), { code: '' })
      await batch.commit()
      setMessage('已停止點餐，通行碼也已失效。')
    } catch {
      setMessage(FAILED)
    }
  }

  useEffect(() => onSnapshot(doc(db, 'staffOnly', 'ordering'), (s) => setCode(s.data()?.code ?? ''), () => {}), [])

  if (!state) return <p>讀取中…</p>
  const isOpen = state.open && code

  return (
    <div className={`gate ${isOpen ? 'gate-open' : ''}`}>
      <p className="gate-state">{isOpen ? '網站點餐開放中' : '網站點餐已關閉'}</p>
      {isOpen && <p>今天的通行碼：<strong className="gate-code">{code}</strong>　請在遊戲內告訴客人，或放進迎客巨集。</p>}
      <div className="admin-actions">
        {isOpen ? (
          <>
            <button type="button" className="button" onClick={close}>停止點餐</button>
            <button type="button" className="text-button" onClick={() => open()}>換一組通行碼</button>
          </>
        ) : <button type="button" className="button" onClick={() => open()}>開放點餐</button>}
      </div>
      <p role="status" className="admin-message">{message}</p>
    </div>
  )
}

function OrderCard({ order, isAdmin, fresh }) {
  const [message, setMessage] = useState('')
  const ref = doc(db, 'orders', order.id)
  const run = async (change, done) => {
    try {
      await updateDoc(ref, change)
      setMessage(done)
    } catch {
      setMessage(FAILED)
    }
  }
  const next = NEXT[order.status]
  const reports = order.items.filter((i) => i.needsEmail)
  const time = order.createdAt?.toDate?.().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })

  async function copy() {
    try {
      await navigator.clipboard.writeText(order.email)
      setMessage('已複製信箱。')
    } catch {
      setMessage('無法自動複製，請手動選取信箱。')
    }
  }

  async function remove() {
    if (!window.confirm(`確定要永久刪除單號 ${orderNumber(order.id)} 嗎？刪除後無法復原。`)) return
    try {
      await deleteDoc(ref)
    } catch {
      setMessage(FAILED)
    }
  }

  return (
    <li className={`order order-${order.status} ${fresh ? 'order-fresh' : ''}`}>
      <div className="shift-head">
        <h3>{order.name}　<span className="record-id">#{orderNumber(order.id)}</span></h3>
        <span className="shift-status">{ORDER_STATUS[order.status]?.staff}</span>
      </div>
      <p>{order.nest}{order.spot && `｜${order.spot}`}{time && `　${time}`}</p>
      <ul className="order-items">
        {order.items.map((i) => <li key={i.id}>{i.name}{i.plain && `（${i.plain}）`} × {i.qty}</li>)}
      </ul>
      <p>合計 <strong>{formatGil(order.total)}</strong></p>
      {order.note && <p>備註：{order.note}</p>}
      {reports.length > 0 && (
        <div className="order-report">
          <p>研究報告寄送：<span className="order-email">{order.email}</span>　{order.reportSent ? '已寄出' : '尚未寄出'}</p>
          <div className="admin-actions">
            <button type="button" className="text-button" onClick={copy}>複製信箱</button>
            <button type="button" className="text-button" onClick={() => run({ reportSent: !order.reportSent }, order.reportSent ? '已改回尚未寄出。' : '已標記報告寄出。')}>
              {order.reportSent ? '改回尚未寄出' : '標記報告已寄出'}
            </button>
          </div>
        </div>
      )}
      <p role="status" className="admin-message">{message}</p>
      <div className="admin-actions">
        {next && <button type="button" className="button" onClick={() => run({ status: next[0] }, `已改為「${ORDER_STATUS[next[0]].staff}」。`)}>{next[1]}</button>}
        {order.status !== 'cancelled' && order.status !== 'paid' && (
          <button type="button" className="text-button" onClick={() => run({ status: 'cancelled' }, '已取消這張單。')}>取消訂單</button>
        )}
        {order.status === 'cancelled' && <button type="button" className="text-button" onClick={() => run({ status: 'new' }, '已恢復成新訂單。')}>恢復訂單</button>}
        {order.status === 'paid' && <button type="button" className="text-button" onClick={() => run({ status: 'delivered' }, '已改回已送達。')}>改回未結帳</button>}
        {isAdmin && <button type="button" className="text-button danger" onClick={remove}>永久刪除</button>}
      </div>
    </li>
  )
}

export default function Orders({ isAdmin }) {
  const [orders, setOrders] = useState(null)
  const [filter, setFilter] = useState('active')
  const [fresh, setFresh] = useState(new Set())
  const seen = useRef(null)

  useEffect(() => onSnapshot(
    query(collection(db, 'orders'), where('createdAt', '>=', new Date(Date.now() - RECENT)), orderBy('createdAt', 'desc')),
    (s) => {
      const list = s.docs.map((d) => ({ id: d.id, ...d.data() }))
      // 第一次讀取之後才出現的訂單，標成新進來的
      if (seen.current) setFresh(new Set(list.filter((o) => !seen.current.has(o.id)).map((o) => o.id)))
      seen.current = new Set(list.map((o) => o.id))
      setOrders(list)
    },
    () => setOrders('error'),
  ), [])

  const waiting = Array.isArray(orders) ? orders.filter((o) => o.status === 'new').length : 0
  useEffect(() => {
    document.title = waiting ? `(${waiting}) 新訂單｜NEST 內部` : 'NEST 內部'
    return () => { document.title = 'NEST 內部' }
  }, [waiting])

  if (orders === 'error') return <><Gate /><p className="admin-message">讀不到訂單，請重新整理頁面。</p></>

  const shown = (orders ?? []).filter((o) => {
    if (filter === 'done') return o.status === 'paid' || o.status === 'cancelled'
    if (filter === 'report') return o.status !== 'cancelled' && o.items.some((i) => i.needsEmail) && !o.reportSent
    return o.status !== 'paid' && o.status !== 'cancelled'
  })
  // 進行中的單：最早的排最上面，先來先做
  if (filter === 'active') shown.reverse()

  return (
    <div>
      <Gate />
      <h2 className="orders-title">最近 24 小時的訂單{waiting > 0 && `（${waiting} 張新訂單）`}</h2>
      <Choices label="訂單篩選" options={FILTERS} value={filter} onChange={setFilter} />
      {orders === null ? <p>讀取中…</p> : (
        <ul className="shifts">
          {shown.map((o) => <OrderCard key={o.id} order={o} isAdmin={isAdmin} fresh={fresh.has(o.id)} />)}
        </ul>
      )}
      {orders && shown.length === 0 && <p>目前沒有訂單。</p>}
    </div>
  )
}
