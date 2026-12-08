// 營業資訊：之後只要改這裡，首頁就會跟著更新
export const SHOP_INFO = [
  { label: '伺服器', value: '籌備中，確定後公布' },
  { label: '地址', value: '森都　薰衣草苗圃（門牌確定後公布）' },
  { label: '營業時間', value: '籌備中，確定後公布' },
]

// 導覽列與網址。ready: false 的頁面會顯示「尚未開放」
export const PAGES = [
  { path: '/', name: '首頁', ready: true },
  { path: '/staff', name: '研究員名冊', ready: false, notice: '研究員檔案整理中，歸檔後即可查閱。' },
  { path: '/menu', name: '研究介質', ready: false, notice: '咖啡、茶飲與餐點仍在調配，完成後會列在這裡。' },
  { path: '/logs', name: '觀察紀錄', ready: true },
  { path: '/pass', name: '訪客證', ready: false, notice: '訪客證製作台還在組裝，完成後您可以自行製作並下載。' },
  { path: '/booking', name: '棲息預約', ready: false, notice: '目前尚未開放預約，開放後可在這裡填寫。' },
]
