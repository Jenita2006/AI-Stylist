import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeFirestore, 
  getFirestore, 
  collection, 
  addDoc, 
  setDoc, 
  getDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  serverTimestamp,
  getDocs,
  where
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';

// Your web app's Firebase configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyBAMzHEXKSKv7qSBBzzCg0A5MpvTaKl34o",
  authDomain: "tranquil-simplicity-c6d0h.firebaseapp.com",
  projectId: "tranquil-simplicity-c6d0h",
  storageBucket: "tranquil-simplicity-c6d0h.firebasestorage.app",
  messagingSenderId: "31109214378",
  appId: "1:31109214378:web:52262403a776e4c693a0d3"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Correctly handle the custom databaseId for Firestore
const db = initializeFirestore(app, {
  databaseId: "ai-studio-e27639c2-9c5f-4191-bd37-462f9d672484"
} as any);

const auth = getAuth(app);
const storage = getStorage(app);

// Helper to log user or customer activities in Firestore
export async function logActivity(type: string, details: string = '', productId?: string, productName?: string) {
  try {
    const currentUser = auth.currentUser;
    const userId = currentUser ? currentUser.uid : 'anonymous_visitor';
    const email = currentUser ? currentUser.email : 'anonymous';
    
    await addDoc(collection(db, 'activities'), {
      userId,
      email,
      type, // 'visit' | 'click_product' | 'add_to_cart' | 'checkout' | 'wishlist' | 'skin_analysis'
      details,
      productId: productId || null,
      productName: productName || null,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error('Failed to write activity logs:', error);
  }
}

// Log orders
export async function createOrderInDB(orderData: {
  userId?: string;
  name: string;
  email: string;
  items: any[];
  totalAmount: number;
  address: string;
  phone: string;
}) {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      status: 'Pending',
      timestamp: serverTimestamp()
    });
    
    // Log as matching activity
    await logActivity('checkout', `Placed order ${docRef.id} for ₹${orderData.totalAmount.toLocaleString('en-IN')}`);
    
    return docRef.id;
  } catch (error) {
    console.error('Failed to place order:', error);
    throw error;
  }
}

export const createOrder = createOrderInDB;

export { 
  app, 
  db, 
  auth, 
  storage, 
  collection, 
  addDoc, 
  setDoc, 
  getDoc, 
  doc, 
  updateDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  serverTimestamp,
  getDocs,
  where,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  ref,
  uploadString,
  getDownloadURL
};
export type { FirebaseUser };
