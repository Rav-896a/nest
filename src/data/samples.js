// 範例內容。後台的「匯入範例資料」和自動測試會用到，正式內容請在後台編輯。
export const SAMPLES = {
  categories: [
    {
      id: 'stimulant',
      name: '刺激劑',
      plain: '咖啡',
      order: 10
    },
    {
      id: 'infusion',
      name: '浸出液',
      plain: '茶飲',
      order: 20
    },
    {
      id: 'medium',
      name: '培養基',
      plain: '餐點',
      order: 30
    },
    {
      id: 'document',
      name: '研究文件',
      plain: '報告',
      order: 40
    }
  ],
  menu: [
    {
      id: 'black-coffee',
      category: 'stimulant',
      name: '一號刺激劑',
      plain: '黑咖啡',
      price: 3000,
      available: true,
      needsEmail: false,
      effect: '清醒約一小時。期間可能開始觀察植物，並覺得植物也在觀察自己。',
      order: 10
    },
    {
      id: 'latte',
      category: 'stimulant',
      name: '緩釋型刺激劑',
      plain: '拿鐵',
      price: 4000,
      available: true,
      needsEmail: false,
      effect: '精神與睡意同時上升，兩者互不干涉。',
      order: 20
    },
    {
      id: 'mocha',
      category: 'stimulant',
      name: '高糖刺激劑',
      plain: '摩卡',
      price: 4500,
      available: true,
      needsEmail: false,
      effect: '心情好轉。鄰近植物的葉片會略微轉向您。',
      order: 30
    },
    {
      id: 'lavender-tea',
      category: 'infusion',
      name: '薰衣草浸出液',
      plain: '薰衣草茶',
      price: 3000,
      available: true,
      needsEmail: false,
      effect: '話會變少，坐姿會變低。屬正常現象。',
      order: 40
    },
    {
      id: 'honey-tea',
      category: 'infusion',
      name: '蜜源浸出液',
      plain: '蜂蜜紅茶',
      price: 3500,
      available: true,
      needsEmail: false,
      effect: '想起一件很久以前的小事，通常是好的。',
      order: 50
    },
    {
      id: 'night-tea',
      category: 'infusion',
      name: '夜間浸出液',
      plain: '洋甘菊奶茶',
      price: 4000,
      available: false,
      needsEmail: false,
      effect: '建議先選好巢穴再飲用。',
      order: 60
    },
    {
      id: 'toast',
      category: 'medium',
      name: '層狀培養基',
      plain: '厚片吐司',
      price: 5000,
      available: true,
      needsEmail: false,
      effect: '飽足。離巢意願下降。',
      order: 70
    },
    {
      id: 'stew',
      category: 'medium',
      name: '恆溫培養基',
      plain: '蔬菜燉湯',
      price: 6000,
      available: true,
      needsEmail: false,
      effect: '由內而外變暖。研究員會在此時替您多拿一個抱枕。',
      order: 80
    },
    {
      id: 'pudding',
      category: 'medium',
      name: '凝膠培養基',
      plain: '焦糖布丁',
      price: 4500,
      available: true,
      needsEmail: false,
      effect: '輕輕搖晃時，請勿與它對視太久。',
      order: 90
    },
    {
      id: 'report',
      category: 'document',
      name: '個人研究報告',
      plain: '研究報告',
      price: 10000,
      available: true,
      needsEmail: true,
      effect: '研究員將整理您在巢中的觀察結果，於營業後寄至您的信箱。',
      order: 100
    }
  ],
  researchers: [
    {
      id: 'r-01',
      code: 'R-01',
      name: '蕨',
      role: '所長',
      group: '觀測組',
      onDuty: true,
      specialty: '巢穴結構與歸屬感',
      note: '隨意坐。您選的位置，我們都會記下來。',
      profile: '負責決定每一座巢的位置。據說從未看錯過哪位研究對象適合哪一座。',
      photo: '',
      leaf: 'fern',
      order: 10
    },
    {
      id: 'r-02',
      code: 'R-02',
      name: '榛',
      role: '調配員',
      group: '調配組',
      onDuty: true,
      specialty: '咖啡香氣對植物之影響',
      note: '請趁熱喝。涼了的話，數據就不準了。',
      profile: '每天沖第一杯咖啡給植物聞，第二杯才給自己。研究假說 N-02 的主要負責人。',
      photo: '',
      leaf: 'round',
      order: 20
    },
    {
      id: 'r-03',
      code: 'R-03',
      name: '苔',
      role: '睡眠觀測員',
      group: '觀測組',
      onDuty: false,
      specialty: '午睡與新芽之關聯',
      note: '您睡著的時候很安靜。這是稱讚。',
      profile: '走路沒有聲音。紀錄 031 的發現者，至今仍在尋找當天那位研究對象。',
      photo: '',
      leaf: 'ginkgo',
      order: 30
    },
    {
      id: 'r-04',
      code: 'R-04',
      name: '蒔',
      role: '培養基技師',
      group: '調配組',
      onDuty: false,
      specialty: '餐點與停留時間',
      note: '吃飽以後會想睡，這在預期之內。',
      profile: '堅持所有餐點都要能單手食用，因為另一隻手通常抱著抱枕。',
      photo: '',
      leaf: 'willow',
      order: 40
    }
  ],
  logs: [
    {
      id: 'log-017',
      number: '017',
      body: '研究對象於巢內飲用熱飲後，平均停留時間增加 43%。',
      verdict: '推測：咖啡具有築巢誘導性。'
    },
    {
      id: 'log-024',
      number: '024',
      body: '研究對象在抱枕數量增加後，主動離巢意願顯著降低。',
      verdict: '推測：抱枕具有高度危險性。'
    },
    {
      id: 'log-031',
      number: '031',
      body: '某株植物於研究對象午睡後突然抽出新芽。原因不明。',
      verdict: '目前已將研究對象列為植物肥料替代品候選。'
    },
    {
      id: 'log-042',
      number: '042',
      body: '研究員發現，某些研究對象會在沒有任何指示的情況下自行尋找巢穴。',
      verdict: '「人類似乎天生具有築巢本能。」'
    }
  ]
}
