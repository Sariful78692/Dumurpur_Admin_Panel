import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // এটি নতুন যুক্ত করা হলো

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
const analytics = getAnalytics(app);

export const db = getFirestore(app);
export const storage = getStorage(app); // এটিও নতুন যুক্ত করা হলো