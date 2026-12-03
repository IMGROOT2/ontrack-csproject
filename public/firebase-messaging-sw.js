// Shows reminders when the site is closed (SC7).
// Service workers can't import npm packages, so Firebase loads from the CDN.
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

// Firebase shows the notification, clicking it opens OnTrack
firebase.messaging()
