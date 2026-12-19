// 導覽列與網址。ready: false 的頁面會顯示「尚未開放」
export const PAGES = [
  { path: '/', name: '首頁', ready: true },
  { path: '/staff', name: '研究員名冊', ready: true },
  { path: '/menu', name: '研究介質', ready: true },
  { path: '/logs', name: '觀察紀錄', ready: true },
  { path: '/order', name: '點餐', ready: true },
  { path: '/pass', name: '訪客證', ready: false, notice: '訪客證製作台還在組裝，完成後您可以自行製作並下載。' },
  { path: '/booking', name: '棲息預約', ready: false, notice: '目前尚未開放預約，開放後可在這裡填寫。' },
]
