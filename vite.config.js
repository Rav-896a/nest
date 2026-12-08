import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // 必須和 GitHub 倉庫名稱相同。倉庫改名時，這裡也要一起改。
  base: '/nest/',
  plugins: [react(), tailwindcss()],
})
