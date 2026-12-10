import { useState } from 'react'
import { motion } from 'framer-motion'
import { lines } from '../data/siteText.js'

const NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']

export default function RulesNotice({ text }) {
  const [signed, setSigned] = useState(false)

  return (
    <div className="notice">
      <h2>{text.rulesTitle}</h2>
      <ol className="rules">
        {lines(text.rules).slice(0, NUMERALS.length).map((rule, i) => (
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
            <p>{text.signedMessage}</p>
          </>
        ) : (
          <button type="button" className="button" onClick={() => setSigned(true)}>{text.signButton}</button>
        )}
      </div>
    </div>
  )
}
