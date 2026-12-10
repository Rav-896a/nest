const WIDTH = 480
const HEIGHT = 600

// 把上傳的截圖裁成 4:5 並壓縮，存成文字放進資料庫（免費方案沒有圖片空間）
export async function compressPhoto(file) {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const scale = Math.max(WIDTH / bitmap.width, HEIGHT / bitmap.height)
  const width = bitmap.width * scale
  const height = bitmap.height * scale
  // 角色截圖通常臉在上半部，所以垂直方向從偏上的位置裁切
  canvas.getContext('2d').drawImage(bitmap, (WIDTH - width) / 2, (HEIGHT - height) * 0.3, width, height)

  const type = canvas.toDataURL('image/webp').startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg'
  for (const quality of [0.82, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL(type, quality)
    if (url.length < 250000) return url
  }
  throw new Error('圖片太大')
}
