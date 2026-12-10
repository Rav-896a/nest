import { useEffect, useState } from 'react'
import { addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase.js'
import { formatDate, formatTime, today, upcoming } from '../dates.js'
import useLive from './useLive.js'

const ANSWERS = [
  { id: 'yes', name: '可以' },
  { id: 'maybe', name: '可能' },
  { id: 'no', name: '不行' },
]
const STATUS = { draft: '徵求中', confirmed: '已公告', cancelled: '已取消' }
const FAILED = '沒有儲存成功，請檢查網路後再試一次。'

function ShiftForm({ shift, onDone }) {
  const [message, setMessage] = useState('')

  async function submit(event) {
    event.preventDefault()
    const f = event.currentTarget.elements
    const data = {
      date: f.date.value,
      start: f.start.value,
      end: f.end.value,
      title: f.title.value.trim(),
      publicNote: f.publicNote.value.trim(),
    }
    try {
      if (shift) await updateDoc(doc(db, 'shifts', shift.id), data)
      else await addDoc(collection(db, 'shifts'), { ...data, status: 'draft', published: false, onDuty: [] })
      onDone(shift ? '已更新營業日。' : '已新增營業日，大家可以開始填寫能不能來。')
    } catch {
      setMessage(FAILED)
    }
  }

  return (
    <form className="admin-form shift-form" onSubmit={submit}>
      <div className="shift-form-row">
        <label>日期<input name="date" type="date" required defaultValue={shift?.date ?? ''} /></label>
        <label>開始<input name="start" type="time" defaultValue={shift?.start ?? '21:00'} /></label>
        <label>結束<input name="end" type="time" defaultValue={shift?.end ?? '23:00'} /></label>
      </div>
      <label>活動名稱<input name="title" defaultValue={shift?.title ?? ''} /><small>選填，例如「聖誕特別營業」。</small></label>
      <label>對外說明<textarea name="publicNote" rows={2} defaultValue={shift?.publicNote ?? ''} /><small>選填，公告後會顯示在首頁。</small></label>
      <p role="status" className="admin-message">{message}</p>
      <div className="admin-actions">
        <button type="submit" className="button">{shift ? '儲存營業日' : '新增營業日'}</button>
        <button type="button" className="text-button" onClick={() => onDone('')}>取消</button>
      </div>
    </form>
  )
}

function ShiftCard({ shift, member, myId, researchers, isAdmin }) {
  const [signups, setSignups] = useState([])
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const mine = signups.find((s) => s.id === myId)
  const ref = doc(db, 'shifts', shift.id)

  useEffect(
    () => onSnapshot(collection(db, 'shifts', shift.id, 'signups'), (s) => setSignups(s.docs.map((d) => ({ id: d.id, ...d.data() })))),
    [shift.id],
  )

  async function run(action, done) {
    try {
      await action()
      setMessage(done)
    } catch {
      setMessage(FAILED)
    }
  }

  const answer = (id) => run(
    () => setDoc(doc(db, 'shifts', shift.id, 'signups', myId), { answer: id, name: member.name, note: mine?.note ?? '' }),
    `已回覆「${ANSWERS.find((a) => a.id === id).name}」。`,
  )
  const saveNote = (note) => mine && note !== mine.note && run(
    () => setDoc(doc(db, 'shifts', shift.id, 'signups', myId), { ...mine, id: undefined, note }),
    '已儲存備註。',
  )
  const setStatus = (status, done) => run(() => updateDoc(ref, { status, published: status !== 'draft' }), done)
  const toggleDuty = (id, on) => run(() => updateDoc(ref, { onDuty: on ? arrayUnion(id) : arrayRemove(id) }), '已更新值班研究員。')

  async function remove() {
    if (!window.confirm(`確定要永久刪除 ${formatDate(shift.date)} 的營業日嗎？刪除後無法復原。`)) return
    run(() => deleteDoc(ref), '')
  }

  if (editing) return <li className="shift"><ShiftForm shift={shift} onDone={(done) => { setEditing(false); setMessage(done) }} /></li>

  return (
    <li className={`shift shift-${shift.status}`}>
      <div className="shift-head">
        <h3>{formatDate(shift.date)}　{formatTime(shift)}</h3>
        <span className="shift-status">{STATUS[shift.status]}</span>
      </div>
      {shift.title && <p><strong>{shift.title}</strong></p>}
      {shift.publicNote && <p>對外說明：{shift.publicNote}</p>}

      <div className="shift-block">
        <p className="shift-label">我能不能來</p>
        <div className="choices" role="group" aria-label="我能不能來">
          {ANSWERS.map((a) => (
            <button key={a.id} type="button" aria-pressed={mine?.answer === a.id} onClick={() => answer(a.id)}>{a.name}</button>
          ))}
        </div>
        {mine && (
          <label className="shift-note">
            備註
            <input defaultValue={mine.note} placeholder="例如：22 點後才能到" onBlur={(e) => saveNote(e.target.value.trim())} />
          </label>
        )}
      </div>

      <div className="shift-block">
        <p className="shift-label">大家的回覆</p>
        {signups.length === 0 ? <p>還沒有人回覆。</p> : (
          <ul className="signups">
            {ANSWERS.map((a) => signups.filter((s) => s.answer === a.id).map((s) => (
              <li key={s.id}><span className={`answer answer-${a.id}`}>{a.name}</span>{s.name}{s.note && `：${s.note}`}</li>
            )))}
          </ul>
        )}
      </div>

      <fieldset className="shift-block">
        <legend className="shift-label">值班研究員（公告後顯示在前台）</legend>
        <div className="duty-list">
          {researchers.map((r) => (
            <label key={r.id} className="check">
              <input type="checkbox" checked={shift.onDuty?.includes(r.id) ?? false} onChange={(e) => toggleDuty(r.id, e.target.checked)} />
              {r.name}
            </label>
          ))}
        </div>
        {researchers.length === 0 && <p>還沒有研究員資料，請先到「研究員」分頁新增。</p>}
      </fieldset>

      <p role="status" className="admin-message">{message}</p>
      <div className="admin-actions">
        {shift.status === 'draft' && <button type="button" className="button" onClick={() => setStatus('confirmed', '已公告，首頁會顯示這個營業日。')}>公告營業</button>}
        {shift.status === 'confirmed' && <button type="button" className="text-button" onClick={() => setStatus('cancelled', '已取消，首頁會標示這天取消營業。')}>取消營業</button>}
        {shift.status !== 'draft' && <button type="button" className="text-button" onClick={() => setStatus('draft', '已改回徵求中，首頁不再顯示。')}>改回徵求中</button>}
        {shift.status === 'cancelled' && <button type="button" className="text-button" onClick={() => setStatus('confirmed', '已恢復營業。')}>恢復營業</button>}
        <button type="button" className="text-button" onClick={() => setEditing(true)}>修改時間與說明</button>
        {isAdmin && <button type="button" className="text-button danger" onClick={remove}>永久刪除</button>}
      </div>
    </li>
  )
}

export default function Schedule({ member, myId, isAdmin }) {
  const shifts = useLive('shifts')
  const researchers = useLive('researchers')
  const [adding, setAdding] = useState(false)
  const [showPast, setShowPast] = useState(false)
  const [message, setMessage] = useState('')

  if (shifts.status === 'loading') return <p>讀取中…</p>
  if (shifts.status === 'error') return <p className="admin-message">讀不到排班資料，請重新整理頁面。</p>

  const list = showPast
    ? [...shifts.items].filter((s) => s.date < today()).sort((a, b) => b.date.localeCompare(a.date))
    : upcoming(shifts.items)
  const activeResearchers = researchers.items.filter((r) => !r.archived).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  return (
    <div>
      <p>先新增營業日，大家回覆能不能來，決定值班研究員後按「公告營業」，首頁就會顯示。</p>
      {adding
        ? <ShiftForm onDone={(done) => { setAdding(false); setMessage(done) }} />
        : (
          <div className="admin-actions">
            <button type="button" className="button" onClick={() => { setAdding(true); setMessage('') }}>新增營業日</button>
            <button type="button" className="text-button" onClick={() => setShowPast(!showPast)}>{showPast ? '看接下來的營業日' : '看過去的營業日'}</button>
          </div>
        )}
      <p role="status" className="admin-message">{message}</p>
      <ul className="shifts">
        {list.map((shift) => (
          <ShiftCard key={shift.id} shift={shift} member={member} myId={myId} researchers={activeResearchers} isAdmin={isAdmin} />
        ))}
      </ul>
      {list.length === 0 && <p>{showPast ? '沒有過去的營業日。' : '目前沒有安排營業日。'}</p>}
    </div>
  )
}
