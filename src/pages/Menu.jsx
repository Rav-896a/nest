import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Choices from '../components/Choices.jsx'
import Status from '../components/Status.jsx'
import useContent, { byOrder } from '../useContent.js'

export default function Menu() {
  const categories = useContent('categories')
  const menu = useContent('menu')
  const [chosen, setChosen] = useState(null)
  const ready = categories.status === 'ready' && menu.status === 'ready'
  const tabs = ready
    ? [...categories.items].sort(byOrder)
      .filter((c) => menu.items.some((item) => item.category === c.id))
      .map((c) => ({ id: c.id, name: c.plain ? `${c.name}（${c.plain}）` : c.name }))
    : []
  const category = tabs.some((t) => t.id === chosen) ? chosen : tabs[0]?.id
  const items = ready ? menu.items.filter((item) => item.category === category).sort(byOrder) : []

  return (
    <article className="sheet page">
      <h1>研究介質</h1>
      {tabs.length > 0 && <Choices label="菜單分類" options={tabs} value={category} onChange={setChosen} />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={category} className="menu"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.2 }}
        >
          {items.map((item) => (
            <li key={item.id} className={item.available ? undefined : 'sold-out'}>
              <h2>{item.name}{item.plain && <small>{item.plain}</small>}</h2>
              <p className="price">{item.available ? `${Number(item.price).toLocaleString('en-US')} Gil` : '暫停供應'}</p>
              <p className="effect">{item.effect}</p>
            </li>
          ))}
        </motion.ul>
      </AnimatePresence>
      {tabs.length === 0 && <Status states={[categories, menu]} empty="咖啡、茶飲與餐點仍在調配，完成後會列在這裡。" />}
    </article>
  )
}
