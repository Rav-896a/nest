// 三種巢的插圖形狀。名稱與說明在後台「網站文字」修改（預設值在 siteText.js）
export const NEST_TYPES = [
  {
    id: 'single', name: 'nestSingleName', text: 'nestSingleText',
    alt: '一座小巢，中央長著一株新芽',
    shape: { width: 0.74, depth: 0.95, plants: [{ x: 200, size: 0.85 }] },
  },
  {
    id: 'shared', name: 'nestSharedName', text: 'nestSharedText',
    alt: '一座寬闊的巢，長著三株高低不同的新芽',
    shape: { width: 1.12, depth: 0.78, plants: [{ x: 108, size: 0.62 }, { x: 206, size: 0.95 }, { x: 296, size: 0.7 }] },
  },
  {
    id: 'deep', name: 'nestDeepName', text: 'nestDeepText',
    alt: '一座很深的巢，裡面塞滿抱枕，旁邊有一株新芽',
    shape: { width: 0.98, depth: 1.22, plants: [{ x: 292, size: 0.6 }], pillows: true },
  },
]
