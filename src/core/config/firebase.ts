import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';
import { firebaseEnv, isFirebaseConfigured } from './env';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedFirestore: Firestore | null = null;

function ensureApp(): FirebaseApp | null {
  if (!isFirebaseConfigured(firebaseEnv)) {
    return null;
  }
  if (cachedApp) {
    return cachedApp;
  }
  cachedApp = getApps().length === 0 ? initializeApp(firebaseEnv) : getApp();
  return cachedApp;
}

export function getFirebaseAuth(): Auth | null {
  const app = ensureApp();
  if (!app) {
    return null;
  }
  if (cachedAuth) {
    return cachedAuth;
  }
  if (Platform.OS === 'web') {
    cachedAuth = getAuth(app);
    return cachedAuth;
  }
  try {
    cachedAuth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    cachedAuth = getAuth(app);
  }
  return cachedAuth;
}

export function getFirebaseFirestore(): Firestore | null {
  const app = ensureApp();
  if (!app) {
    return null;
  }
  if (cachedFirestore) {
    return cachedFirestore;
  }
  cachedFirestore = getFirestore(app);
  return cachedFirestore;
}
