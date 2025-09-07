// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAtz1906br9XFVCkGruDUoMx-PDCjCI4VE",
  authDomain: "codepilot-gqg96.firebaseapp.com",
  projectId: "codepilot-gqg96",
  storageBucket: "codepilot-gqg96.appspot.com",
  messagingSenderId: "161097514156",
  appId: "1:161097514156:web:2928c874c80b215f9a3309"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
