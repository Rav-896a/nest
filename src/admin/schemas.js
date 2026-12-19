import { byOrder } from '../useContent.js'

// 後台每種資料的欄位。新增欄位時，前台頁面也要一起改才會顯示。
const ORDER = { key: 'order', label: '排序', type: 'number', hint: '數字小的排在前面。' }

export const SCHEMAS = {
  menu: {
    title: '菜單', unit: '品項', sort: byOrder,
    label: (item) => (item.plain ? `${item.name}（${item.plain}）` : item.name),
    fields: [
      { key: 'category', label: '分類', type: 'select', options: 'categories', required: true },
      { key: 'name', label: '研究所品名', type: 'text', required: true },
      { key: 'plain', label: '遊戲內名稱', type: 'text' },
      { key: 'price', label: '價格（Gil）', type: 'number' },
      { key: 'available', label: '供應中', type: 'bool', hint: '取消勾選時，前台會顯示「暫停供應」。' },
      { key: 'needsEmail', label: '需要客人留信箱', type: 'bool', hint: '例如研究報告。客人點了這個品項時，必須填寫信箱。' },
      { key: 'effect', label: '效果說明', type: 'textarea' },
      ORDER,
    ],
    blank: { category: '', name: '', plain: '', price: 0, available: true, needsEmail: false, effect: '', order: 100 },
  },
  categories: {
    title: '菜單分類', unit: '分類', sort: byOrder,
    label: (item) => (item.plain ? `${item.name}（${item.plain}）` : item.name),
    fields: [
      { key: 'name', label: '研究所名稱', type: 'text', required: true },
      { key: 'plain', label: '一般名稱', type: 'text' },
      ORDER,
    ],
    blank: { name: '', plain: '', order: 100 },
  },
  researchers: {
    title: '研究員', unit: '研究員', sort: byOrder,
    label: (item) => `${item.code ? `${item.code}　` : ''}${item.name}`,
    fields: [
      { key: 'name', label: '名字', type: 'text', required: true },
      { key: 'code', label: '編號', type: 'text', hint: '例如 R-05。' },
      { key: 'role', label: '職務', type: 'text' },
      { key: 'group', label: '組別', type: 'text', hint: '前台會依組別產生篩選按鈕。' },
      { key: 'onDuty', label: '值班中', type: 'bool', hint: '當天有公告的營業日會自動標示值班研究員；這裡是額外手動標示。' },
      { key: 'specialty', label: '研究專長', type: 'text' },
      { key: 'note', label: '給樣本的備註', type: 'text' },
      { key: 'profile', label: '完整介紹', type: 'textarea' },
      { key: 'photo', label: '角色截圖', type: 'photo' },
      {
        key: 'leaf', label: '沒有截圖時的插圖', type: 'select',
        options: [{ id: 'fern', name: '蕨葉' }, { id: 'round', name: '圓葉' }, { id: 'ginkgo', name: '銀杏' }, { id: 'willow', name: '柳葉' }],
      },
      ORDER,
    ],
    blank: { name: '', code: '', role: '', group: '', onDuty: false, specialty: '', note: '', profile: '', photo: '', leaf: 'fern', order: 100 },
  },
  logs: {
    title: '觀察紀錄', unit: '紀錄',
    sort: (a, b) => String(b.number).localeCompare(String(a.number), undefined, { numeric: true }),
    label: (item) => `紀錄 ${item.number}`,
    fields: [
      { key: 'number', label: '編號', type: 'text', required: true, hint: '例如 043。前台依編號排序。' },
      { key: 'body', label: '觀察內容', type: 'textarea', required: true },
      { key: 'verdict', label: '推測或結論', type: 'text' },
    ],
    blank: { number: '', body: '', verdict: '' },
  },
}
