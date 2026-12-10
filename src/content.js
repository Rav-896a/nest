import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase.js'

// 前台只讀沒有封存的資料（資料庫規則也只允許這樣讀）
export async function loadPublic(kind) {
  const snapshot = await getDocs(query(collection(db, kind), where('archived', '==', false)))
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}
