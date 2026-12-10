# NEST｜巢．研究所

FF14 RP 咖啡廳官方網站。React + Vite + Tailwind CSS + Framer Motion，部署於 GitHub Pages。

## 在自己的電腦預覽

```
npm install
npm run dev
```

## 發布

`main` 分支有更新時，GitHub Actions 會自動建置並發布。

請勿把密碼、金鑰或客人資料放進這個倉庫，內容是公開的。

## 素材來源

- `src/assets/kraft.webp`（網站底層背景）：由 [ambientCG](https://ambientcg.com) 的 Paper006 與 Paper003 調色合成，CC0 授權。
- `src/assets/paper.webp`（紙張表面）：由 `scripts/make-paper.py` 產生。

## 後台與權限

- 後台網址是 `/nest/admin`，前台沒有連結。
- 誰能讀寫資料由 `firestore.rules` 決定。修改後要到 Firebase 主控台貼上並發布。
- `npm test` 會在假的 Firebase 裡測試前台、權限與後台（需要 Java 21），不會碰到正式資料。
- 菜單、菜單分類、研究員、觀察紀錄都在後台編輯。`src/data/samples.js` 只是範例內容，用於「匯入範例資料」和測試。
