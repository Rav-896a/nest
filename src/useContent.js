import { useEffect, useState } from 'react'

// 換頁回來時不重新下載，節省免費額度
const cache = new Map()

export const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name))

// 讀取後台管理的內容。Firebase 只在需要時才下載，首頁不會載入
export default function useContent(kind) {
  const [state, setState] = useState(() => cache.get(kind) ?? { status: 'loading' })

  useEffect(() => {
    if (cache.get(kind)?.status === 'ready') return
    let alive = true
    import('./content.js')
      .then((module) => module.loadPublic(kind))
      .then(
        (items) => {
          const next = { status: 'ready', items }
          cache.set(kind, next)
          if (alive) setState(next)
        },
        () => alive && setState({ status: 'error' }),
      )
    return () => { alive = false }
  }, [kind])

  return state
}
