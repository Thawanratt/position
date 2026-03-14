import { addToCart, createOrder } from "./database.js";

// สมมติ ID ผู้ใช้ (ในระบบจริงจะได้มาจากการ Login)
const userId = "user_test_01";

// 1. ตัวอย่างการกดปุ่ม "เพิ่มลงตะกร้า"
window.handleAddToCart = async () => {
  const product = {
    id: "p001",
    name: "Cosmetic Cream",
    price: 550,
    qty: 1,
    image: "link-to-image.jpg"
  };
  await addToCart(userId, product);
  alert("เพิ่มสินค้าแล้ว!");
};

// 2. ตัวอย่างการกดปุ่ม "ชำระเงิน"
window.handleCheckout = async () => {
  const orderData = {
    uid: userId,
    items: [{ id: "p001", name: "Cream", price: 550 }], // ดึงจากตะกร้าจริง
    total: 550,
    shipping: { fname: "สมชาย", address: "กรุงเทพ..." },
    payment: { method: "qr" }
  };
  const orderId = await createOrder(orderData);
  alert("สั่งซื้อสำเร็จ! เลขที่ใบสั่งซื้อ: " + orderId);
};