// 範例資料。正式菜單確定後替換，之後會改由後台管理，點餐功能也會使用同一份資料。
// id 一旦用在訂單上就不要更改；price 單位是 Gil；available: false 會顯示「暫停供應」
export const MENU_IS_SAMPLE = true

export const MENU_CATEGORIES = [
  { id: 'stimulant', name: '刺激劑', plain: '咖啡' },
  { id: 'infusion', name: '浸出液', plain: '茶飲' },
  { id: 'medium', name: '培養基', plain: '餐點' },
]

export const MENU = [
  { id: 'black-coffee', category: 'stimulant', name: '一號刺激劑', plain: '黑咖啡', price: 3000, available: true, effect: '清醒約一小時。期間可能開始觀察植物，並覺得植物也在觀察自己。' },
  { id: 'latte', category: 'stimulant', name: '緩釋型刺激劑', plain: '拿鐵', price: 4000, available: true, effect: '精神與睡意同時上升，兩者互不干涉。' },
  { id: 'mocha', category: 'stimulant', name: '高糖刺激劑', plain: '摩卡', price: 4500, available: true, effect: '心情好轉。鄰近植物的葉片會略微轉向您。' },
  { id: 'lavender-tea', category: 'infusion', name: '薰衣草浸出液', plain: '薰衣草茶', price: 3000, available: true, effect: '話會變少，坐姿會變低。屬正常現象。' },
  { id: 'honey-tea', category: 'infusion', name: '蜜源浸出液', plain: '蜂蜜紅茶', price: 3500, available: true, effect: '想起一件很久以前的小事，通常是好的。' },
  { id: 'night-tea', category: 'infusion', name: '夜間浸出液', plain: '洋甘菊奶茶', price: 4000, available: false, effect: '建議先選好巢穴再飲用。' },
  { id: 'toast', category: 'medium', name: '層狀培養基', plain: '厚片吐司', price: 5000, available: true, effect: '飽足。離巢意願下降。' },
  { id: 'stew', category: 'medium', name: '恆溫培養基', plain: '蔬菜燉湯', price: 6000, available: true, effect: '由內而外變暖。研究員會在此時替您多拿一個抱枕。' },
  { id: 'pudding', category: 'medium', name: '凝膠培養基', plain: '焦糖布丁', price: 4500, available: true, effect: '輕輕搖晃時，請勿與它對視太久。' },
]
