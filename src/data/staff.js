// 範例資料。正式名單確定後替換，之後會改由後台管理。
// photo：角色截圖的網址；留空時顯示植物插圖（leaf）
export const STAFF_IS_SAMPLE = true

export const STAFF_GROUPS = ['觀測組', '調配組']

export const STAFF = [
  {
    id: 'R-01', name: '蕨', role: '所長', group: '觀測組', onDuty: true, photo: '', leaf: 'fern',
    specialty: '巢穴結構與歸屬感',
    note: '隨意坐。您選的位置，我們都會記下來。',
    profile: '負責決定每一座巢的位置。據說從未看錯過哪位研究對象適合哪一座。',
  },
  {
    id: 'R-02', name: '榛', role: '調配員', group: '調配組', onDuty: true, photo: '', leaf: 'round',
    specialty: '咖啡香氣對植物之影響',
    note: '請趁熱喝。涼了的話，數據就不準了。',
    profile: '每天沖第一杯咖啡給植物聞，第二杯才給自己。研究假說 N-02 的主要負責人。',
  },
  {
    id: 'R-03', name: '苔', role: '睡眠觀測員', group: '觀測組', onDuty: false, photo: '', leaf: 'ginkgo',
    specialty: '午睡與新芽之關聯',
    note: '您睡著的時候很安靜。這是稱讚。',
    profile: '走路沒有聲音。紀錄 031 的發現者，至今仍在尋找當天那位研究對象。',
  },
  {
    id: 'R-04', name: '蒔', role: '培養基技師', group: '調配組', onDuty: false, photo: '', leaf: 'willow',
    specialty: '餐點與停留時間',
    note: '吃飽以後會想睡，這在預期之內。',
    profile: '堅持所有餐點都要能單手食用，因為另一隻手通常抱著抱枕。',
  },
]
