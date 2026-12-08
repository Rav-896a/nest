import { useEffect, useState } from 'react'
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase.js'

const ROLES = { admin: '管理員', staff: '組員' }

export default function Members({ myId }) {
  const [members, setMembers] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(
    () => onSnapshot(
      collection(db, 'members'),
      (snapshot) => setMembers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setMessage('讀不到組員名單，請重新整理頁面。'),
    ),
    [],
  )

  async function save(id, data, done) {
    try {
      await setDoc(doc(db, 'members', id), data)
      setMessage(done)
      return true
    } catch {
      setMessage('沒有儲存成功，請確認網路與開通碼後再試一次。')
      return false
    }
  }

  async function add(event) {
    event.preventDefault()
    const form = event.currentTarget
    const id = form.elements.code.value.trim()
    const name = form.elements.name.value.trim()
    if (!/^[A-Za-z0-9]{10,128}$/.test(id) || !name) return setMessage('請填寫名稱，並貼上完整的開通碼。')
    if (members?.some((m) => m.id === id)) return setMessage('這個帳號已經在名單裡了。')
    if (await save(id, { name, role: 'staff', active: true }, `已開通${name}的帳號。`)) form.reset()
  }

  return (
    <section className="admin-section">
      <h2>組員帳號</h2>
      <ul className="admin-list">
        {members?.map(({ id, ...member }) => (
          <li key={id}>
            <span><strong>{member.name}</strong>　{ROLES[member.role]}{!member.active && '（已停用）'}</span>
            {id === myId ? <span>這是您</span> : (
              <button
                type="button" className="text-button"
                onClick={() => save(id, { ...member, active: !member.active }, member.active ? `已停用${member.name}的帳號。` : `已恢復${member.name}的帳號。`)}
              >
                {member.active ? '停用' : '恢復'}{member.name}
              </button>
            )}
          </li>
        ))}
      </ul>
      <form className="admin-form" onSubmit={add}>
        <h3>開通新組員</h3>
        <p>請組員先登入一次，把畫面上的開通碼傳給您。</p>
        <label>名稱<input name="name" required maxLength={30} /></label>
        <label>開通碼<input name="code" required autoComplete="off" /></label>
        <p role="status" className="admin-message">{message}</p>
        <button type="submit" className="button">開通帳號</button>
      </form>
    </section>
  )
}
