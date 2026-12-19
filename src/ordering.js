// 點餐共用的設定
export const ORDER_STATUS = {
  new: { staff: '新訂單', guest: '已送出，等待研究員確認。' },
  accepted: { staff: '已接單', guest: '研究員已接單，正在調配。' },
  delivered: { staff: '已送達', guest: '已送達，請慢用。' },
  paid: { staff: '已結帳', guest: '已結帳，感謝您參與研究。' },
  cancelled: { staff: '已取消', guest: '這張單已取消，有疑問請洽研究員。' },
}

export const orderTotal = (order) => order.items.reduce((sum, item) => sum + item.price * item.qty, 0)
export const orderNumber = (id) => id.slice(-4).toUpperCase()
export const formatGil = (gil) => `${Number(gil).toLocaleString('en-US')} Gil`
