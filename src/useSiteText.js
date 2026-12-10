import { useEffect, useState } from 'react'
import { DEFAULT_TEXT } from './data/siteText.js'

let cached = null

// 讀取後台修改過的首頁文字。沒改過的欄位、讀取失敗或超過 4 秒，都用預設文字
export default function useSiteText() {
  const [text, setText] = useState(cached)

  useEffect(() => {
    if (cached) return
    let alive = true
    const finish = (saved) => {
      if (!alive) return
      alive = false
      const merged = { ...DEFAULT_TEXT }
      for (const key of Object.keys(DEFAULT_TEXT)) {
        if (typeof saved[key] === 'string' && saved[key].trim()) merged[key] = saved[key]
      }
      if (Object.keys(saved).length) cached = merged
      setText(merged)
    }
    const timer = setTimeout(() => finish({}), 4000)
    import('./content.js')
      .then((module) => module.loadSiteText())
      .then(finish, () => finish({}))
      .finally(() => clearTimeout(timer))
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [])

  return text
}
