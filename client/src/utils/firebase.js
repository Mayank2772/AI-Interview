
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from 'firebase/auth'
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "interview-2cb6c.firebaseapp.com",
  projectId: "interview-2cb6c",
  storageBucket: "interview-2cb6c.firebasestorage.app",
  messagingSenderId: "43581754955",
  appId: "1:43581754955:web:170b2ac05956d9f3e407ce"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app)
const provider = new GoogleAuthProvider()

export{auth,provider}