import { useState } from 'react'
import Nest from './Nest.jsx'
import { NEST_TYPES } from '../data/research.js'

export default function NestTypes({ text }) {
  const [current, setCurrent] = useState(NEST_TYPES[0])

  return (
    <div className="nest-types">
      <div className="nest-stage">
        <Nest key={current.id} label={current.alt} quick {...current.shape} />
      </div>
      <div>
        <h2>{text.nestTitle}</h2>
        <div className="nest-choices">
          {NEST_TYPES.map((type) => (
            <button
              key={type.id} type="button"
              aria-pressed={type.id === current.id}
              onClick={() => setCurrent(type)}
            >
              <strong>{text[type.name]}</strong>
              <span>{text[type.text]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
