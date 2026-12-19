import { useState } from 'react'
import Choices from '../components/Choices.jsx'
import Collection from './Collection.jsx'
import Members from './Members.jsx'
import Orders from './Orders.jsx'
import Schedule from './Schedule.jsx'
import SiteText from './SiteText.jsx'
import useLive from './useLive.js'

function MenuEditor({ isAdmin }) {
  const categories = useLive('categories')
  return (
    <Collection
      kind="menu" isAdmin={isAdmin}
      lists={{ categories: categories.items.map((c) => ({ id: c.id, name: c.archived ? `${c.name}（已封存）` : c.name })) }}
      importAlso={['categories']}
    />
  )
}

export default function Dashboard({ member, myId }) {
  const isAdmin = member.role === 'admin'
  const tabs = [
    { id: 'orders', name: '點餐' },
    { id: 'schedule', name: '排班' },
    { id: 'menu', name: '菜單' },
    { id: 'categories', name: '菜單分類' },
    { id: 'researchers', name: '研究員' },
    { id: 'logs', name: '觀察紀錄' },
    { id: 'text', name: '網站文字' },
    ...(isAdmin ? [{ id: 'members', name: '組員帳號' }] : []),
  ]
  const [tab, setTab] = useState('orders')

  return (
    <>
      <Choices label="管理項目" options={tabs} value={tab} onChange={setTab} />
      <section className="admin-section">
        {tab === 'orders' && <Orders isAdmin={isAdmin} />}
        {tab === 'schedule' && <Schedule member={member} myId={myId} isAdmin={isAdmin} />}
        {tab === 'menu' && <MenuEditor isAdmin={isAdmin} />}
        {['categories', 'researchers', 'logs'].includes(tab) && <Collection key={tab} kind={tab} isAdmin={isAdmin} />}
        {tab === 'text' && <SiteText />}
        {tab === 'members' && <Members myId={myId} />}
      </section>
    </>
  )
}
