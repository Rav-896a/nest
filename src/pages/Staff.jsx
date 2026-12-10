import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Choices from '../components/Choices.jsx'
import Portrait from '../components/Portrait.jsx'
import Status from '../components/Status.jsx'
import useContent, { byOrder } from '../useContent.js'
import { onDutyToday } from '../dates.js'

const matches = (person, filter) =>
  filter === 'all' || (filter === 'duty' ? person.onDuty : person.group === filter)

function StaffFile({ person, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog} className="file" aria-labelledby="file-name"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="file-body">
        <Portrait person={person} />
        <div>
          <p className="record-id">{person.code}</p>
          <h2 id="file-name">{person.name}</h2>
          <dl>
            <div><dt>職務</dt><dd>{person.role}{person.group && `（${person.group}）`}</dd></div>
            <div><dt>狀態</dt><dd>{person.onDuty ? '值班中' : '未值班'}</dd></div>
            {person.specialty && <div><dt>研究專長</dt><dd>{person.specialty}</dd></div>}
          </dl>
          {person.profile && <p>{person.profile}</p>}
          {person.note && <p className="file-note">給樣本的備註：{person.note}</p>}
          <button type="button" className="button" onClick={onClose}>闔上檔案</button>
        </div>
      </div>
    </dialog>
  )
}

export default function Staff() {
  const content = useContent('researchers')
  const shifts = useContent('shifts')
  const [filter, setFilter] = useState('all')
  const [opened, setOpened] = useState(null)
  const duty = onDutyToday(shifts.items ?? [])
  const all = content.status === 'ready'
    ? [...content.items].sort(byOrder).map((p) => ({ ...p, onDuty: p.onDuty || duty.has(p.id) }))
    : []
  const groups = [...new Set(all.map((p) => p.group).filter(Boolean))]
  const filters = [{ id: 'all', name: '全部' }, { id: 'duty', name: '值班中' }, ...groups.map((g) => ({ id: g, name: g }))]
  const people = all.filter((person) => matches(person, filter))

  return (
    <article className="sheet page page-wide">
      <h1>研究員名冊</h1>
      {all.length > 0 && <Choices label="篩選研究員" options={filters} value={filter} onChange={setFilter} />}
      <ul className="staff">
        <AnimatePresence mode="popLayout" initial={false}>
          {people.map((person) => (
            <motion.li
              key={person.id} layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3 }}
            >
              <button type="button" className="staff-card" aria-label={`查看${person.name}的檔案`} onClick={() => setOpened(person)}>
                <Portrait person={person} />
                <span className="record-id">{person.code}</span>
                <strong>{person.name}</strong>
                <span>{person.role}</span>
                {person.onDuty && <span className="duty">值班中</span>}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {people.length === 0 && (
        <Status states={[content]} empty={all.length ? '目前沒有符合的研究員，請改選其他分類。' : '研究員檔案整理中。'} />
      )}
      {opened && <StaffFile person={opened} onClose={() => setOpened(null)} />}
    </article>
  )
}
