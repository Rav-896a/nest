import { useState } from 'react'
import { motion } from 'framer-motion'
import { RULES } from '../data/research.js'

const NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八']

export default function RulesNotice() {
  const [signed, setSigned] = useState(false)

  return (
    <div className="notice">
      <h2>研究對象注意事項</h2>
      <ol className="rules">
        {RULES.map((rule, i) => (
          <li key={rule}>
            <span className="rule-number" aria-hidden="true">{NUMERALS[i]}</span>
            <span>{rule}</span>
          </li>
        ))}
      </ol>
      <div className="sign" aria-live="polite">
        {signed ? (
          <>
            <motion.span
              className="stamp"
              initial={{ scale: 2.2, opacity: 0, rotate: -22 }}
              animate={{ scale: 1, opacity: 1, rotate: -8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            >
              樣本<br />受理
            </motion.span>
            <p>感謝您的配合。植物已經知道您來了。</p>
          </>
        ) : (
          <button type="button" className="button" onClick={() => setSigned(true)}>我已閱讀，自願成為樣本</button>
        )}
      </div>
    </div>
  )
}
