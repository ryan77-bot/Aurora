// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDHCE0CP6x51qQ-3n6MxK-ielzk0tUqiJw",
  authDomain: "auroramusic-13178.firebaseapp.com",
  projectId: "auroramusic-13178",
  storageBucket: "auroramusic-13178.firebasestorage.app",
  messagingSenderId: "577502602231",
  appId: "1:577502602231:web:6e4381fa1790ce96ba04f2",
  measurementId: "G-HFRC4F0ETT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);