export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyApm1BKzQJ-pD_A9oBlX8E7UQUh-JWZQ6E',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'aura-ai-b4879.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'aura-ai-b4879',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'aura-ai-b4879.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '676801017416',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:676801017416:web:1daf668970d972603f4a7d',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-6N03QM6S1N',
};
