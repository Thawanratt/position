import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  addDoc, 
  arrayUnion // เพิ่มอันนี้เข้ามา
} from "firebase/firestore";
import { db, serverTimestamp } from "./firebase-config.js";

// --- ฟังก์ชันเพิ่มสินค้าลงตะกร้า (/carts) ---
export const addToCart = async (userId, product) => {
  try {
    const cartRef = doc(db, "carts", userId);
    const cartSnap = await getDoc(cartRef);

    if (cartSnap.exists()) {
      // ใช้ arrayUnion จะปลอดภัยกว่าการดึงออกมาแล้วยัดกลับเข้าไปเอง
      await updateDoc(cartRef, {
        items: arrayUnion(product),
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(cartRef, {
        items: [product],
        updatedAt: serverTimestamp()
      });
    }
    console.log("เพิ่มลงตะกร้าสำเร็จ!");
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการเพิ่มตะกร้า:", error);
    throw error;
  }
};

// --- ฟังก์ชันสร้างคำสั่งซื้อ (/orders) ---
export const createOrder = async (orderData) => {
  try {
    const docRef = await addDoc(collection(db, "order"), {
      ...orderData,
      status: "pending",
      createdAt: serverTimestamp()
    });
    console.log("สร้าง Order สำเร็จ ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการสร้าง Order:", error);
    throw error;
  }
};