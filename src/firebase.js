import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; 

const firebaseConfig = {
  apiKey: "AIzaSyDgHan7ZXVcTRZwtgjwXWKSRX6tqt2LBjc",
  authDomain: "invoice-app-8c9f3.firebaseapp.com",
  projectId: "invoice-app-8c9f3",
  storageBucket: "invoice-app-8c9f3.firebasestorage.app",
  messagingSenderId: "499388666791",
  appId: "1:499388666791:web:cfc1e9f322560251981c82",
  measurementId: "G-H13SQYCMZH"
};


export const app = initializeApp(firebaseConfig);
// export const auth = getAuth();
export const db = getFirestore(app);
export const auth = getAuth(app);
