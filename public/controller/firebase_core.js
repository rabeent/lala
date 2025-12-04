// firebase_core.js

// Core
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";

// Features
import { getAuth } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-storage.js";
import { getFunctions } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-functions.js"; // ADDED THIS

 const firebaseConfig = {
    apiKey: "AIzaSyA1cGUPHCL2E6Q7jAQMz2gtwJh3ogmUaxg",
    authDomain: "rthapa17-cmsc5373-webapp.firebaseapp.com",
    projectId: "rthapa17-cmsc5373-webapp",
    storageBucket: "rthapa17-cmsc5373-webapp.firebasestorage.app", 
    messagingSenderId: "312989614837",
    appId: "1:312989614837:web:b7cefefabad3f8bcc0fbbc"
  };

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app); 