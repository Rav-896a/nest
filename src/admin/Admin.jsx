import { signOut } from 'firebase/auth'
import { auth } from './auth.js'
import Login from './Login.jsx'
import Dashboard from './Dashboard.jsx'
import useMember from './useMember.js'
import './admin.css'

function SignOut() {
  return <button type="button" className="text-button" onClick={() => signOut(auth)}>登出</button>
}

function Content() {
  const { status, user, member } = useMember()

  if (status === 'loading') return <p>讀取中…</p>
  if (status === 'signed-out') return <Login />
  if (status === 'error') {
    return (
      <>
        <h1>連不上資料庫</h1>
        <p>請檢查網路後重新整理。持續發生的話，請通知管理員檢查資料庫規則。</p>
        <SignOut />
      </>
    )
  }
  if (status === 'pending') {
    return (
      <>
        <h1>帳號尚未開通</h1>
        <p>請把下面的開通碼傳給管理員。開通後，這個畫面會自動更新。</p>
        <p className="admin-code">{user.uid}</p>
        <SignOut />
      </>
    )
  }
  return (
    <>
      <div className="page-head">
        <h1>{member.name}，您好</h1>
        <SignOut />
      </div>
      <p>您的權限：{member.role === 'admin' ? '管理員' : '組員'}。修改會立刻出現在前台。排班與訂單功能製作中。</p>
      <Dashboard member={member} myId={user.uid} />
    </>
  )
}

export default function Admin() {
  return <main className="sheet page page-wide"><Content /></main>
}
