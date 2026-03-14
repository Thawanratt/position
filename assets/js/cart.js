

const Cart = (() => {
  const STORAGE_KEY = 'cosmetics_cart';

  /* ---------- CORE DATA ---------- */
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    updateBadge();
    renderCartDrawer();
  }

  function addItem(product) {
    // product = { id, name, brand, price, image }
    const cart = getCart();
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    saveCart(cart);
    showToast(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`);
    animateCartIcon();
  }

  function removeItem(id) {
    saveCart(getCart().filter(i => i.id !== id));
  }

  function changeQty(id, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeItem(id);
    else saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function getTotal() {
    return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function getTotalItems() {
    return getCart().reduce((sum, i) => sum + i.qty, 0);
  }

  /* ---------- BADGE ---------- */
  function updateBadge() {
    const count = getTotalItems();
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  /* ---------- CART ICON ANIMATION ---------- */
  function animateCartIcon() {
    document.querySelectorAll('.nav-cart').forEach(el => {
      el.classList.add('cart-pop');
      setTimeout(() => el.classList.remove('cart-pop'), 400);
    });
  }

  /* ---------- TOAST ---------- */
  function showToast(msg) {
    let toast = document.getElementById('cart-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cart-toast';
      toast.innerHTML = `<i class="fas fa-check-circle"></i> <span></span>`;
      document.body.appendChild(toast);
    }
    toast.querySelector('span').textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  /* ---------- CART DRAWER ---------- */
  function buildDrawer() {
    if (document.getElementById('cart-drawer')) return;

    // Overlay
    const overlay = document.createElement('div');
    overlay.id = 'cart-overlay';
    overlay.onclick = closeDrawer;
    document.body.appendChild(overlay);

    // Drawer
    const drawer = document.createElement('div');
    drawer.id = 'cart-drawer';
    drawer.innerHTML = `
      <div class="drawer-header">
        <h3><i class="fas fa-shopping-cart"></i> ตะกร้าสินค้า</h3>
        <button class="drawer-close" onclick="Cart.closeDrawer()"><i class="fas fa-times"></i></button>
      </div>
      <div class="drawer-body" id="drawer-body"></div>
      <div class="drawer-footer" id="drawer-footer"></div>
    `;
    document.body.appendChild(drawer);

    // Click cart icon → open drawer
    document.querySelectorAll('.nav-cart').forEach(el => {
      el.style.cursor = 'pointer';
      el.onclick = openDrawer;
    });
  }

  function renderCartDrawer() {
    const body = document.getElementById('drawer-body');
    const footer = document.getElementById('drawer-footer');
    if (!body || !footer) return;

    const cart = getCart();

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="drawer-empty">
          <div class="empty-icon"><i class="fas fa-shopping-bag"></i></div>
          <p>ยังไม่มีสินค้าในตะกร้า</p>
          <span>เลือกสินค้าที่คุณชอบแล้วเพิ่มลงตะกร้าได้เลย</span>
        </div>`;
      footer.innerHTML = '';
      return;
    }

    body.innerHTML = cart.map(item => `
      <div class="drawer-item" data-id="${item.id}">
        <div class="di-img">
          <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/70x70/fce8ef/c0385a?text=IMG'"/>
        </div>
        <div class="di-info">
          <span class="di-brand">${item.brand}</span>
          <p class="di-name">${item.name}</p>
          <span class="di-price">฿${(item.price).toLocaleString()}</span>
        </div>
        <div class="di-actions">
          <div class="di-qty">
            <button onclick="Cart.changeQty('${item.id}', -1)"><i class="fas fa-minus"></i></button>
            <span>${item.qty}</span>
            <button onclick="Cart.changeQty('${item.id}', 1)"><i class="fas fa-plus"></i></button>
          </div>
          <button class="di-remove" onclick="Cart.removeItem('${item.id}')"><i class="fas fa-trash-alt"></i></button>
        </div>
      </div>
    `).join('');

    const total = getTotal();
    footer.innerHTML = `
      <div class="drawer-summary">
        <div class="summary-row">
          <span>รวมทั้งหมด (${getTotalItems()} รายการ)</span>
          <span class="summary-total">฿${total.toLocaleString()}</span>
        </div>
        <div class="summary-row muted">
          <span>ค่าจัดส่ง</span>
          <span>${total >= 500 ? '<span class="free-ship">ฟรี!</span>' : '฿50'}</span>
        </div>
        ${total < 500 ? `<p class="free-ship-hint">ซื้อเพิ่มอีก ฿${(500 - total).toLocaleString()} เพื่อรับส่งฟรี!</p>` : ''}
      </div>
      <button class="drawer-checkout" onclick="Cart.checkout()">
        <i class="fas fa-lock"></i> ดำเนินการชำระเงิน
      </button>
      <button class="drawer-clear" onclick="Cart.clearCart()">ล้างตะกร้า</button>
    `;
  }

  function openDrawer() {
    buildDrawer();
    renderCartDrawer();
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('cart-overlay').classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const d = document.getElementById('cart-drawer');
    const o = document.getElementById('cart-overlay');
    if (d) d.classList.remove('open');
    if (o) o.classList.remove('show');
    document.body.style.overflow = '';
  }
function checkout() {
  const user = typeof firebase !== 'undefined' 
    ? firebase.auth().currentUser 
    : null;

  if (!user) {
    sessionStorage.setItem('redirect_after_login', 'checkout.html');
    closeDrawer();
    window.location.href = 'login.html';
    return;
  }

  closeDrawer();
  window.location.href = 'checkout.html';
}
  /* ---------- INJECT STYLES ---------- */
  function injectStyles() {
    if (document.getElementById('cart-styles')) return;
    const style = document.createElement('style');
    style.id = 'cart-styles';
    style.textContent = `
      /* BADGE */
      .cart-badge { display: flex; }

      /* CART ICON POP */
      @keyframes cartPop {
        0%   { transform: scale(1); }
        40%  { transform: scale(1.35) rotate(-8deg); }
        70%  { transform: scale(0.9) rotate(4deg); }
        100% { transform: scale(1); }
      }
      .cart-pop { animation: cartPop 0.4s ease; }

      /* TOAST */
      #cart-toast {
        position: fixed;
        bottom: 32px; left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: #1a0a10;
        color: #fff;
        padding: 12px 24px;
        border-radius: 30px;
        font-family: 'Prompt', sans-serif;
        font-size: 0.88rem;
        display: flex;
        align-items: center;
        gap: 10px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s, transform 0.3s;
        z-index: 9999;
        box-shadow: 0 6px 24px rgba(0,0,0,0.25);
        white-space: nowrap;
      }
      #cart-toast i { color: #2ecc71; font-size: 1rem; }
      #cart-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      /* OVERLAY */
      #cart-overlay {
        position: fixed; inset: 0;
        background: rgba(26,10,16,0.55);
        z-index: 1000;
        opacity: 0; pointer-events: none;
        transition: opacity 0.3s;
        backdrop-filter: blur(2px);
      }
      #cart-overlay.show { opacity: 1; pointer-events: all; }

      /* DRAWER */
      #cart-drawer {
        position: fixed;
        top: 0; right: 0;
        width: 400px; max-width: 100vw;
        height: 100vh;
        background: #fff;
        z-index: 1001;
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.35s cubic-bezier(.4,0,.2,1);
        box-shadow: -8px 0 40px rgba(192,56,90,0.12);
        font-family: 'Prompt', sans-serif;
      }
      #cart-drawer.open { transform: translateX(0); }

      /* DRAWER HEADER */
      .drawer-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 20px 24px;
        border-bottom: 1.5px solid #f0dce2;
        background: #fff8f9;
      }
      .drawer-header h3 {
        font-size: 1.05rem; font-weight: 600; color: #2c1a22;
        display: flex; align-items: center; gap: 10px;
      }
      .drawer-header h3 i { color: #c0385a; }
      .drawer-close {
        width: 34px; height: 34px;
        border-radius: 50%; border: 1.5px solid #f0dce2;
        background: #fff; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        color: #8a6070; font-size: 0.85rem;
        transition: all 0.2s;
      }
      .drawer-close:hover { background: #c0385a; color: #fff; border-color: #c0385a; }

      /* DRAWER BODY */
      .drawer-body {
        flex: 1; overflow-y: auto;
        padding: 16px;
        display: flex; flex-direction: column; gap: 12px;
      }
      .drawer-body::-webkit-scrollbar { width: 4px; }
      .drawer-body::-webkit-scrollbar-track { background: #fff8f9; }
      .drawer-body::-webkit-scrollbar-thumb { background: #f0dce2; border-radius: 4px; }

      /* EMPTY */
      .drawer-empty {
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        height: 100%; gap: 12px; text-align: center;
        padding: 40px 20px;
      }
      .empty-icon {
        width: 80px; height: 80px;
        background: #fce8ef; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.8rem; color: #c0385a; margin-bottom: 8px;
      }
      .drawer-empty p { font-size: 1rem; font-weight: 600; color: #2c1a22; }
      .drawer-empty span { font-size: 0.82rem; color: #8a6070; }

      /* DRAWER ITEM */
      .drawer-item {
        display: flex; align-items: center; gap: 12px;
        background: #fff8f9; border: 1.5px solid #f0dce2;
        border-radius: 12px; padding: 12px;
        transition: box-shadow 0.2s;
        animation: slideIn 0.25s ease;
      }
      @keyframes slideIn {
        from { opacity:0; transform: translateX(12px); }
        to   { opacity:1; transform: translateX(0); }
      }
      .drawer-item:hover { box-shadow: 0 4px 16px rgba(192,56,90,0.1); }
      .di-img {
        width: 64px; height: 64px; border-radius: 8px;
        overflow: hidden; flex-shrink: 0; background: #fce8ef;
      }
      .di-img img { width: 100%; height: 100%; object-fit: cover; }
      .di-info { flex: 1; min-width: 0; }
      .di-brand {
        font-size: 0.7rem; font-weight: 600; color: #c0385a;
        background: #fce8ef; padding: 1px 8px; border-radius: 10px;
        display: inline-block; margin-bottom: 4px;
      }
      .di-name {
        font-size: 0.82rem; font-weight: 500; color: #2c1a22;
        display: -webkit-box; -webkit-line-clamp: 2;
        -webkit-box-orient: vertical; overflow: hidden;
        margin-bottom: 4px; line-height: 1.4;
      }
      .di-price { font-size: 0.88rem; font-weight: 700; color: #c0385a; }
      .di-actions {
        display: flex; flex-direction: column;
        align-items: center; gap: 8px; flex-shrink: 0;
      }
      .di-qty {
        display: flex; align-items: center; gap: 0;
        border: 1.5px solid #f0dce2; border-radius: 8px; overflow: hidden;
      }
      .di-qty button {
        width: 28px; height: 28px; border: none;
        background: #fff; cursor: pointer; color: #8a6070;
        font-size: 0.7rem; transition: all 0.15s;
        display: flex; align-items: center; justify-content: center;
      }
      .di-qty button:hover { background: #c0385a; color: #fff; }
      .di-qty span {
        width: 28px; text-align: center;
        font-size: 0.85rem; font-weight: 600; color: #2c1a22;
        border-left: 1.5px solid #f0dce2; border-right: 1.5px solid #f0dce2;
        line-height: 28px;
      }
      .di-remove {
        width: 28px; height: 28px; border-radius: 6px;
        border: 1.5px solid #f0dce2; background: #fff;
        color: #b89aab; cursor: pointer; font-size: 0.75rem;
        transition: all 0.2s;
        display: flex; align-items: center; justify-content: center;
      }
      .di-remove:hover { background: #ffe0e0; border-color: #ff6b6b; color: #e03030; }

      /* DRAWER FOOTER */
      .drawer-footer {
        padding: 16px 20px 24px;
        border-top: 1.5px solid #f0dce2;
        background: #fff;
        display: flex; flex-direction: column; gap: 10px;
      }
      .drawer-summary { display: flex; flex-direction: column; gap: 8px; }
      .summary-row {
        display: flex; justify-content: space-between; align-items: center;
        font-size: 0.88rem; color: #2c1a22;
      }
      .summary-row.muted { color: #8a6070; font-size: 0.82rem; }
      .summary-total { font-size: 1.1rem; font-weight: 700; color: #c0385a; }
      .free-ship { color: #2e9e6a; font-weight: 700; font-size: 0.85rem; }
      .free-ship-hint {
        font-size: 0.78rem; color: #c0385a; text-align: center;
        background: #fce8ef; border-radius: 8px; padding: 6px 12px;
      }
      .drawer-checkout {
        width: 100%; padding: 14px;
        background: #c0385a; color: #fff;
        font-family: 'Prompt', sans-serif; font-size: 0.95rem; font-weight: 600;
        border: none; border-radius: 10px; cursor: pointer;
        transition: all 0.2s;
        display: flex; align-items: center; justify-content: center; gap: 8px;
      }
      .drawer-checkout:hover {
        background: #e8547a;
        box-shadow: 0 6px 20px rgba(192,56,90,0.35);
        transform: translateY(-1px);
      }
      .drawer-clear {
        width: 100%; padding: 10px;
        background: transparent; color: #b89aab;
        font-family: 'Prompt', sans-serif; font-size: 0.82rem;
        border: none; cursor: pointer; transition: color 0.2s;
        text-decoration: underline;
      }
      .drawer-clear:hover { color: #c0385a; }

      /* ADD TO CART BUTTON (ใช้กับ product card) */
      .add-to-cart-btn {
        display: flex; align-items: center; justify-content: center; gap: 7px;
        width: 100%; padding: 9px 0;
        background: #c0385a; color: #fff;
        border: none; border-radius: 8px;
        font-family: 'Prompt', sans-serif; font-size: 0.85rem; font-weight: 600;
        cursor: pointer; margin-top: 10px;
        transition: all 0.2s;
        opacity: 0;
        transform: translateY(4px);
      }
      .product-card:hover .add-to-cart-btn,
      .add-to-cart-btn:focus {
        opacity: 1;
        transform: translateY(0);
      }
      .add-to-cart-btn:hover {
        background: #e8547a;
        box-shadow: 0 4px 14px rgba(192,56,90,0.35);
      }
      .add-to-cart-btn.added {
        background: #2e9e6a;
      }

      @media (max-width: 480px) {
        #cart-drawer { width: 100vw; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- INIT ---------- */
  function init() {
    injectStyles();
    buildDrawer();
    updateBadge();
    attachProductButtons();
  }

  /* ---------- ATTACH BUTTONS TO PRODUCT CARDS ---------- */
  function attachProductButtons() {
    document.querySelectorAll('.product-card').forEach(card => {
      // ดึง data จาก card
      const name   = card.querySelector('.card-body h4')?.textContent?.trim() || 'สินค้า';
      const brand  = card.querySelector('.brand-tag')?.textContent?.trim() || '';
      const img    = card.querySelector('.card-image img')?.src || '';
      const scoreEl = card.querySelector('.rating .score');
      const reviewEl = card.querySelector('.rating .review-count');

      // สร้าง id จากชื่อ
      const id = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '').slice(0, 40);

      // ราคาสุ่มจาก dataset หรือกำหนดเอง (สามารถแก้ได้ภายหลัง)
      const price = parseInt(card.dataset.price) || Math.floor(Math.random() * 800 + 150);
      card.dataset.price = price;

      // เพิ่มราคาแสดงผล
      if (!card.querySelector('.di-price') && !card.querySelector('.card-price')) {
        const priceEl = document.createElement('div');
        priceEl.className = 'card-price';
        priceEl.textContent = `฿${price.toLocaleString()}`;
        priceEl.style.cssText = 'font-weight:700;color:#c0385a;font-size:0.92rem;margin-top:4px;';
        card.querySelector('.card-body')?.appendChild(priceEl);
      }

      // เพิ่มปุ่ม Add to Cart
      if (!card.querySelector('.add-to-cart-btn')) {
        const btn = document.createElement('button');
        btn.className = 'add-to-cart-btn';
        btn.innerHTML = '<i class="fas fa-cart-plus"></i> เพิ่มลงตะกร้า';
        btn.onclick = (e) => {
          e.stopPropagation();
          Cart.addItem({ id, name, brand, price, image: img });
          btn.innerHTML = '<i class="fas fa-check"></i> เพิ่มแล้ว!';
          btn.classList.add('added');
          setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-cart-plus"></i> เพิ่มลงตะกร้า';
            btn.classList.remove('added');
          }, 1500);
        };
        card.querySelector('.card-body')?.appendChild(btn);
      }
    });
  }

  /* ---------- PUBLIC API ---------- */
  return { init, addItem, removeItem, changeQty, clearCart, openDrawer, closeDrawer, checkout, getCart, getTotal };
})();

/* Auto-init เมื่อ DOM พร้อม */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', Cart.init);
} else {
  Cart.init();
}