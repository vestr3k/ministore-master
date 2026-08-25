import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQp9W2Sc332UIwvv79v_knBKDLacEwpmE",
  authDomain: "ministore-master.firebaseapp.com",
  projectId: "ministore-master",
  storageBucket: "ministore-master.firebasestorage.app",
  messagingSenderId: "1059578187647",
  appId: "1:1059578187647:web:3bb431d644163080fcd44a",
  measurementId: "G-6QP3B6PV92"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);