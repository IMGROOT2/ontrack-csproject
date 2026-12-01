import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// This config is safe to keep in the browser code. What protects the data
// is Firebase Auth plus the rules in firestore.rules.
const firebaseConfig = {
  apiKey: 'AIzaSyBc2wrw9TD_sCL4kBoGmf5I8--ndM-ZcbA',
  authDomain: 'ontrack-csproject.firebaseapp.com',
  projectId: 'ontrack-csproject',
  storageBucket: 'ontrack-csproject.firebasestorage.app',
  messagingSenderId: '338349054831',
  appId: '1:338349054831:web:2d761b5854f1ec3467e69a',
}

export const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)

export const googleProvider = new GoogleAuthProvider()
// Always show the account picker, so students on a shared computer can pick their own account
googleProvider.setCustomParameters({ prompt: 'select_account' })
