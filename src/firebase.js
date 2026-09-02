import { initializeApp } from "firebase/app";
// অফলাইনের জন্য ফায়ারস্টোর থেকে নিচের ফাংশনগুলো ইমপোর্ট করতে হবে
import { initializeFirestore, persistentLocalCache, persistentSingleTabManager } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // আপনার নতুন স্টোরেজ

const firebaseConfig = {
  apiKey: "AIzaSyASu15Dzkk7Pk7KG9eJBIufxjXS7TFOevA",
  authDomain: "dumurpur-dorbar-sharif.firebaseapp.com",
  projectId: "dumurpur-dorbar-sharif",
  storageBucket: "dumurpur-dorbar-sharif.firebasestorage.app",
  messagingSenderId: "1084153146828",
  appId: "1:1084153146828:web:dbfe4f03bb9d6e77884169",
  measurementId: "G-S1PXNPBQ9M"
};

const app = initializeApp(firebaseConfig);

// ১. অফলাইন ডেটা সেভ রাখার জন্য ফায়ারস্টোর সেটআপ
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentSingleTabManager() })
});

// ২. আপনার স্টোরেজ সেটআপ
export const storage = getStorage(app);

// (নোট: মোবাইল অ্যাপে web-এর getAnalytics অনেক সময় ক্র্যাশ করে, তাই আমি সেটি সরিয়ে দিয়েছি যাতে অ্যাপ স্মুথলি চলে)।