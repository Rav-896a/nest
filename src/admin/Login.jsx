import { useState } from 'react'
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase.js'

const ERRORS = {
  'auth/too-many-requests': '嘗試次數過多，請稍後再登入。',
  'auth/network-request-failed': '連不上伺服器，請檢查網路後再試一次。',
  'auth/invalid-email': '電子郵件格式不正確。',
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action, fallback) {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (error) {
      setMessage(ERRORS[error.code] ?? fallback)
    }
    setBusy(false)
  }

  function signIn(event) {
    event.preventDefault()
    run(() => signInWithEmailAndPassword(auth, email.trim(), password), '帳號或密碼不正確。')
  }

  function resetPassword() {
    if (!email.trim()) return setMessage('請先在上方填入電子郵件，再按一次「忘記密碼」。')
    run(async () => {
      await sendPasswordResetEmail(auth, email.trim())
      setMessage('如果這個帳號存在，重設密碼的信會寄到您的信箱。')
    }, '重設密碼的信沒有寄出，請稍後再試。')
  }

  return (
    <form className="admin-form" onSubmit={signIn}>
      <h1>內部登入</h1>
      <label>
        電子郵件
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        密碼
        <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <p role="status" className="admin-message">{message}</p>
      <div className="admin-actions">
        <button type="submit" className="button" disabled={busy}>登入</button>
        <button type="button" className="text-button" disabled={busy} onClick={resetPassword}>忘記密碼</button>
      </div>
    </form>
  )
}
