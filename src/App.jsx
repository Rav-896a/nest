import { lazy, Suspense, useEffect } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router'
import Header from './components/Header.jsx'
import { PAGES } from './data/site.js'
import Home from './pages/Home.jsx'
import Logs from './pages/Logs.jsx'
import Menu from './pages/Menu.jsx'
import Notice from './pages/Notice.jsx'
import Staff from './pages/Staff.jsx'

// 後台和 Firebase 只在打開 /admin 時才下載，一般訪客不會載入
const Admin = lazy(() => import('./admin/Admin.jsx'))
// 點餐頁需要即時連線，也只在打開時才下載
const Order = lazy(() => import('./pages/Order.jsx'))

const SITE_NAME = 'NEST｜巢．研究所'

export default function App() {
  const location = useLocation()
  const path = location.pathname.replace(/\/+$/, '') || '/'

  useEffect(() => {
    if (path === '/admin') {
      document.title = 'NEST 內部'
      return
    }
    const page = PAGES.find((p) => p.path === path)
    document.title = path === '/' ? SITE_NAME : `${page ? page.name : '查無此頁'}｜${SITE_NAME}`
  }, [path])

  if (path === '/admin') return <Suspense fallback={null}><Admin /></Suspense>

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      {/* 換頁：舊文件收走，新文件放上桌面 */}
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.main
          key={path}
          className="flex-1"
          initial={{ opacity: 0, y: 36, rotate: 0.6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/staff" element={<Staff />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/order" element={<Suspense fallback={null}><Order /></Suspense>} />
            {PAGES.filter((p) => !p.ready).map((p) => (
              <Route key={p.path} path={p.path} element={<Notice title={p.name} text={p.notice} />} />
            ))}
            <Route path="*" element={<Notice title="查無此頁" text="這個網址沒有對應的檔案，請從首頁重新尋找。" />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <footer className="legal">本網站為 Final Fantasy XIV 玩家 RP 店鋪的非官方網站。</footer>
    </MotionConfig>
  )
}
