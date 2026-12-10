// Service worker nhận thông báo đẩy khi app đang đóng.
importScripts('https://www.gstatic.com/firebasejs/13.5.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.5.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBkkU9_qHaplIsrs_GGf0nh6pIXesmtFEQ',
  authDomain: 'lich-van-nien-vn.firebaseapp.com',
  projectId: 'lich-van-nien-vn',
  storageBucket: 'lich-van-nien-vn.firebasestorage.app',
  messagingSenderId: '690463501620',
  appId: '1:690463501620:web:1b777f3bd2218b26054961',
});

// Tin có phần notification được SDK tự hiện; bấm vào mở link trong fcmOptions.link.
firebase.messaging();
