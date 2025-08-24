// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyByRpKKDXlrZx1gjJxW0JP5kUdiPHPr4aQ",
  authDomain: "suraksha-77990.firebaseapp.com",
  projectId: "913765003747",
  storageBucket: "suraksha-77990.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get Auth instance
const auth = getAuth(app);

// Export Auth & Firestore (if needed later)
export { auth };
