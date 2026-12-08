import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Choices from '../components/Choices.jsx'
import { MENU, MENU_CATEGORIES, MENU_IS_SAMPLE } from '../data/menu.js'

const TABS = MENU_CATEGORIES.map((c) => ({ id: c.id, name: `${c.name}（${c.plain}）` }))

export default function Menu() {
  const [category, setCategory] = useState(TABS[0].id)

  return (
    <article className="sheet page">
      <h1>研究介質</h1>
      {MENU_IS_SAMPLE && <p className="sample">目前為範例資料，正式菜單調配中。</p>}
      <Choices label="菜單分類" options={TABS} value={category} onChange={setCategory} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={category} className="menu"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.2 }}
        >
          {MENU.filter((item) => item.category === category).map((item) => (
            <li key={item.id} className={item.available ? undefined : 'sold-out'}>
              <h2>{item.name}<small>{item.plain}</small></h2>
              <p className="price">{item.available ? `${item.price.toLocaleString('en-US')} Gil` : '暫停供應'}</p>
              <p className="effect">{item.effect}</p>
            </li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </article>
  )
}
