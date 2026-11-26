
import {
  initializeApp,
  getApps,
  getApp,
  type FirebaseOptions,
} from 'firebase/app';

import {
  getAuth,
  initializeAuth,
  // @ts-expect-error Firebase's generic TypeScript declarations omit this React Native export.
  getReactNativePersistence,
} from 'firebase/auth';

import { createAsyncStorage } from '@react-native-async-storage/async-storage';

import { getFirestore } from 'firebase/firestore';

// Firebase project configuration
const firebaseConfig: FirebaseOptions = {
  apiKey: 'AIzaSyCB4Ber2Oe6mHWoHrg7CIBTEFtvLNFfHvM',
  authDomain: 'studysphere-9759f.firebaseapp.com',
  projectId: 'studysphere-9759f',
  storageBucket: 'studysphere-9759f.firebasestorage.app',
  messagingSenderId: '960113446030',
  appId: '1:960113446030:web:38c22f142662fc2c52cddf',
  measurementId: 'G-SJWL7KL05X',
};

// Initialize Firebase
const firebaseApp = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

// Initialize AsyncStorage v3
const appStorage = createAsyncStorage('studysphere');

// Initialize Firebase Authentication with persistent storage
function createFirebaseAuth() {
  try {
    return initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(appStorage),
    });
  } catch (error) {
    if (
      (error as { code?: string }).code === 'auth/already-initialized'
    ) {
      return getAuth(firebaseApp);
    }

    throw error;
  }
}

// Export Firebase services
export const auth = createFirebaseAuth();
export const db = getFirestore(firebaseApp);


