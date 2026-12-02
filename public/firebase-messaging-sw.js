// Background reminders: shows OnTrack reminders when the site is closed or in the background (SC7).
// Service workers can't use the npm package, so this loads Firebase from Google's CDN.
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey: 'AIzaSyBc2wrw9TD_sCL4kBoGmf5I8--ndM-ZcbA',
  authDomain: 'ontrack-csproject.firebaseapp.com',
  projectId: 'ontrack-csproject',
  storageBucket: 'ontrack-csproject.firebasestorage.app',
  messagingSenderId: '338349054831',
  appId: '1:338349054831:web:2d761b5854f1ec3467e69a',
})

// Firebase shows the reminder's title and text, and the link opens OnTrack when it's clicked
firebase.messaging()
