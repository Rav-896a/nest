import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase.js'

// 後台即時讀取整個集合（包含已封存的資料）。其他組員修改時，畫面會自動更新
export default function useLive(kind) {
  const [state, setState] = useState({ status: 'loading', items: [] })

  useEffect(
    () => onSnapshot(
      collection(db, kind),
      (snapshot) => setState({ status: 'ready', items: snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) }),
      () => setState({ status: 'error', items: [] }),
    ),
    [kind],
  )

  return state
}
