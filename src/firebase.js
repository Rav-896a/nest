import { initializeApp } from 'firebase/app'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

// 這是公開的連線地址，不是密碼。誰能讀寫資料由 firestore.rules 決定。
const config = {
  apiKey: 'AIzaSyAJ5YNOki1H8llCEiOoD-O7m6F6hVGfmFQ',
  authDomain: 'nest-lab-54e44.firebaseapp.com',
  projectId: 'nest-lab-54e44',
  storageBucket: 'nest-lab-54e44.firebasestorage.app',
  messagingSenderId: '31713139306',
  appId: '1:31713139306:web:852d7ea4dd8e316eb94813',
}

// 自動測試時改連假的 Firebase，不會碰到正式資料
export const testing = import.meta.env.MODE === 'emulator'
export const app = initializeApp(testing ? { ...config, projectId: 'demo-nest' } : config)
export const db = getFirestore(app)

if (testing) connectFirestoreEmulator(db, '127.0.0.1', 8080)
