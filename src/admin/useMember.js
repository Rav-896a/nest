import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase.js'
import { auth } from './auth.js'

// status：loading、signed-out、pending（帳號還沒開通或已停用）、ready、error
export default function useMember() {
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let stopMember = () => {}
    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopMember()
      stopMember = () => {}
      if (!user) return setState({ status: 'signed-out' })

      setState({ status: 'loading' })
      stopMember = onSnapshot(
        doc(db, 'members', user.uid),
        (snapshot) => {
          const member = snapshot.data()
          setState(member?.active ? { status: 'ready', user, member } : { status: 'pending', user })
        },
        () => setState({ status: 'error', user }),
      )
    })
    return () => {
      stopMember()
      stopAuth()
    }
  }, [])

  return state
}
