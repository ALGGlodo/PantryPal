import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "pantrypal-11d1d.firebaseapp.com",
  projectId: "pantrypal-11d1d",
  storageBucket: "pantrypal-11d1d.firebasestorage.app",
  messagingSenderId: "228678100079",
  appId: "1:228678100079:web:92e6ba93e1f86a7e05d99a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app)