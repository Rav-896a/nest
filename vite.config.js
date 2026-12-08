import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { PAGES } from './src/data/site.js'

// GitHub Pages 只認得實際存在的檔案。
// 替每個網址放一份 index.html，直接打開或重新整理 /nest/logs 才不會出現 404。
function pagesForGitHub() {
  return {
    name: 'pages-for-github',
    apply: 'build',
    closeBundle() {
      for (const { path } of PAGES) {
        if (path === '/') continue
        mkdirSync(`dist${path}`, { recursive: true })
        copyFileSync('dist/index.html', `dist${path}/index.html`)
      }
      copyFileSync('dist/index.html', 'dist/404.html')
    },
  }
}

export default defineConfig({
  // 必須和 GitHub 倉庫名稱相同。倉庫改名時，這裡和 src/main.jsx 的 basename 也要一起改。
  base: '/nest/',
  plugins: [react(), tailwindcss(), pagesForGitHub()],
})
