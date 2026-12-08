import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { PAGES } from '../data/site.js'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="header">
      <Link to="/" className="brand" aria-label="NEST 首頁">NEST</Link>
      <button
        type="button" className="menu-button"
        aria-expanded={open} aria-controls="site-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? '關閉' : '目錄'}
      </button>
      <nav id="site-nav" className={open ? 'nav nav-open' : 'nav'} aria-label="主要導覽">
        {PAGES.map((page) => (
          <NavLink key={page.path} to={page.path} end={page.path === '/'} onClick={() => setOpen(false)}>
            {page.name}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
