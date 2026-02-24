// Firebase configuration for the mobile app
// Get these values from:
// Firebase Console -> Project Settings -> Your apps -> Web app -> firebaseConfig
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDYRAg1SR1Z_Z4oDfPhrNUSOfdnlm-D63U",
    authDomain: "citizencomplaint-2021b.firebaseapp.com",
    databaseURL: "https://citizencomplaint-2021b-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "citizencomplaint-2021b",
    storageBucket: "citizencomplaint-2021b.firebasestorage.app",
    messagingSenderId: "261687430548",
    appId: "1:261687430548:web:cacdc137f41311562a1381",
    measurementId: "G-PX11J8NQ3J"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);


export const db = getFirestore(app);
