import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyBZlK68b3b1YqzwEpv4iPV84n-PyvIeR5w',
  authDomain: 'sptclinic-2d625.firebaseapp.com',
  projectId: 'sptclinic-2d625',
  storageBucket: 'sptclinic-2d625.firebasestorage.app',
  messagingSenderId: '905145226634',
  appId: '1:905145226634:web:8ca3cbd4878869eefea473',
  measurementId: 'G-JPJ498K289'
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics only when supported in the browser environment
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics initialization errors (e.g., ad blockers)
    });
}

