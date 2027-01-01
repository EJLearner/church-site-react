// This import loads the firebase namespace.
import {initializeApp} from 'firebase/app';

// These imports load individual services into the firebase namespace.
import 'firebase/auth';
import 'firebase/database';

// Set at build time (see .env.example). The fallbacks keep builds without a
// .env file working. These values are public, not secrets.
const firebaseApp = initializeApp({
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyAzTR9pqe-BTlPl_NrZLN6YqqyNxoLvtos',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'ct-data-773e4.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://ct-data-773e4.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'ct-data-773e4',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '127519582002',
});

export default firebaseApp;
