import { useEffect, useState } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../firebase.js'
import { DEFAULT_TEXT, TEXT_GROUPS } from '../data/siteText.js'

const ref = () => doc(db, 'site', 'text')

export default function SiteText() {
  const [status, setStatus] = useState('loading')
  const [draft, setDraft] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(
    () => onSnapshot(
      ref(),
      (snapshot) => {
        setStatus('ready')
        // 只在第一次讀到時填入表單，避免打字到一半被別人的儲存蓋掉
        setDraft((current) => current ?? { ...DEFAULT_TEXT, ...snapshot.data() })
      },
      () => setStatus('error'),
    ),
    [],
  )

  async function save(event) {
    event.preventDefault()
    const data = {}
    for (const key of Object.keys(DEFAULT_TEXT)) data[key] = String(draft[key] ?? '').trim() || DEFAULT_TEXT[key]
    try {
      await setDoc(ref(), data)
      setDraft(data)
      setMessage('已儲存，首頁重新整理後就會看到。')
    } catch {
      setMessage('沒有儲存成功，請檢查網路後再試一次。')
    }
  }

  if (status === 'loading' || (status === 'ready' && !draft)) return <p>讀取中…</p>
  if (status === 'error') return <p className="admin-message">讀不到網站文字，請重新整理頁面。</p>

  const change = (key, value) => {
    setMessage('')
    setDraft({ ...draft, [key]: value })
  }

  return (
    <form className="admin-form site-text" onSubmit={save}>
      <p>這裡是首頁的文字。清空某一欄再儲存，會恢復成原本的預設文字。</p>
      {TEXT_GROUPS.map((group) => (
        <fieldset key={group.title}>
          <legend>{group.title}</legend>
          {group.fields.map((field) => (
            <label key={field.key}>
              {field.label}
              {field.rows
                ? <textarea rows={field.rows} value={draft[field.key]} onChange={(e) => change(field.key, e.target.value)} />
                : <input value={draft[field.key]} onChange={(e) => change(field.key, e.target.value)} />}
              {field.hint && <small>{field.hint}</small>}
              {draft[field.key] !== DEFAULT_TEXT[field.key] && (
                <button type="button" className="text-button reset" onClick={() => change(field.key, DEFAULT_TEXT[field.key])}>
                  恢復預設文字
                </button>
              )}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="save-bar">
        <button type="submit" className="button">儲存網站文字</button>
        <p role="status" className="admin-message">{message}</p>
      </div>
    </form>
  )
}
