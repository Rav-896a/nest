import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { app, testing } from '../firebase.js'

export const auth = getAuth(app)

if (testing) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
