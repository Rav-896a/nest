import { useState } from 'react'
import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, setDoc, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'
import { SAMPLES } from '../data/samples.js'
import Field from './Field.jsx'
import { SCHEMAS } from './schemas.js'
import useLive from './useLive.js'

const FAILED = '沒有儲存成功，請檢查網路後再試一次。'

// 一種資料的管理畫面：左邊是清單，右邊是編輯表單
export default function Collection({ kind, isAdmin, lists = {}, importAlso = [] }) {
  const schema = SCHEMAS[kind]
  const live = useLive(kind)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const items = [...live.items].sort((a, b) => a.archived - b.archived || schema.sort(a, b))
  const current = editing?.id ? live.items.find((item) => item.id === editing.id) : null

  function open(item) {
    setMessage('')
    setEditing(item ? { id: item.id, draft: { ...schema.blank, ...item } } : { id: null, draft: { ...schema.blank } })
  }

  async function run(action, done) {
    try {
      await action()
      setMessage(done)
    } catch {
      setMessage(FAILED)
    }
  }

  async function save(event) {
    event.preventDefault()
    const data = {}
    for (const field of schema.fields) {
      const value = editing.draft[field.key]
      data[field.key] = field.type === 'number' ? (Number.isFinite(value) ? value : 0) : value
      if (typeof data[field.key] === 'string') data[field.key] = data[field.key].trim()
    }
    if (editing.id) {
      await run(() => setDoc(doc(db, kind, editing.id), { ...data, archived: current?.archived ?? false }), '已儲存。')
    } else {
      await run(async () => {
        const ref = await addDoc(collection(db, kind), { ...data, archived: false })
        setEditing({ id: ref.id, draft: data })
      }, '已新增。')
    }
  }

  function toggleArchive() {
    const archived = !current.archived
    run(() => updateDoc(doc(db, kind, current.id), { archived }), archived ? '已封存，前台不再顯示。' : '已取消封存，前台會重新顯示。')
  }

  async function remove() {
    if (!window.confirm(`確定要永久刪除「${schema.label(current)}」嗎？刪除後無法復原。`)) return
    try {
      await deleteDoc(doc(db, kind, current.id))
      setEditing(null)
      setMessage('已永久刪除。')
    } catch {
      setMessage(FAILED)
    }
  }

  function importSamples() {
    run(async () => {
      const batch = writeBatch(db)
      // 一起匯入的資料（例如菜單分類）只在它還是空的時候匯入，不覆蓋已經改過的內容
      const extra = []
      for (const name of importAlso) {
        if ((await getDocs(query(collection(db, name), limit(1)))).empty) extra.push(name)
      }
      for (const name of [...extra, kind]) {
        for (const { id, ...data } of SAMPLES[name]) batch.set(doc(db, name, id), { ...data, archived: false })
      }
      await batch.commit()
    }, '已匯入範例資料，可以開始修改。')
  }

  if (live.status === 'loading') return <p>讀取中…</p>
  if (live.status === 'error') return <p className="admin-message">讀不到資料，請重新整理頁面。</p>

  return (
    <div className="editor">
      <div>
        <button type="button" className="button" onClick={() => open(null)}>新增{schema.unit}</button>
        <ul className="editor-list">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" aria-current={item.id === editing?.id} onClick={() => open(item)}>
                {schema.label(item)}{item.archived && <small>（已封存）</small>}
              </button>
            </li>
          ))}
        </ul>
        {items.length === 0 && (
          <div className="editor-empty">
            <p>目前沒有{schema.title}資料。</p>
            <button type="button" className="text-button" onClick={importSamples}>匯入範例資料</button>
          </div>
        )}
      </div>

      {editing ? (
        <form className="admin-form editor-form" onSubmit={save}>
          <h3>{editing.id ? `編輯${schema.unit}` : `新增${schema.unit}`}</h3>
          {current?.archived && <p>這筆資料已封存，前台不會顯示。</p>}
          {schema.fields.map((field) => (
            <Field
              key={field.key} field={field} value={editing.draft[field.key]}
              options={Array.isArray(field.options) ? field.options : lists[field.options] ?? []}
              onChange={(value) => setEditing({ ...editing, draft: { ...editing.draft, [field.key]: value } })}
              onError={setMessage}
            />
          ))}
          <p role="status" className="admin-message">{message}</p>
          <div className="admin-actions">
            <button type="submit" className="button">儲存</button>
            {current && (
              <button type="button" className="text-button" onClick={toggleArchive}>
                {current.archived ? '取消封存' : '封存'}
              </button>
            )}
            {current && isAdmin && <button type="button" className="text-button danger" onClick={remove}>永久刪除</button>}
          </div>
        </form>
      ) : (
        <div>
          <p>從左邊選一筆資料來編輯，或按「新增{schema.unit}」。</p>
          <p>封存的資料不會出現在前台，隨時可以取消封存。</p>
          <p role="status" className="admin-message">{message}</p>
        </div>
      )}
    </div>
  )
}
