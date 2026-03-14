/* ============================================================
   checkout.js  —  One-Page Checkout Logic + Firebase
   
   ใส่ใน checkout.html ก่อน <script src="assets/js/checkout.js">:
   <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js"></script>
   ============================================================ */

/* ---- Firebase Config ---- */
const firebaseConfig = {
  apiKey: "AIzaSyC4p1YXyC8FN3axCi_lKgqBQVxfDXZxE9M",
  authDomain: "cosmeticweb-ec26c.firebaseapp.com",
  projectId: "cosmeticweb-ec26c",
  storageBucket: "cosmeticweb-ec26c.firebasestorage.app",
  messagingSenderId: "1027907434020",
  appId: "1:1027907434020:web:fb5b759ec99f89b3f20ab1"
};
if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/* ============================================================
   STATE
   ============================================================ */
let shipCost  = 50;
let discount  = 0;
let payMethod = 'card';
let qrTimer   = null;

/* ============================================================
   CART
   ============================================================ */
function getCart() {
  try { return JSON.parse(localStorage.getItem('cosmetics_cart')) || []; }
  catch { return []; }
}
function subtotal() {
  return getCart().reduce((s, i) => s + i.price * i.qty, 0);
}
function grandTotal() {
  return Math.max(0, subtotal() + shipCost - discount);
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  renderSummary();
  refreshTotals();
  checkFreeShip();

  document.querySelectorAll('input[name="ship"]').forEach(r =>
    r.addEventListener('change', () => {
      document.querySelectorAll('.ship-opt').forEach(o => o.classList.remove('active'));
      r.closest('.ship-opt').classList.add('active');
      shipCost = parseInt(r.value);
      if (r.value === '50' && subtotal() >= 500) shipCost = 0;
      refreshTotals();
    })
  );
});

/* ============================================================
   RENDER SUMMARY
   ============================================================ */
function renderSummary() {
  const cart = getCart();
  const el   = document.getElementById('sum-items');
  const cnt  = document.getElementById('sum-count');
  if (cnt) cnt.textContent = cart.reduce((s, i) => s + i.qty, 0) + ' รายการ';
  if (!el) return;
  if (!cart.length) {
    el.innerHTML = '<div class="sum-empty"><i class="fas fa-shopping-bag"></i><p>ตะกร้าว่างเปล่า</p></div>';
    return;
  }
  el.innerHTML = cart.map(item => `
    <div class="si-row">
      <div class="si-thumb">
        <img src="${item.image}" alt="${item.name}"
          onerror="this.src='https://via.placeholder.com/54/fce8ef/c0385a?text=IMG'"/>
        <span class="si-qty">${item.qty}</span>
      </div>
      <div class="si-info">
        <div class="si-name">${item.name}</div>
        <div class="si-brand">${item.brand}</div>
      </div>
      <div class="si-price">฿${(item.price * item.qty).toLocaleString()}</div>
    </div>
  `).join('');
}

/* ============================================================
   TOTALS
   ============================================================ */
function refreshTotals() {
  const sub   = subtotal();
  const total = grandTotal();

  set('st-sub',   `฿${sub.toLocaleString()}`);
  set('st-ship',  shipCost === 0 ? '<span style="color:#2e9e6a;font-weight:700">ฟรี!</span>' : `฿${shipCost}`);
  set('st-total', `฿${total.toLocaleString()}`);
  set('btn-amt',  `฿${total.toLocaleString()}`);
  set('qr-amt',   `฿${total.toLocaleString()}`);

  const dr = document.getElementById('st-disc-row');
  if (dr) dr.style.display = discount > 0 ? 'flex' : 'none';
  if (discount > 0) set('st-disc', `-฿${discount.toLocaleString()}`);
}

function set(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function checkFreeShip() {
  if (subtotal() >= 500) {
    shipCost = 0;
    const el = document.getElementById('price-std');
    if (el) el.innerHTML = '<span style="color:#2e9e6a;font-weight:700">ฟรี!</span>';
    refreshTotals();
  }
}

/* ============================================================
   PAYMENT TABS
   ============================================================ */
function switchPay(method, btn) {
  payMethod = method;
  document.querySelectorAll('.pay-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.pay-pane').forEach(p => p.classList.remove('active'));
  document.getElementById(`pane-${method}`).classList.add('active');
  if (method === 'qr') startQr();
  else clearInterval(qrTimer);
}

/* ============================================================
   QR TIMER
   ============================================================ */
function startQr() {
  clearInterval(qrTimer);
  let secs = 600;
  const el = document.getElementById('qr-cd');
  qrTimer = setInterval(() => {
    secs--;
    if (secs <= 0) { clearInterval(qrTimer); if (el) el.textContent = 'หมดอายุ'; return; }
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    if (el) el.textContent = `${m}:${s}`;
  }, 1000);
}

/* ============================================================
   CARD LIVE PREVIEW
   ============================================================ */
function fmtCard(inp) {
  let v = inp.value.replace(/\D/g, '').slice(0, 16);
  inp.value = v.replace(/(.{4})/g, '$1 ').trim();
  const ico = document.getElementById('c-ico');
  if (ico) {
    if (v.startsWith('4'))      ico.className = 'fab fa-cc-visa inp-ico-i';
    else if (v.startsWith('5')) ico.className = 'fab fa-cc-mastercard inp-ico-i';
    else if (v.startsWith('3')) ico.className = 'fab fa-cc-amex inp-ico-i';
    else                        ico.className = 'fas fa-credit-card inp-ico-i';
  }
}

function fmtExpiry(inp) {
  let v = inp.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 2) v = v.slice(0, 2) + '/' + v.slice(2);
  inp.value = v;
}

function liveCard() {
  const num  = document.getElementById('c-num')?.value  || '';
  const name = document.getElementById('c-name')?.value?.toUpperCase() || '';
  const exp  = document.getElementById('c-exp')?.value  || '';
  set('cv-num',  num  || '•••• •••• •••• ••••');
  set('cv-name', name || 'YOUR NAME');
  set('cv-exp',  exp  || 'MM/YY');
  const raw   = num.replace(/\s/g, '');
  const brand = document.getElementById('cv-brand');
  if (brand) {
    if (raw.startsWith('4'))      brand.innerHTML = '<i class="fab fa-cc-visa"></i>';
    else if (raw.startsWith('5')) brand.innerHTML = '<i class="fab fa-cc-mastercard"></i>';
    else if (raw.startsWith('3')) brand.innerHTML = '<i class="fab fa-cc-amex"></i>';
    else                          brand.innerHTML = '<i class="fas fa-credit-card"></i>';
  }
}

/* ============================================================
   BANK
   ============================================================ */
function pickBank(el) {
  document.querySelectorAll('.bank-item').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

function onSlip(inp) {
  const file = inp.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img   = document.getElementById('slip-img');
    const inner = document.getElementById('slip-inner');
    const drop  = document.getElementById('slip-drop');
    img.src = e.target.result;
    img.style.display = 'block';
    if (inner) inner.style.display = 'none';
    if (drop)  drop.classList.add('done');
  };
  reader.readAsDataURL(file);
}

/* ============================================================
   SHIPPING
   ============================================================ */
function onShip(radio) {
  document.querySelectorAll('.ship-opt').forEach(o => o.classList.remove('active'));
  radio.closest('.ship-opt').classList.add('active');
  shipCost = parseInt(radio.value);
  if (radio.value === '50' && subtotal() >= 500) shipCost = 0;
  refreshTotals();
}

/* ============================================================
   COUPON
   ============================================================ */
const CODES = {
  'BEAUTY50': { type: 'pct',  val: 50,  label: 'ส่วนลด 50%' },
  'FREE100':  { type: 'fix',  val: 100, label: 'ลด ฿100'    },
  'SHIP':     { type: 'ship', val: 0,   label: 'ส่งฟรี!'    },
};

function applyCoupon() {
  const code = (document.getElementById('coup-inp')?.value || '').trim().toUpperCase();
  if (!code) { showMsg('กรุณากรอกโค้ดส่วนลด', 'ng'); return; }
  const c = CODES[code];
  if (!c)   { showMsg('โค้ดไม่ถูกต้องหรือหมดอายุแล้ว', 'ng'); discount = 0; refreshTotals(); return; }
  const sub = subtotal();
  if (c.type === 'pct')       discount = Math.floor(sub * c.val / 100);
  else if (c.type === 'fix')  discount = c.val;
  else if (c.type === 'ship') { shipCost = 0; discount = 0; }
  showMsg(`✓ ใช้โค้ด "${code}" — ${c.label}`, 'ok');
  refreshTotals();
}

function showMsg(txt, cls) {
  const el = document.getElementById('coup-msg');
  if (!el) return;
  el.textContent = txt;
  el.className   = cls;
}

/* ============================================================
   VALIDATE
   ============================================================ */
function validate() {
  let ok = true;
  const fields = [
    { id: 'fname',    label: 'ชื่อ'          },
    { id: 'lname',    label: 'นามสกุล'       },
    { id: 'phone',    label: 'เบอร์โทรศัพท์' },
    { id: 'address',  label: 'ที่อยู่'        },
    { id: 'province', label: 'จังหวัด'       },
    { id: 'zip',      label: 'รหัสไปรษณีย์'  },
  ];
  fields.forEach(f => {
    const el    = document.getElementById(f.id);
    const errEl = document.getElementById(`err-${f.id}`);
    if (!el?.value.trim()) {
      el?.classList.add('err-inp');
      if (errEl) errEl.textContent = `กรุณากรอก${f.label}`;
      ok = false;
    } else {
      el?.classList.remove('err-inp');
      if (errEl) errEl.textContent = '';
    }
  });

  if (payMethod === 'card') {
    const cardFields = [
      { id: 'c-num',  err: 'err-cnum',  label: 'หมายเลขบัตร' },
      { id: 'c-name', err: 'err-cname', label: 'ชื่อบนบัตร'  },
      { id: 'c-exp',  err: 'err-cexp',  label: 'วันหมดอายุ'  },
      { id: 'c-cvv',  err: 'err-ccvv',  label: 'CVV'          },
    ];
    cardFields.forEach(f => {
      const el    = document.getElementById(f.id);
      const errEl = document.getElementById(f.err);
      if (!el?.value.trim()) {
        el?.classList.add('err-inp');
        if (errEl) errEl.textContent = `กรุณากรอก${f.label}`;
        ok = false;
      } else {
        el?.classList.remove('err-inp');
        if (errEl) errEl.textContent = '';
      }
    });
  }
  return ok;
}

/* ============================================================
   PLACE ORDER → บันทึกลง Firestore
   ============================================================ */
async function placeOrder() {
  if (!validate()) {
    document.querySelector('.err-inp')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const btn = document.getElementById('btn-pay');
  if (btn) {
    btn.disabled  = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังบันทึก...';
  }

  try {
    const user = firebase.auth().currentUser;

    /* ---- order object ตรงกับ Firestore schema ทุก field ---- */
    const orderData = {
      uid:       user ? user.uid : 'guest',
      status:    'pending',
      total:     grandTotal(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),

      item: getCart().map(i => ({
        id:    i.id,
        name:  i.name,
        price: i.price,
        qty:   i.qty,
      })),

      payment: {
        method: payMethod,                  // 'card' | 'qr' | 'bank'
      },

      shipping: {
        fname:   document.getElementById('fname').value.trim(),
        lname:   document.getElementById('lname').value.trim(),
        phone:   document.getElementById('phone').value.trim(),
        address: document.getElementById('address').value.trim(),
      },
    };

    /* ---- save to Firestore ---- */
    const ref = await db.collection('order').add(orderData);

    /* ---- clear cart ---- */
    localStorage.removeItem('cosmetics_cart');
    clearInterval(qrTimer);

    /* ---- show success modal ---- */
    set('oid', '#' + ref.id.slice(0, 8).toUpperCase());
    const modal = document.getElementById('modal-success');
    if (modal) modal.classList.add('show');

    /* ---- animate checkmark SVG ---- */
    const path = document.getElementById('chk-path');
    if (path) {
      setTimeout(() => {
        path.style.transition       = 'stroke-dashoffset 0.6s ease';
        path.style.strokeDashoffset = '0';
      }, 100);
    }

  } catch (err) {
    console.error('placeOrder error:', err);
    alert('เกิดข้อผิดพลาด: ' + err.message);
    if (btn) {
      btn.disabled  = false;
      btn.innerHTML = '<i class="fas fa-lock"></i> <span>ยืนยันและชำระเงิน</span> <span class="btn-amt" id="btn-amt">฿' + grandTotal().toLocaleString() + '</span>';
    }
  }
}