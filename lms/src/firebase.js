import { initializeApp, deleteApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Connected directly to your provisioned CoreSudo Labs Firebase project
 * (same project and named Firestore database as coresudolabs.dev).
 *
 * NOTE: Do NOT use Firebase Storage, Cloud Functions, or private Admin SDK keys here.
 * All data access is enforced by firestore.rules.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyB-ReKWQ04F8wo2VthRmrz3xMkbBrDYNvY',
  authDomain: 'gen-lang-client-0882453702.firebaseapp.com',
  projectId: 'gen-lang-client-0882453702',
  firestoreDatabaseId: 'ai-studio-coresudolabs-5b0923b9-480c-40fc-bff0-73df4edd3916',
  storageBucket: 'gen-lang-client-0882453702.firebasestorage.app',
  messagingSenderId: '569194396268',
  appId: '1:569194396268:web:03f2f2d98eab5a4510f649',
};

export const ADMIN_EMAIL = 'coresudolabs@gmail.com';

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('YOUR_')
);

// Primary Firebase app instance (used for normal admin/intern session and Firestore)
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
// CRITICAL: Pass firestoreDatabaseId explicitly for the AI Studio provisioned database
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Creates a temporary secondary Firebase App + Auth instance so the admin can
 * create a new intern Auth account without signing out of their own admin session.
 * Always call cleanup() in a finally block after creating the user.
 */
export function createSecondaryAuth() {
  const uniqueName = `intern-provision-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const secondaryApp = initializeApp(firebaseConfig, uniqueName);
  const secondaryAuth = getAuth(secondaryApp);

  const cleanup = async () => {
    try {
      await signOut(secondaryAuth);
    } catch {
      // Ignore sign-out error if no user was created
    }
    try {
      await deleteApp(secondaryApp);
    } catch {
      // Ignore cleanup error
    }
  };

  return { secondaryAuth, cleanup };
}
