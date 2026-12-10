// 讀取中、讀取失敗、沒有資料時的提示
export default function Status({ states, empty }) {
  if (states.some((s) => s.status === 'error')) return <p className="status">資料讀取失敗，請檢查網路後重新整理頁面。</p>
  if (states.some((s) => s.status === 'loading')) return <p className="status">檔案調閱中…</p>
  return <p className="status">{empty}</p>
}
