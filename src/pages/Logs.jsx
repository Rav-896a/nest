import { useState } from 'react'
import { motion } from 'framer-motion'
import Status from '../components/Status.jsx'
import useContent from '../useContent.js'

export default function Logs() {
  const content = useContent('logs')
  const [newestFirst, setNewestFirst] = useState(true)
  const logs = content.status === 'ready'
    ? [...content.items].sort((a, b) => (newestFirst ? -1 : 1) * String(a.number).localeCompare(String(b.number), undefined, { numeric: true }))
    : []

  return (
    <article className="sheet page">
      <div className="page-head">
        <h1>觀察紀錄</h1>
        {logs.length > 1 && (
          <button type="button" className="button" onClick={() => setNewestFirst(!newestFirst)}>
            {newestFirst ? '改由最舊開始' : '改由最新開始'}
          </button>
        )}
      </div>
      <ol className="logs">
        {logs.map((log) => (
          <motion.li key={log.id} layout transition={{ duration: 0.45, ease: 'easeInOut' }}>
            <h2 className="record-id">紀錄 {log.number}</h2>
            <div>
              <p>{log.body}</p>
              {log.verdict && <p className="verdict">{log.verdict}</p>}
            </div>
          </motion.li>
        ))}
      </ol>
      {logs.length === 0 && <Status states={[content]} empty="目前沒有公開的觀察紀錄。" />}
    </article>
  )
}
