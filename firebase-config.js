import { initializeApp } from "firebase/app";
import { getFirestore, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC4p1YXyC8FN3axCi_lKgqBQVxfDXZxE9M",
  authDomain: "cosmeticweb-ec26c.firebaseapp.com",
  projectId: "cosmeticweb-ec26c",
  storageBucket: "cosmeticweb-ec26c.firebasestorage.app",
  messagingSenderId: "1027907434020",
  appId: "1:1027907434020:web:fb5b759ec99f89b3f20ab1"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export { serverTimestamp };