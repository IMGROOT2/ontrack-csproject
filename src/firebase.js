import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Firebase setup: Auth, Firestore and Google sign-in. This web config is public by design; firestore.rules protects the data.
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
googleProvider.setCustomParameters({ prompt: 'select_account' }) // always show the account picker on shared computers
