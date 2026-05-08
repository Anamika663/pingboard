import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Add your Firebase config to .env:
// VITE_FIREBASE_API_KEY=...
// VITE_FIREBASE_AUTH_DOMAIN=...
// VITE_FIREBASE_PROJECT_ID=...
// VITE_FIREBASE_APP_ID=...

const firebaseConfig = {
  apiKey:      import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:   import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId:       import.meta.env.VITE_FIREBASE_APP_ID,
};

let db = null;

try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (e) {
  console.warn('Firebase not configured — falling back to localStorage only.');
}

export { db };

// ── Device ID (no auth needed) ───────────────────────────────────────────────
export const getDeviceId = () => {
  let id = localStorage.getItem('pingboard-device-id');
  if (!id) {
    id = 'device_' + Math.random().toString(36).substr(2, 9) + Date.now();
    localStorage.setItem('pingboard-device-id', id);
  }
  return id;
};