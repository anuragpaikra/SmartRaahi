import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyC7_qXaNkzAfZrMdRs1Gq-Yt1UuLrFwe_8",
  authDomain: "livebustracker-d3f99.firebaseapp.com",
  databaseURL: "https://livebustracker-d3f99-default-rtdb.firebaseio.com",
  projectId: "livebustracker-d3f99",
  storageBucket: "livebustracker-d3f99.firebasestorage.app",
  messagingSenderId: "938556413761",
  appId: "1:938556413761:web:4c4890b1ac02ce6899f3c0",
  measurementId: "G-JK6VY4SK4L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const analytics = getAnalytics(app);
export default app;
