import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { PAGES } from './src/data/site.js'

// GitHub Pages 只認得實際存在的檔案。
// 替每個網址放一份 index.html，直接打開或重新整理 /nest/logs 才不會出現 404。
function pagesForGitHub() {
  let out
  return {
    name: 'pages-for-github',
    apply: 'build',
    configResolved(config) {
      out = config.build.outDir
    },
    closeBundle() {
      const html = readFileSync(`${out}/index.html`, 'utf8')
      const add = (path, content) => {
        mkdirSync(`${out}${path}`, { recursive: true })
        writeFileSync(`${out}${path}/index.html`, content)
      }
      for (const { path } of PAGES) if (path !== '/') add(path, html)
      // 後台不讓搜尋引擎收錄
      add('/admin', html.replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'))
      writeFileSync(`${out}/404.html`, html)
    },
  }
}

export default defineConfig({
  // 必須和 GitHub 倉庫名稱相同。倉庫改名時，這裡和 src/main.jsx 的 basename 也要一起改。
  base: '/nest/',
  plugins: [react(), tailwindcss(), pagesForGitHub()],
})
