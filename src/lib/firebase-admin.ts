import admin from 'firebase-admin';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAtz1906br9XFVCkGruDUoMx-PDCjCI4VE",
    authDomain: "codepilot-gqg96.firebaseapp.com",
    projectId: "codepilot-gqg96",
    storageBucket: "codepilot-gqg96.appspot.com",
    messagingSenderId: "161097514156",
    appId: "1:161097514156:web:2928c874c80b215f9a3309"
};
  
// This is the key part for server-side operations
// In a server environment (like Next.js server actions), you use the Admin SDK
if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
        });
    } catch (error) {
        console.log('Firebase admin initialization error', error);
    }
}

// We export the initialized admin auth and firestore instances
const auth = admin.auth();
const firestore = admin.firestore();

export { auth, firestore };
