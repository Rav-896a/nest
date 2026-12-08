import { useState } from 'react'
import { motion } from 'framer-motion'
import { LOGS } from '../data/research.js'

export default function Logs() {
  const [newestFirst, setNewestFirst] = useState(true)
  const logs = [...LOGS].sort((a, b) => (newestFirst ? b.id - a.id : a.id - b.id))

  return (
    <article className="sheet page">
      <div className="page-head">
        <h1>觀察紀錄</h1>
        <button type="button" className="button" onClick={() => setNewestFirst(!newestFirst)}>
          {newestFirst ? '改由最舊開始' : '改由最新開始'}
        </button>
      </div>
      <ol className="logs">
        {logs.map((log) => (
          <motion.li key={log.id} layout transition={{ duration: 0.45, ease: 'easeInOut' }}>
            <h2 className="record-id">紀錄 {log.id}</h2>
            <div>
              <p>{log.body}</p>
              <p className="verdict">{log.verdict}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </article>
  )
}
