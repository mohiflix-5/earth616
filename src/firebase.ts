import { initializeApp } from 'firebase/app';
import { getAuth, User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const ADMIN_EMAIL = 'mohistudio95@gmail.com';

const firebaseConfig = {
  apiKey: 'AIzaSyB-a2NI3Rc2DT_Iw7xaYzLDwhWQk99pFJM',
  authDomain: 'earth616news.firebaseapp.com',
  projectId: 'earth616news',
  storageBucket: 'earth616news.firebasestorage.app',
  messagingSenderId: '439912244811',
  appId: '1:439912244811:web:8afbb3389c9b7b8c064fce',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export function isAuthorizedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function isAuthorizedAdminUser(user: User | null | undefined): boolean {
  return Boolean(user && isAuthorizedAdminEmail(user.email));
}
