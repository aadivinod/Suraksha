// firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase config (replace with real values from console)
const firebaseConfig = {
  apiKey: "AIzaSyByRpKKDXlrZx1gjJxW0JP5kUdiPHPr4aQ",
  authDomain: "suraksha-77990.firebaseapp.com",
  projectId: "suraksha-77990", // ✅ corrected
  storageBucket: "suraksha-77990.firebasestorage.app",
  messagingSenderId: "913765003747", // ✅ replace from console
  appId: "1:913765003747:web:c5f3823fe8405b723f70d6" // ✅ replace from console
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase services
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
