import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBMTVsXrlG4jI4nQcLtLNNZOLIP4pGgxUs",
  authDomain: "tennis-893da.firebaseapp.com",
  projectId: "tennis-893da",
  storageBucket: "tennis-893da.firebasestorage.app",
  messagingSenderId: "39619316314",
  appId: "1:39619316314:web:1108ff2767c8ca825b6663",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);