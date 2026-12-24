import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

export function getFirebaseAuth() {
  if (['apiKey', 'authDomain', 'projectId', 'appId'].some(key => !config[key])) {
    throw new Error('Firebase web configuration is incomplete. Add the VITE_FIREBASE_* values in Vercel.');
  }
  return getAuth(getApps().length ? getApp() : initializeApp(config));
}
