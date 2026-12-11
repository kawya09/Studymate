import { getApp, getApps, initializeApp } from "firebase/app"
// @ts-ignore - getReactNativePersistence is only exposed through the React Native build
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { getFirestore } from "firebase/firestore"
import { Platform } from "react-native"

// Values come from `.env` (see `.env.example`). Expo only inlines
// EXPO_PUBLIC_* variables when they are read as literal `process.env.NAME`.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
}

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.warn(
    "Firebase is not configured. Copy .env.example to .env and fill in your Firebase web app values."
  )
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

const createAuth = () => {
  if (Platform.OS === "web") return getAuth(app)
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    })
  } catch {
    // Fast Refresh re-runs this module; auth is already initialised then.
    return getAuth(app)
  }
}

export const auth = createAuth()
export const db = getFirestore(app)
