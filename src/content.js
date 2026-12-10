import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase.js'

// 前台只讀沒有封存的資料（資料庫規則也只允許這樣讀）
export async function loadPublic(kind) {
  const snapshot = await getDocs(query(collection(db, kind), where('archived', '==', false)))
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// 首頁文字：一份文件 site/text
export async function loadSiteText() {
  const { doc, getDoc } = await import('firebase/firestore')
  const snapshot = await getDoc(doc(db, 'site', 'text'))
  return snapshot.data() ?? {}
}
