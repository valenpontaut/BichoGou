// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeFirestore } from "firebase/firestore";

// import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD5Nbp8YY6C_vvNHJHbxIv6SrqHHhHf6nw",
  authDomain: "bichogou.firebaseapp.com",
  projectId: "bichogou",
  storageBucket: "bichogou.firebasestorage.app",
  messagingSenderId: "935558687753",
  appId: "1:935558687753:web:6e779e3563a9c627f75cd8",
  measurementId: "G-482JEWL93L"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});
// Initialize Firestore with options that make the web SDK work better on React Native.
// This forces long polling and disables fetch streams which avoid WebChannel transport errors
// seen on some React Native environments (see: WebChannelConnection RPC 'Write' stream errored).
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

// Re-export auth functions for use in the app
export { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged 
} from "firebase/auth";

// Re-export firestore functions for use in the app
export {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where
} from "firebase/firestore";