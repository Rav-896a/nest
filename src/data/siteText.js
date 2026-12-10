// 首頁的文字。後台「網站文字」分頁可以修改；後台沒改過的欄位會用這裡的預設內容。
// 新增欄位時：在 DEFAULT_TEXT 加預設值，在 TEXT_GROUPS 加到後台表單，再到首頁使用。

export const DEFAULT_TEXT = {
  heroLabel: '研究植物、巢穴與人類三者間之共生關係，探討「舒適」是否能作為一種植物生長媒介。',
  heroLogNumber: '042',
  heroLogBody: '研究員發現，某些研究對象會在沒有任何指示的情況下自行尋找巢穴。',
  heroLogVerdict: '「人類似乎天生具有築巢本能。」',

  prefaceTitle: '研究員並非海德林的原生種。',
  preface: [
    '我們來自星海彼端。在那裡，機器能回答所有問題，畫面每隔幾秒就換一個，沒有人需要等待，也沒有人停下來。效率年年上升，情感年年稀薄。某一天我們發現，已經沒有人說得出「想念」是什麼感覺。',
    '後來，我們在海德林找到一種植物。它會吸收周遭的情緒，並轉化為以太。',
    '為了研究它，也為了找回遺失的東西，我們在森都的薰衣草苗圃築了幾座巢。有的給一個人，有的給許多人，有的可以睡覺。',
    '您只需要坐下來。其餘的，植物會處理。',
  ].join('\n\n'),

  nestTitle: '挑一座巢',
  nestSingleName: '單人獨居巢',
  nestSingleText: '適合專心沉思或短暫休眠的個體，環境安寧。',
  nestSharedName: '多棲共生巢',
  nestSharedText: '設有大量軟墊與溫暖光線，鼓勵多名對象共同築巢。',
  nestDeepName: '沉睡深巢',
  nestDeepText: '配有高危險性抱枕，深度睡眠率高達 98%。',

  rulesTitle: '研究對象注意事項',
  rules: [
    '進入本所後，視同自願成為研究樣本。',
    '請勿拔取、啃食或擅自帶走研究植物。',
    '若植物主動靠近您，請保持冷靜。',
    '若發現自己開始對某一巢產生歸屬感，屬正常研究現象。',
    '巢內可以睡覺。但請勿霸佔超過一個研究週期。',
    '若研究員提供咖啡，請飲用。這是研究的一環。',
    '若您在巢中睡著，研究員有權記錄您的睡眠狀況。',
    '本所不保證研究結束後您仍願意離開。',
  ].join('\n'),
  signButton: '我已閱讀，自願成為樣本',
  signedMessage: '感謝您的配合。植物已經知道您來了。',

  hypothesesTitle: '研究假說',
  hypotheses: [
    '人類於巢中感到越舒適，植物生長狀況越良好。',
    '適量咖啡香氣可能對部分植物具有正向刺激作用。',
    '兩名以上研究對象共同棲息於同一巢穴時，植物生長速度可能提升。',
    '睡眠中的人類會產生特殊的「巢氣」，其成分及對植物之影響尚待研究。',
  ].join('\n'),

  shopTitle: '前往本所',
  shopServer: '籌備中，確定後公布',
  shopAddress: '森都　薰衣草苗圃（門牌確定後公布）',
  shopHours: '籌備中，確定後公布',
}

const ONE_PER_LINE = '一行一條，按 Enter 換下一條。'

export const TEXT_GROUPS = [
  {
    title: '營業資訊',
    fields: [
      { key: 'shopTitle', label: '區塊標題' },
      { key: 'shopServer', label: '伺服器' },
      { key: 'shopAddress', label: '地址' },
      { key: 'shopHours', label: '營業時間', rows: 3 },
    ],
  },
  {
    title: '主視覺',
    fields: [
      { key: 'heroLabel', label: 'NEST 標籤上的說明', rows: 3 },
      { key: 'heroLogNumber', label: '旁邊那則紀錄的編號' },
      { key: 'heroLogBody', label: '紀錄內容', rows: 3 },
      { key: 'heroLogVerdict', label: '紀錄的推測或結論' },
    ],
  },
  {
    title: '世界觀前言',
    fields: [
      { key: 'prefaceTitle', label: '標題' },
      { key: 'preface', label: '內文', rows: 12, hint: '空一行代表換段落。' },
    ],
  },
  {
    title: '巢穴介紹',
    fields: [
      { key: 'nestTitle', label: '區塊標題' },
      { key: 'nestSingleName', label: '第一座巢的名稱（小巢插圖）' },
      { key: 'nestSingleText', label: '第一座巢的說明', rows: 2 },
      { key: 'nestSharedName', label: '第二座巢的名稱（寬巢插圖）' },
      { key: 'nestSharedText', label: '第二座巢的說明', rows: 2 },
      { key: 'nestDeepName', label: '第三座巢的名稱（抱枕深巢插圖）' },
      { key: 'nestDeepText', label: '第三座巢的說明', rows: 2 },
    ],
  },
  {
    title: '注意事項',
    fields: [
      { key: 'rulesTitle', label: '標題' },
      { key: 'rules', label: '條文', rows: 10, hint: `${ONE_PER_LINE}編號（一、二、三…）會自動加上，最多十二條。` },
      { key: 'signButton', label: '確認按鈕上的文字' },
      { key: 'signedMessage', label: '蓋章後顯示的話' },
    ],
  },
  {
    title: '研究假說',
    fields: [
      { key: 'hypothesesTitle', label: '標題' },
      { key: 'hypotheses', label: '假說', rows: 6, hint: `${ONE_PER_LINE}編號（N-01、N-02…）會自動加上。` },
    ],
  },
]

// 把多行文字拆成一條一條，空白行會被略過
export const lines = (text) => String(text).split('\n').map((s) => s.trim()).filter(Boolean)
// 用空行分段
export const paragraphs = (text) => String(text).split(/\n\s*\n/).map((s) => s.replace(/\s*\n\s*/g, '')).filter(Boolean)
