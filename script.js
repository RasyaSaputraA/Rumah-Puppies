const CART_STORAGE_KEY = "rp_cart_v1";

// Opsional: kalau nanti punya gambar QRIS asli sendiri, isi path-nya di sini (contoh: "img/qris-toko.jpg")
const CUSTOM_QRIS_IMAGE = "";

function formatRupiah(angka) {
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

function getWALink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getDiscountPercent(oldPrice, price) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

function copyText(text, label = "Teks") {
  const cleanText = String(text);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cleanText).then(
      () => showToast(`${label} berhasil disalin!`),
      () => fallbackCopy(cleanText, label)
    );
  } else {
    fallbackCopy(cleanText, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(`${label} berhasil disalin!`);
  } catch {
    showToast(`Gagal menyalin otomatis. Salin manual: ${text}`);
  }
  document.body.removeChild(ta);
}

function handleImgError(imgEl, label) {
  imgEl.onerror = null;
  const text = label || "Rumah Puppies";
  imgEl.src =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect width="400" height="300" fill="#FEF9E1"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#3B2718" font-family="sans-serif" font-size="18" font-weight="bold">${text}</text>
      </svg>`
    );
}

// Fallback SVG QRIS jika sedang offline
const FALLBACK_QR_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <rect width="200" height="200" fill="#FFFFFF"/>
      <rect x="14" y="14" width="48" height="48" fill="none" stroke="#111" stroke-width="8"/>
      <rect x="28" y="28" width="20" height="20" fill="#111"/>
      <rect x="138" y="14" width="48" height="48" fill="none" stroke="#111" stroke-width="8"/>
      <rect x="152" y="28" width="20" height="20" fill="#111"/>
      <rect x="14" y="138" width="48" height="48" fill="none" stroke="#111" stroke-width="8"/>
      <rect x="28" y="152" width="20" height="20" fill="#111"/>
      <path d="M80 18h12v12H80zm24 0h12v24h-12zm-24 24h12v12H80zm12 12h12v12H92zm24 0h12v12h-12zM18 80h24v12H18zm36 0h12v12H54zm24 0h36v12H78zm48 0h24v12h-24zm36 0h20v12h-20zM18 104h12v12H18zm24 0h24v12H42zm36 0h12v24H78zm24 0h24v12h-24zm36 0h12v24h-12zm24 0h20v12h-20zM80 140h24v12H80zm36 0h12v24h-12zm24 0h12v12h-12zm24 0h18v12h-18zM80 164h12v20H80zm24 12h24v10h-24zm36-12h24v20h-24z" fill="#111"/>
    </svg>`
  );

// Inject CSS khusus Modal Pembayaran QRIS & Transfer
function injectPaymentStyles() {
  if (document.getElementById("rp-payment-styles")) return;
  const style = document.createElement("style");
  style.id = "rp-payment-styles";
  style.textContent = `
    .pay-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1.5px dashed #D4C2A5;
      margin-bottom: 16px;
      padding-right: 34px;
    }
    .pay-code-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #FEF9E1;
      border: 1px solid #D4C2A5;
      color: #3B2718;
      font-weight: 800;
      font-size: 0.82rem;
      padding: 4px 10px;
      border-radius: 8px;
      margin-top: 4px;
    }
    .pay-status-pill {
      background: #FEF3C7;
      color: #92400E;
      font-size: 0.74rem;
      font-weight: 700;
      padding: 5px 11px;
      border-radius: 50px;
      white-space: nowrap;
      border: 1px solid #FDE68A;
    }
    .pay-status-pill.ready {
      background: #DCFCE7;
      color: #166534;
      border-color: #BBF7D0;
    }
    .pay-amount-card {
      background: linear-gradient(135deg, #3B2718, #5A3E2B);
      color: #FFFFFF;
      border-radius: 14px;
      padding: 16px 18px;
      margin-bottom: 16px;
    }
    .pay-amount-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .pay-amount-value {
      font-family: 'Fredoka', sans-serif;
      font-size: 1.65rem;
      color: #F4C430;
      line-height: 1.2;
    }
    .btn-copy-mini {
      background: rgba(255,255,255,0.16);
      color: #FFFFFF;
      border: 1px solid rgba(255,255,255,0.35);
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn-copy-mini:hover {
      background: #F4C430;
      color: #3B2718;
      border-color: #F4C430;
    }
    .pay-breakdown {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid rgba(255,255,255,0.16);
      font-size: 0.8rem;
      color: #E7DAC8;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px;
    }
    .qris-card {
      background: #FFFFFF;
      border: 2px solid #3B2718;
      border-radius: 16px;
      overflow: hidden;
      margin-bottom: 16px;
      text-align: center;
      box-shadow: 0 8px 20px rgba(59, 39, 24, 0.08);
    }
    .qris-card-head {
      background: #FEF9E1;
      padding: 10px 16px;
      border-bottom: 1.5px solid #D4C2A5;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .qris-logo-text {
      font-family: 'Fredoka', sans-serif;
      font-weight: 800;
      font-size: 1.2rem;
      letter-spacing: 1px;
      color: #3B2718;
    }
    .qris-logo-text span {
      color: #E63946;
    }
    .qris-body {
      padding: 16px;
    }
    .qris-merchant {
      font-weight: 800;
      color: #251911;
      font-size: 0.98rem;
      letter-spacing: 0.4px;
    }
    .qris-nmid {
      font-size: 0.76rem;
      color: #6C5D53;
      margin-bottom: 12px;
    }
    .qris-img-frame {
      width: 210px;
      height: 210px;
      margin: 0 auto 12px;
      padding: 10px;
      background: #FFFFFF;
      border: 1.5px solid #E8DEC8;
      border-radius: 12px;
      display: grid;
      place-items: center;
    }
    .qris-img-frame img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .qris-apps {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
      margin-top: 8px;
    }
    .qris-app-chip {
      font-size: 0.72rem;
      font-weight: 700;
      background: #F7F2E8;
      color: #5A3E2B;
      padding: 3px 9px;
      border-radius: 50px;
      border: 1px solid #E5D7C1;
    }
    .bank-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .bank-card {
      background: #FFFDF4;
      border: 1.5px solid #D4C2A5;
      border-radius: 12px;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }
    .bank-card strong {
      display: block;
      color: #3B2718;
      font-size: 1rem;
      letter-spacing: 0.5px;
    }
    .bank-card small {
      color: #6C5D53;
      font-size: 0.8rem;
    }
    .btn-copy-dark {
      background: #FEF9E1;
      color: #3B2718;
      border: 1.5px solid #3B2718;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
      white-space: nowrap;
    }
    .btn-copy-dark:hover {
      background: #3B2718;
      color: #F4C430;
    }
    .pay-upload-box {
      background: #FFFDF7;
      border: 2px dashed #C7B293;
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 16px;
    }
    .pay-upload-label {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      font-weight: 700;
      font-size: 0.88rem;
      color: #3B2718;
    }
    .pay-proof-preview {
      display: none;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #EFE5D4;
      align-items: center;
      gap: 12px;
    }
    .pay-proof-preview img {
      width: 58px;
      height: 58px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid #D4C2A5;
    }
    .cart-dp-hint {
      font-size: 0.78rem;
      color: #92400E;
      background: #FEF3C7;
      border: 1px solid #FDE68A;
      padding: 8px 11px;
      border-radius: 8px;
      margin-top: -6px;
      margin-bottom: 12px;
      display: none;
    }
  `;
  document.head.appendChild(style);
}

// ===== TOAST =====
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("app-toast");
  if (!toast) return;
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${msg}</span>`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// ===== CART LOGIC =====
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalQty;
}

function addToCart(dogId) {
  const dog = DOGS_DATA.find((d) => d.id === dogId);
  if (!dog) return;

  const cart = getCart();
  const existing = cart.find((item) => item.id === dogId);

  if (existing) {
    if (existing.qty >= dog.stock) {
      showToast(`Stok maksimal ${dog.name} (${dog.stock} ekor) sudah di keranjang`);
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: dogId, qty: 1 });
  }

  saveCart(cart);
  renderCart();
  showToast(`${dog.name} ditambahkan ke keranjang!`);
}

function updateCartQty(dogId, delta) {
  const dog = DOGS_DATA.find((d) => d.id === dogId);
  let cart = getCart();
  const item = cart.find((i) => i.id === dogId);
  if (!item || !dog) return;

  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    cart = cart.filter((i) => i.id !== dogId);
  } else if (nextQty > dog.stock) {
    showToast(`Maksimal stok tersedia ${dog.stock} ekor`);
    return;
  } else {
    item.qty = nextQty;
  }

  saveCart(cart);
  renderCart();
}

function removeFromCart(dogId) {
  const cart = getCart().filter((i) => i.id !== dogId);
  saveCart(cart);
  renderCart();
}

function openCart() {
  renderCart();
  document.getElementById("cart-drawer")?.classList.add("open");
  document.getElementById("cart-overlay")?.classList.add("open");
}

function closeCart() {
  document.getElementById("cart-drawer")?.classList.remove("open");
  document.getElementById("cart-overlay")?.classList.remove("open");
}

function handleDeliveryChange() {
  const method = document.getElementById("co-delivery")?.value;
  const locLabel = document.getElementById("co-location-label");
  const locInput = document.getElementById("co-location");
  const schedLabel = document.getElementById("co-schedule-label");

  if (!locLabel || !locInput || !schedLabel) return;

  if (method === "COD (Ketemuan Langsung)") {
    locLabel.textContent = "Lokasi COD yang Diinginkan";
    locInput.placeholder = "Contoh: Alun-alun / Mall / Area patokan terdekat";
    schedLabel.textContent = "Rencana Tanggal & Jam COD";
  } else if (method === "Ambil Langsung di Lokasi Toko") {
    locLabel.textContent = "Kota / Domisili Pembeli";
    locInput.placeholder = "Contoh: Solo Baru, Sukoharjo";
    schedLabel.textContent = "Rencana Tanggal & Jam Kunjungan";
  } else {
    locLabel.textContent = "Alamat Lengkap Pengiriman (Pet Cargo)";
    locInput.placeholder = "Jl., RT/RW, Kecamatan, Kota, Kode Pos";
    schedLabel.textContent = "Rencana Tanggal Pengiriman";
  }
}

function handlePaymentMethodChange(totalPrice) {
  const payment = document.getElementById("co-payment")?.value || "";
  const submitBtn = document.getElementById("co-submit-btn");
  const hintBox = document.getElementById("co-payment-hint");
  if (!submitBtn || !hintBox) return;

  if (payment === "qris-full") {
    submitBtn.className = "btn btn-primary";
    submitBtn.innerHTML = `<i class="fa-solid fa-qrcode"></i> Lanjut ke Pembayaran QRIS`;
    hintBox.style.display = "block";
    hintBox.innerHTML = `<i class="fa-solid fa-circle-info"></i> Kode <strong>QRIS</strong> dan nominal <strong>${formatRupiah(totalPrice)}</strong> akan ditampilkan di layar berikutnya.`;
  } else if (payment === "qris-dp") {
    const dpAmount = Math.round(totalPrice * 0.3);
    const remainAmount = totalPrice - dpAmount;
    submitBtn.className = "btn btn-primary";
    submitBtn.innerHTML = `<i class="fa-solid fa-qrcode"></i> Lanjut Bayar DP 30% via QRIS`;
    hintBox.style.display = "block";
    hintBox.innerHTML = `<i class="fa-solid fa-circle-info"></i> Bayar DP 30% sekarang: <strong>${formatRupiah(dpAmount)}</strong> (Sisa ${formatRupiah(remainAmount)} saat serah terima).`;
  } else if (payment === "transfer-dp") {
    const dpAmount = Math.round(totalPrice * 0.3);
    submitBtn.className = "btn btn-primary";
    submitBtn.innerHTML = `<i class="fa-solid fa-building-columns"></i> Lihat Nomor Rekening Transfer`;
    hintBox.style.display = "block";
    hintBox.innerHTML = `<i class="fa-solid fa-circle-info"></i> Nomor rekening BCA/Mandiri akan tampil. Minimal DP 30%: <strong>${formatRupiah(dpAmount)}</strong> atau bisa bayar lunas.`;
  } else {
    submitBtn.className = "btn btn-wa";
    submitBtn.innerHTML = `<i class="fa-brands fa-whatsapp"></i> Kirim Pesanan COD ke WhatsApp`;
    hintBox.style.display = "none";
  }
}

function renderCart() {
  const body = document.getElementById("cart-body");
  if (!body) return;

  const cart = getCart();
  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <i class="fa-solid fa-basket-shopping"></i>
        <h4>Keranjang masih kosong</h4>
        <p style="font-size:0.88rem;margin:8px 0 18px;">Pilih anak anjing favoritmu dulu, bisa tambah lebih dari satu ras sekaligus.</p>
        <a href="buy-now.html" class="btn btn-primary" onclick="closeCart()">Lihat Katalog Anjing</a>
      </div>
    `;
    return;
  }

  let totalPrice = 0;
  const itemsHTML = cart
    .map((item) => {
      const dog = DOGS_DATA.find((d) => d.id === item.id);
      if (!dog) return "";
      const subtotal = dog.price * item.qty;
      totalPrice += subtotal;

      return `
        <div class="cart-item">
          <img src="${dog.image}" alt="${dog.name}" onerror="handleImgError(this, '${dog.name}')">
          <div class="cart-item-info">
            <h4>${dog.name}</h4>
            <div class="cart-item-price">${formatRupiah(dog.price)} / ekor</div>
            <div class="qty-controls">
              <button type="button" class="qty-btn" onclick="updateCartQty(${dog.id}, -1)">-</button>
              <strong>${item.qty}</strong>
              <button type="button" class="qty-btn" onclick="updateCartQty(${dog.id}, 1)">+</button>
              <span style="font-size:0.78rem;color:#6C5D53;margin-left:6px;">(${formatRupiah(subtotal)})</span>
            </div>
          </div>
          <button type="button" class="cart-remove" title="Hapus" onclick="removeFromCart(${dog.id})">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;
    })
    .join("");

  body.innerHTML = `
    <div>${itemsHTML}</div>

    <div class="cart-summary-box">
      <span>Total Estimasi</span>
      <strong>${formatRupiah(totalPrice)}</strong>
    </div>

    <div class="checkout-box">
      <h4><i class="fa-solid fa-clipboard-list"></i> Formulir Pemesanan Adopsi</h4>
      <p class="checkout-sub">Isi data di bawah. Untuk pembayaran QRIS atau Transfer, kode bayar akan muncul di tahap berikutnya.</p>

      <form id="checkout-form">
        <div class="form-group">
          <label for="co-name">Nama Lengkap</label>
          <input type="text" id="co-name" placeholder="Nama lengkap pemesan" required>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="co-phone">No. HP / WhatsApp</label>
            <input type="tel" id="co-phone" placeholder="08xxxxxxxxxx" required>
          </div>
          <div class="form-group">
            <label for="co-gender">Preferensi Kelamin</label>
            <select id="co-gender">
              <option value="Bebas / Mana Saja">Bebas / Mana Saja</option>
              <option value="Jantan">Jantan</option>
              <option value="Betina">Betina</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="co-delivery">Metode Pengambilan / Pengiriman</label>
          <select id="co-delivery" onchange="handleDeliveryChange()">
            <option value="COD (Ketemuan Langsung)">COD (Ketemuan Langsung)</option>
            <option value="Ambil Langsung di Lokasi Toko">Ambil Langsung di Lokasi Toko</option>
            <option value="Kirim via Kurir / Pet Cargo">Kirim via Kurir / Pet Cargo</option>
          </select>
        </div>

        <div class="form-group">
          <label id="co-location-label" for="co-location">Lokasi COD yang Diinginkan</label>
          <input type="text" id="co-location" placeholder="Contoh: Alun-alun / Mall / Area patokan terdekat" required>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label id="co-schedule-label" for="co-schedule">Rencana Tanggal &amp; Jam COD</label>
            <input type="text" id="co-schedule" placeholder="Contoh: Besok jam 15.00" required>
          </div>
          <div class="form-group">
            <label for="co-payment">Metode Pembayaran</label>
            <select id="co-payment" onchange="handlePaymentMethodChange(${totalPrice})">
              <option value="qris-dp">QRIS — DP 30% (Booking Fee)</option>
              <option value="qris-full">QRIS — Bayar Lunas (100%)</option>
              <option value="transfer-dp">Transfer Bank (BCA / Mandiri)</option>
              <option value="cod">Bayar di Tempat (COD / Tunai)</option>
            </select>
          </div>
        </div>

        <div class="cart-dp-hint" id="co-payment-hint"></div>

        <div class="form-group">
          <label for="co-note">Catatan Tambahan (Opsional)</label>
          <textarea id="co-note" rows="2" placeholder="Misal: warna bulu favorit, minta video anakan dulu, dll."></textarea>
        </div>

        <button type="submit" id="co-submit-btn" class="btn btn-primary" style="width:100%;">
          <i class="fa-solid fa-qrcode"></i> Lanjut Bayar DP 30% via QRIS
        </button>
      </form>
    </div>
  `;

  handlePaymentMethodChange(totalPrice);

  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    processCheckout(totalPrice);
  });
}

// ===== CHECKOUT & MODAL PEMBAYARAN QRIS / TRANSFER =====
let activePendingOrder = null;
let paymentProofFileName = "";

function processCheckout(totalPrice) {
  const cart = getCart();
  const orderCode = "RPP-" + Math.floor(10000 + Math.random() * 90000);
  const name = document.getElementById("co-name").value.trim();
  const phone = document.getElementById("co-phone").value.trim();
  const gender = document.getElementById("co-gender").value;
  const delivery = document.getElementById("co-delivery").value;
  const location = document.getElementById("co-location").value.trim();
  const schedule = document.getElementById("co-schedule").value.trim();
  const paymentCode = document.getElementById("co-payment").value;
  const note = document.getElementById("co-note").value.trim() || "-";

  const itemsList = cart.map((item) => {
    const dog = DOGS_DATA.find((d) => d.id === item.id);
    return {
      name: dog.name,
      qty: item.qty,
      subtotal: dog.price * item.qty
    };
  });

  const paymentLabels = {
    "qris-dp": "QRIS — DP 30% (Booking Fee)",
    "qris-full": "QRIS — Bayar Lunas (100%)",
    "transfer-dp": "Transfer Bank (BCA / Mandiri)",
    cod: "Bayar di Tempat (COD / Tunai)"
  };

  let payNow = totalPrice;
  let remainAmount = 0;
  let isDP = false;

  if (paymentCode === "qris-dp" || paymentCode === "transfer-dp") {
    payNow = Math.round(totalPrice * 0.3);
    remainAmount = totalPrice - payNow;
    isDP = true;
  }

  activePendingOrder = {
    orderCode,
    itemsList,
    totalPrice,
    payNow,
    remainAmount,
    isDP,
    name,
    phone,
    gender,
    delivery,
    location,
    schedule,
    paymentCode,
    paymentLabel: paymentLabels[paymentCode] || paymentCode,
    note
  };
  paymentProofFileName = "";

  // Jika COD, tidak perlu tampilkan QRIS — langsung kirim pesanan COD ke WhatsApp
  if (paymentCode === "cod") {
    sendOrderToWhatsApp(activePendingOrder, "Bayar di tempat saat serah terima (COD)");
    return;
  }

  // Jika QRIS atau Transfer Bank, tutup drawer keranjang lalu buka Popup Pembayaran
  closeCart();
  openPaymentModal(activePendingOrder);
}

function openPaymentModal(order) {
  currentDetailGallery = [];
  const isQRIS = order.paymentCode.startsWith("qris");
  const qrPayload = `RUMAH PUPPIES & PETS | KODE: ${order.orderCode} | NOMINAL: Rp ${order.payNow}`;
  const qrImgSrc = CUSTOM_QRIS_IMAGE
    ? CUSTOM_QRIS_IMAGE
    : `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(qrPayload)}`;

  const paymentMethodSection = isQRIS
    ? `
      <div class="qris-card">
        <div class="qris-card-head">
          <div class="qris-logo-text">QR<span>IS</span></div>
          <span style="font-size:0.75rem;font-weight:700;color:#5A3E2B;">QR Code Standar Indonesia</span>
        </div>
        <div class="qris-body">
          <div class="qris-merchant">RUMAH PUPPIES &amp; PETS</div>
          <div class="qris-nmid">NMID: ID1026000279840 &bull; A01</div>
          <div class="qris-img-frame">
            <img src="${qrImgSrc}" alt="QRIS Rumah Puppies & Pets" onerror="this.onerror=null;this.src='${FALLBACK_QR_SVG}';">
          </div>
          <p style="font-size:0.8rem;color:#6C5D53;">
            Scan kode QRIS di atas lalu masukkan nominal <strong>persis</strong> sebesar <strong>${formatRupiah(order.payNow)}</strong>.
          </p>
          <div class="qris-apps">
            <span class="qris-app-chip">ShopeePay</span>
            <span class="qris-app-chip">GoPay</span>
            <span class="qris-app-chip">DANA</span>
            <span class="qris-app-chip">OVO</span>
            <span class="qris-app-chip">M-Banking</span>
          </div>
        </div>
      </div>
    `
    : `
      <div class="bank-list">
        <div class="bank-card">
          <div>
            <small>Bank BCA</small>
            <strong>8210 4452 88</strong>
            <small>a.n. Rumah Puppies &amp; Pets</small>
          </div>
          <button type="button" class="btn-copy-dark" onclick="copyText('8210445288', 'No. Rekening BCA')">
            <i class="fa-regular fa-copy"></i> Salin
          </button>
        </div>
        <div class="bank-card">
          <div>
            <small>Bank Mandiri</small>
            <strong>138 00 2026889 1</strong>
            <small>a.n. Rumah Puppies &amp; Pets</small>
          </div>
          <button type="button" class="btn-copy-dark" onclick="copyText('1380020268891', 'No. Rekening Mandiri')">
            <i class="fa-regular fa-copy"></i> Salin
          </button>
        </div>
        <p style="font-size:0.8rem;color:#6C5D53;">
          Kamu bisa transfer minimal <strong>DP 30% (${formatRupiah(order.payNow)})</strong> untuk booking anakan, atau langsung <strong>Lunas (${formatRupiah(order.totalPrice)})</strong>.
        </p>
      </div>
    `;

  document.getElementById("modal-content").innerHTML = `
    <div class="pay-header">
      <div>
        <h2 style="font-size:1.35rem;">Pembayaran Pesanan</h2>
        <div class="pay-code-badge"><i class="fa-solid fa-receipt"></i> ${order.orderCode}</div>
      </div>
      <span class="pay-status-pill" id="pay-status-pill">Menunggu Pembayaran</span>
    </div>

    <div class="pay-amount-card">
      <div class="pay-amount-top">
        <div>
          <div style="font-size:0.78rem;color:#E7DAC8;">${order.isDP ? "Nominal DP 30% (Bayar Sekarang)" : "Total Pembayaran (Lunas 100%)"}</div>
          <div class="pay-amount-value">${formatRupiah(order.payNow)}</div>
        </div>
        <button type="button" class="btn-copy-mini" onclick="copyText('${order.payNow}', 'Nominal bayar')">
          <i class="fa-regular fa-copy"></i> Salin Nominal
        </button>
      </div>
      <div class="pay-breakdown">
        <span>Total Pesanan: <strong>${formatRupiah(order.totalPrice)}</strong></span>
        ${order.isDP ? `<span>Sisa saat serah terima: <strong>${formatRupiah(order.remainAmount)}</strong></span>` : `<span>Metode: <strong>${order.paymentLabel}</strong></span>`}
      </div>
    </div>

    ${paymentMethodSection}

    <div class="pay-upload-box">
      <label class="pay-upload-label" for="pay-proof-input">
        <i class="fa-solid fa-cloud-arrow-up" style="font-size:1.3rem;color:#5A3E2B;"></i>
        <div>
          <div>Unggah Bukti Pembayaran (JPG / PNG)</div>
          <small style="font-weight:500;color:#6C5D53;">Screenshot bukti berhasil QRIS atau transfer bank</small>
        </div>
        <input type="file" id="pay-proof-input" accept="image/*" style="display:none;">
      </label>

      <div class="pay-proof-preview" id="pay-proof-preview">
        <img id="pay-proof-img" src="" alt="Preview Bukti Bayar">
        <div style="flex:1;">
          <strong id="pay-proof-name" style="display:block;font-size:0.84rem;color:#3B2718;"></strong>
          <small style="color:#16A34A;font-weight:700;"><i class="fa-solid fa-check-circle"></i> Bukti siap dikonfirmasi ke Admin</small>
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:0.8fr 1.5fr;gap:10px;">
      <button type="button" class="btn btn-outline" style="border-radius:12px;padding:10px;" onclick="closeModal(); openCart();">
        &larr; Ubah Data
      </button>
      <button type="button" class="btn btn-wa" style="border-radius:12px;padding:10px;" onclick="confirmPaidOrderToWA()">
        <i class="fa-brands fa-whatsapp"></i> Konfirmasi Bayar ke WA
      </button>
    </div>
  `;

  const proofInput = document.getElementById("pay-proof-input");
  if (proofInput) {
    proofInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      paymentProofFileName = file.name;
      const reader = new FileReader();
      reader.onload = (ev) => {
        document.getElementById("pay-proof-img").src = ev.target.result;
        document.getElementById("pay-proof-name").textContent = file.name;
        document.getElementById("pay-proof-preview").style.display = "flex";
        const pill = document.getElementById("pay-status-pill");
        if (pill) {
          pill.textContent = "Bukti Terunggah";
          pill.classList.add("ready");
        }
        showToast("Bukti bayar berhasil diunggah!");
      };
      reader.readAsDataURL(file);
    });
  }

  openModal(false);
}

function confirmPaidOrderToWA() {
  if (!activePendingOrder) return;
  const proofStatus = paymentProofFileName
    ? `Sudah dibayar (Bukti: ${paymentProofFileName} — akan saya lampirkan di chat ini)`
    : `Sudah scan/transfer sebesar ${formatRupiah(activePendingOrder.payNow)} (Bukti foto menyusul di chat ini)`;

  sendOrderToWhatsApp(activePendingOrder, proofStatus);
  closeModal();
}

function sendOrderToWhatsApp(order, paymentStatusText) {
  const orderLines = order.itemsList
    .map((item, idx) => `${idx + 1}. ${item.name} (${item.qty} ekor) — ${formatRupiah(item.subtotal)}`)
    .join("\n");

  const dpInfo = order.isDP
    ? `• Nominal DP 30% Dibayar: ${formatRupiah(order.payNow)}\n• Sisa Pelunasan (70%): ${formatRupiah(order.remainAmount)}\n`
    : `• Nominal Dibayar: ${formatRupiah(order.payNow)}\n`;

  const message =
    `*FORMULIR PESANAN ADOPSI — RUMAH PUPPIES & PETS*\n` +
    `Kode Pesanan: *${order.orderCode}*\n` +
    `------------------------------------\n` +
    `*Daftar Pesanan:*\n${orderLines}\n` +
    `*Total Pesanan:* ${formatRupiah(order.totalPrice)}\n` +
    `------------------------------------\n` +
    `*Rincian Pembayaran:*\n` +
    `• Metode: ${order.paymentLabel}\n` +
    dpInfo +
    `• Status: ${paymentStatusText}\n` +
    `------------------------------------\n` +
    `*Data Pembeli & Pengambilan:*\n` +
    `• Nama: ${order.name}\n` +
    `• No. HP/WA: ${order.phone}\n` +
    `• Preferensi Kelamin: ${order.gender}\n` +
    `• Metode Ambil/Kirim: ${order.delivery}\n` +
    `• Lokasi/Alamat: ${order.location}\n` +
    `• Rencana Jadwal: ${order.schedule}\n` +
    `• Catatan: ${order.note}\n` +
    `------------------------------------\n` +
    `Mohon konfirmasi verifikasi pesanan *${order.orderCode}* ya, Admin!`;

  window.open(getWALink(message), "_blank");
}

// ===== LAYOUT =====
function renderLayout() {
  injectPaymentStyles();

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navItems = [
    { href: "index.html", label: "Home" },
    { href: "about.html", label: "About Us" },
    { href: "services.html", label: "Services" },
    { href: "blog.html", label: "Blog" },
    { href: "contact.html", label: "Contact Us" },
    { href: "buy-now.html", label: "Buy Now" }
  ];

  const navHTML = `
    <header class="navbar">
      <div class="container nav-wrap">
        <a href="index.html" class="brand-logo">
          <i class="fa-solid fa-paw"></i>
          <div>Rumah Puppies<br><small style="font-size:0.75rem;font-weight:600;color:#8A6B52;">&amp; Pets</small></div>
        </a>
        <ul class="nav-links" id="nav-links">
          ${navItems
            .map(
              (item) =>
                `<li><a href="${item.href}" class="${
                  currentPage === item.href ? "active" : ""
                }">${item.label}</a></li>`
            )
            .join("")}
        </ul>
        <div class="nav-actions">
          <button type="button" class="btn-cart-nav" id="cart-open-btn" onclick="openCart()">
            <i class="fa-solid fa-cart-shopping"></i>
            <span class="cart-label">Keranjang</span>
            <span class="cart-badge" id="cart-count">0</span>
          </button>
          <button class="nav-toggle" id="nav-toggle" aria-label="Menu">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>
    </header>
  `;

  const footerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <h3>Rumah Puppies &amp; Pets</h3>
            <p>Pusat adopsi dan perawatan anak anjing terpercaya. Setiap anakan dirawat penuh kasih sayang, rutin divaksin, dan siap menjadi sahabat terbaik di rumahmu.</p>
          </div>
          <div>
            <h3>Menu Utama</h3>
            <ul>
              <li><a href="index.html">Home</a></li>
              <li><a href="about.html">About Us</a></li>
              <li><a href="buy-now.html">Buy Now (Katalog)</a></li>
              <li><a href="services.html">Services</a></li>
              <li><a href="blog.html">Blog Perawatan</a></li>
              <li><a href="contact.html">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h3>Ras Populer</h3>
            <ul>
              <li><a href="buy-now.html">Golden Retriever</a></li>
              <li><a href="buy-now.html">Toy / American Poodle</a></li>
              <li><a href="buy-now.html">Pomeranian</a></li>
              <li><a href="buy-now.html">Welsh Corgi</a></li>
              <li><a href="buy-now.html">Shiba Inu &amp; Husky</a></li>
            </ul>
          </div>
          <div>
            <h3>Hubungi Kami</h3>
            <ul>
              <li><i class="fa-brands fa-whatsapp"></i> ${WA_DISPLAY}</li>
              <li><i class="fa-regular fa-clock"></i> Senin – Minggu: 09.00 – 20.00 WIB</li>
              <li><i class="fa-solid fa-location-dot"></i> Jl. Raya Pet Lovers No. 88, Indonesia</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2026 Rumah Puppies &amp; Pets. All Rights Reserved.</p>
          <p>Layanan Adopsi &amp; Perawatan Resmi: ${WA_DISPLAY}</p>
        </div>
      </div>
    </footer>

    <button type="button" class="float-wa" onclick="openQuickChatModal()" title="Tanya Admin via Formulir">
      <i class="fa-brands fa-whatsapp"></i>
      <span>Tanya Admin</span>
    </button>

    <div class="cart-overlay" id="cart-overlay" onclick="closeCart()"></div>
    <aside class="cart-drawer" id="cart-drawer">
      <div class="cart-header">
        <h3><i class="fa-solid fa-cart-shopping"></i> Keranjang Adopsi</h3>
        <button type="button" class="cart-close" onclick="closeCart()" aria-label="Tutup">&times;</button>
      </div>
      <div class="cart-body" id="cart-body"></div>
    </aside>

    <div class="modal-overlay" id="app-modal">
      <div class="modal-box" id="modal-box">
        <button type="button" class="modal-close" id="modal-close" aria-label="Tutup">&times;</button>
        <div id="modal-content"></div>
      </div>
    </div>

    <div class="toast" id="app-toast"></div>
  `;

  const navPlaceholder = document.getElementById("navbar-placeholder");
  const footerPlaceholder = document.getElementById("footer-placeholder");
  if (navPlaceholder) navPlaceholder.innerHTML = navHTML;
  if (footerPlaceholder) footerPlaceholder.innerHTML = footerHTML;

  updateCartBadge();

  const toggleBtn = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
  }

  const modal = document.getElementById("app-modal");
  const closeBtn = document.getElementById("modal-close");
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeCart();
      } else if (modal.classList.contains("open") && currentDetailGallery.length > 0) {
        if (e.key === "ArrowRight") moveDetailSlide(1);
        if (e.key === "ArrowLeft") moveDetailSlide(-1);
      }
    });
  }
}

function openModal(isWide = false) {
  const modalBox = document.getElementById("modal-box");
  if (modalBox) {
    modalBox.classList.toggle("modal-wide", isWide);
    modalBox.scrollTop = 0;
  }
  document.getElementById("app-modal")?.classList.add("open");
}

function closeModal() {
  currentDetailGallery = [];
  document.getElementById("app-modal")?.classList.remove("open");
}

// ===== FORMULIR TANYA ADMIN =====
function openQuickChatModal(defaultTopic = "Tanya Stok & Rekomendasi Ras Anjing") {
  currentDetailGallery = [];
  document.getElementById("modal-content").innerHTML = `
    <h2 style="margin-bottom:6px;"><i class="fa-brands fa-whatsapp" style="color:#25D366;"></i> Formulir Chat Admin</h2>
    <p style="font-size:0.88rem;color:#6C5D53;margin-bottom:18px;">Pilih tujuanmu dulu biar admin bisa langsung kasih jawaban yang pas tanpa bolak-balik tanya.</p>

    <form id="quick-chat-form">
      <div class="form-group">
        <label for="qc-name">Nama Kamu</label>
        <input type="text" id="qc-name" placeholder="Masukkan nama kamu" required>
      </div>
      <div class="form-group">
        <label for="qc-intent">Tujuan Menghubungi</label>
        <select id="qc-intent">
          <option value="Tanya Stok & Rekomendasi Ras Anjing">Tanya Stok &amp; Rekomendasi Ras Anjing</option>
          <option value="Tanya Jadwal COD / Kunjungan Lokasi">Tanya Jadwal COD / Kunjungan Lokasi</option>
          <option value="Tanya Ongkir Pet Cargo Luar Kota">Tanya Ongkir Pet Cargo Luar Kota</option>
          <option value="Booking Grooming / Pet Hotel / Vaksin">Booking Grooming / Pet Hotel / Vaksin</option>
          <option value="Konsultasi Perawatan Anjing">Konsultasi Perawatan Anjing</option>
        </select>
      </div>
      <div class="form-group">
        <label for="qc-city">Domisili / Kota</label>
        <input type="text" id="qc-city" placeholder="Contoh: Solo / Semarang / Jakarta" required>
      </div>
      <div class="form-group">
        <label for="qc-msg">Detail Pertanyaan / Ras yang Dicari</label>
        <textarea id="qc-msg" rows="3" placeholder="Tulis singkat ras yang dicari atau pertanyaanmu..." required></textarea>
      </div>
      <button type="submit" class="btn btn-wa" style="width:100%;">
        <i class="fa-brands fa-whatsapp"></i> Lanjut ke WhatsApp Admin
      </button>
    </form>
  `;

  const selectEl = document.getElementById("qc-intent");
  if (selectEl) selectEl.value = defaultTopic;

  document.getElementById("quick-chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("qc-name").value.trim();
    const intent = document.getElementById("qc-intent").value;
    const city = document.getElementById("qc-city").value.trim();
    const msg = document.getElementById("qc-msg").value.trim();

    const waText =
      `*CHAT PENGUNJUNG — RUMAH PUPPIES & PETS*\n` +
      `• Nama: ${name}\n` +
      `• Tujuan: ${intent}\n` +
      `• Domisili: ${city}\n` +
      `• Pertanyaan: ${msg}`;

    window.open(getWALink(waText), "_blank");
    closeModal();
  });

  openModal(false);
}

// ===== KARTU PRODUK ANJING =====
function getBadgeHTML(badge) {
  if (badge === "Best Seller") {
    return `<span class="dog-badge badge-best"><i class="fa-solid fa-fire"></i> Best Seller</span>`;
  }
  if (badge === "Populer") {
    return `<span class="dog-badge badge-pop"><i class="fa-solid fa-star"></i> Populer</span>`;
  }
  return `<span class="dog-badge badge-ready"><i class="fa-solid fa-check"></i> Ready Adopt</span>`;
}

function createDogCardHTML(dog) {
  const disc = getDiscountPercent(dog.oldPrice, dog.price);
  return `
    <article class="dog-card">
      ${getBadgeHTML(dog.badge)}
      <span class="photo-count-pill"><i class="fa-regular fa-images"></i> 4 Foto</span>
      <div class="dog-img-wrap" onclick="openDogDetail(${dog.id})" title="Klik untuk lihat galeri & detail lengkap">
        <img src="${dog.image}" alt="${dog.name}" loading="lazy" onerror="handleImgError(this, '${dog.name}')">
      </div>
      <hr class="dog-divider">
      <h3 class="dog-name" onclick="openDogDetail(${dog.id})">${dog.name}</h3>
      <p class="dog-meta"><i class="fa-regular fa-clock"></i> ${dog.age} &bull; ${dog.vaccine}</p>
      <div class="dog-price-row">
        <span class="dog-price">${formatRupiah(dog.price)}</span>
        <span class="dog-old-price">${formatRupiah(dog.oldPrice)}</span>
        ${disc > 0 ? `<span class="discount-chip">-${disc}%</span>` : ""}
      </div>
      <div class="dog-stats">
        <span><i class="fa-solid fa-star" style="color:#D97706;"></i> ${dog.rating || "4.9"} &bull; ${dog.sold} Terjual</span>
        <span>Sisa ${dog.stock} Ekor</span>
      </div>
      <div class="dog-actions">
        <button type="button" class="btn btn-outline" onclick="openDogDetail(${dog.id})">Detail</button>
        <button type="button" class="btn btn-primary" onclick="addToCart(${dog.id})">
          <i class="fa-solid fa-cart-plus"></i> Keranjang
        </button>
      </div>
    </article>
  `;
}

// ===== RICH DETAIL MODAL + MULTI-FOTO GALLERY + ZOOM =====
let currentDetailGallery = [];
let currentDetailIndex = 0;
let isDetailZoomed = false;

function buildDogGallery(dog) {
  if (Array.isArray(dog.gallery) && dog.gallery.length > 0) {
    return dog.gallery;
  }
  return [
    { src: dog.image, label: "Tampak Utama", style: "object-fit: cover; object-position: center;" },
    { src: dog.image, label: "Close-Up Wajah", style: "object-fit: cover; object-position: center 20%; transform: scale(1.48);" },
    { src: dog.image, label: "Detail Bulu", style: "object-fit: cover; object-position: 62% 55%; transform: scale(1.68);" },
    { src: dog.image, label: "Postur Utuh", style: "object-fit: contain; background: #FFFDF4;" }
  ];
}

function updateDetailSlide() {
  const slide = currentDetailGallery[currentDetailIndex];
  const mainImg = document.getElementById("detail-main-img");
  const mainWrap = document.getElementById("detail-main-wrap");
  const labelEl = document.getElementById("detail-slide-label");
  const countEl = document.getElementById("detail-slide-count");
  const zoomBtn = document.getElementById("detail-zoom-btn");

  if (!slide || !mainImg) return;
  isDetailZoomed = false;
  mainWrap?.classList.remove("zoomed");
  mainImg.src = slide.src;
  mainImg.setAttribute("style", slide.style || "object-fit: cover;");
  if (labelEl) labelEl.textContent = slide.label;
  if (countEl) countEl.textContent = `${currentDetailIndex + 1} / ${currentDetailGallery.length}`;
  if (zoomBtn) zoomBtn.innerHTML = `<i class="fa-solid fa-magnifying-glass-plus"></i> Zoom`;

  document.querySelectorAll(".gallery-thumb").forEach((btn, i) => {
    btn.classList.toggle("active", i === currentDetailIndex);
  });
}

function moveDetailSlide(step) {
  if (currentDetailGallery.length <= 1) return;
  currentDetailIndex = (currentDetailIndex + step + currentDetailGallery.length) % currentDetailGallery.length;
  updateDetailSlide();
}

function selectDetailSlide(index) {
  currentDetailIndex = index;
  updateDetailSlide();
}

function toggleDetailZoom(e) {
  if (e) e.stopPropagation();
  const mainWrap = document.getElementById("detail-main-wrap");
  const mainImg = document.getElementById("detail-main-img");
  const zoomBtn = document.getElementById("detail-zoom-btn");
  const slide = currentDetailGallery[currentDetailIndex];
  if (!mainWrap || !mainImg || !slide) return;

  isDetailZoomed = !isDetailZoomed;
  mainWrap.classList.toggle("zoomed", isDetailZoomed);

  if (isDetailZoomed) {
    mainImg.style.objectFit = "cover";
    mainImg.style.transformOrigin = "50% 50%";
    mainImg.style.transform = "scale(2.1)";
    if (zoomBtn) zoomBtn.innerHTML = `<i class="fa-solid fa-magnifying-glass-minus"></i> Normal`;
  } else {
    mainImg.setAttribute("style", slide.style || "object-fit: cover;");
    if (zoomBtn) zoomBtn.innerHTML = `<i class="fa-solid fa-magnifying-glass-plus"></i> Zoom`;
  }
}

function panDetailZoom(e) {
  if (!isDetailZoomed) return;
  const mainWrap = document.getElementById("detail-main-wrap");
  const mainImg = document.getElementById("detail-main-img");
  if (!mainWrap || !mainImg) return;
  const rect = mainWrap.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  mainImg.style.transformOrigin = `${x}% ${y}%`;
}

function switchDetailTab(tabName) {
  document.querySelectorAll(".detail-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
  });
  document.querySelectorAll(".detail-tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === "tab-" + tabName);
  });
}

function openDogDetail(dogId) {
  const dog = DOGS_DATA.find((d) => d.id === dogId);
  if (!dog) return;

  currentDetailGallery = buildDogGallery(dog);
  currentDetailIndex = 0;
  isDetailZoomed = false;

  const disc = getDiscountPercent(dog.oldPrice, dog.price);
  const traits = dog.traits || { friendly: 90, energy: 80, trainable: 85, grooming: 70 };
  const bonuses = dog.includes || STANDARD_BONUSES;

  const thumbsHTML = currentDetailGallery
    .map(
      (item, idx) => `
      <button type="button" class="gallery-thumb ${idx === 0 ? "active" : ""}" onclick="selectDetailSlide(${idx})" title="${item.label}">
        <div class="gallery-thumb-img-box">
          <img src="${item.src}" alt="${dog.name} - ${item.label}" style="${item.style || ""}" onerror="handleImgError(this, '${dog.name}')">
        </div>
        <span>${item.label}</span>
      </button>
    `
    )
    .join("");

  document.getElementById("modal-content").innerHTML = `
    <div class="detail-layout">
      <div>
        <div class="gallery-main" id="detail-main-wrap" onclick="toggleDetailZoom(event)" onmousemove="panDetailZoom(event)">
          <img id="detail-main-img" src="${currentDetailGallery[0].src}" alt="${dog.name}" style="${currentDetailGallery[0].style || ""}" onerror="handleImgError(this, '${dog.name}')">
          <button type="button" class="gallery-zoom-btn" id="detail-zoom-btn" onclick="toggleDetailZoom(event)">
            <i class="fa-solid fa-magnifying-glass-plus"></i> Zoom
          </button>
          <button type="button" class="gallery-nav prev" onclick="event.stopPropagation(); moveDetailSlide(-1)" aria-label="Foto sebelumnya">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <button type="button" class="gallery-nav next" onclick="event.stopPropagation(); moveDetailSlide(1)" aria-label="Foto berikutnya">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
          <div class="gallery-caption-bar">
            <span class="gallery-pill" id="detail-slide-label">${currentDetailGallery[0].label}</span>
            <span class="gallery-pill" id="detail-slide-count">1 / ${currentDetailGallery.length}</span>
          </div>
        </div>
        <div class="gallery-thumbs">${thumbsHTML}</div>
        <p style="font-size:0.76rem;color:#8A6B52;margin-top:8px;text-align:center;">
          <i class="fa-solid fa-hand-pointer"></i> Klik foto lalu geser kursor untuk melihat detail wajah &amp; bulu lebih dekat
        </p>
      </div>

      <div class="detail-info">
        ${getBadgeHTML(dog.badge)}
        <h2 style="font-size:1.75rem;">${dog.name}</h2>

        <div class="detail-rating-row">
          <span class="stars"><i class="fa-solid fa-star"></i> ${dog.rating || "4.9"}</span>
          <span>&bull; <strong>${dog.sold}</strong> Teradopsi</span>
          <span>&bull; Sisa <strong style="color:#16A34A;">${dog.stock} Ekor</strong></span>
        </div>

        <div class="dog-price-row">
          <span class="dog-price" style="font-size:1.45rem;">${formatRupiah(dog.price)}</span>
          <span class="dog-old-price" style="font-size:0.95rem;">${formatRupiah(dog.oldPrice)}</span>
          ${disc > 0 ? `<span class="discount-chip">Hemat ${disc}%</span>` : ""}
        </div>

        <div class="detail-tabs">
          <button type="button" class="detail-tab-btn active" data-tab="fisik" onclick="switchDetailTab('fisik')">Rupa &amp; Fisik</button>
          <button type="button" class="detail-tab-btn" data-tab="karakter" onclick="switchDetailTab('karakter')">Karakter</button>
          <button type="button" class="detail-tab-btn" data-tab="bonus" onclick="switchDetailTab('bonus')">Vaksin &amp; Bonus</button>
        </div>

        <div class="detail-tab-panel active" id="tab-fisik">
          <p style="font-size:0.88rem;color:#5A4A40;">${dog.desc}</p>
          <div class="spec-list">
            <div><span class="spec-label">Usia Saat Ini</span><strong>${dog.age}</strong></div>
            <div><span class="spec-label">Perkiraan Dewasa</span><strong>${dog.adultSize}</strong></div>
            <div><span class="spec-label">Warna Bulu</span><strong>${dog.coatColor}</strong></div>
            <div><span class="spec-label">Tingkat Kerontokan</span><strong>${dog.shedding}</strong></div>
          </div>
        </div>

        <div class="detail-tab-panel" id="tab-karakter">
          <p style="font-size:0.85rem;color:#5A4A40;margin-bottom:12px;"><strong>Sifat Utama:</strong> ${dog.temperament}</p>
          <div class="trait-item">
            <div class="trait-head"><span>Ramah Keluarga &amp; Anak</span><span>${traits.friendly}%</span></div>
            <div class="trait-bar"><div class="trait-fill" style="width:${traits.friendly}%"></div></div>
          </div>
          <div class="trait-item">
            <div class="trait-head"><span>Tingkat Energi &amp; Aktif</span><span>${traits.energy}%</span></div>
            <div class="trait-bar"><div class="trait-fill" style="width:${traits.energy}%"></div></div>
          </div>
          <div class="trait-item">
            <div class="trait-head"><span>Kemudahan Dilatih</span><span>${traits.trainable}%</span></div>
            <div class="trait-bar"><div class="trait-fill" style="width:${traits.trainable}%"></div></div>
          </div>
          <div class="trait-item">
            <div class="trait-head"><span>Kebutuhan Perawatan Bulu</span><span>${traits.grooming}%</span></div>
            <div class="trait-bar"><div class="trait-fill" style="width:${traits.grooming}%"></div></div>
          </div>
        </div>

        <div class="detail-tab-panel" id="tab-bonus">
          <p style="font-size:0.84rem;color:#5A4A40;margin-bottom:10px;"><strong>Status Kesehatan:</strong> ${dog.vaccine}</p>
          <ul class="bonus-list">
            ${bonuses.map((b) => `<li><i class="fa-solid fa-circle-check"></i><span>${b}</span></li>`).join("")}
          </ul>
        </div>

        <div class="detail-cta-row">
          <button type="button" class="btn btn-yellow" onclick="addToCart(${dog.id}); closeModal();">
            <i class="fa-solid fa-cart-plus"></i> + Keranjang
          </button>
          <button type="button" class="btn btn-primary" onclick="addToCart(${dog.id}); closeModal(); openCart();">
            <i class="fa-solid fa-clipboard-check"></i> Langsung Pesan
          </button>
        </div>
      </div>
    </div>
  `;

  openModal(true);
}

// ===== HOME PAGE =====
function initHomePage() {
  const popularGrid = document.getElementById("popular-dogs-grid");
  if (!popularGrid) return;
  const featured = DOGS_DATA.filter(
    (d) => d.badge === "Best Seller" || d.badge === "Populer"
  ).slice(0, 8);
  popularGrid.innerHTML = featured.map(createDogCardHTML).join("");
}

// ===== CATALOG PAGE =====
function initCatalogPage() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;

  let activeFilter = "all";
  let searchQuery = "";

  function renderCatalog() {
    const filtered = DOGS_DATA.filter((dog) => {
      const matchFilter =
        activeFilter === "all" ||
        dog.badge.toLowerCase() === activeFilter ||
        dog.category === activeFilter;
      const matchSearch =
        dog.name.toLowerCase().includes(searchQuery) ||
        dog.temperament.toLowerCase().includes(searchQuery) ||
        (dog.coatColor && dog.coatColor.toLowerCase().includes(searchQuery));
      return matchFilter && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:40px;color:#6C5D53;">Ras anjing yang kamu cari belum ditemukan. Coba kata kunci lain!</p>`;
      return;
    }

    grid.innerHTML = filtered.map(createDogCardHTML).join("");
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter");
      renderCatalog();
    });
  });

  const searchInput = document.getElementById("search-dog");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderCatalog();
    });
  }

  renderCatalog();
}

// ===== SERVICES PAGE =====
function initServicesPage() {
  const grid = document.getElementById("services-grid");
  if (!grid) return;

  grid.innerHTML = SERVICES_DATA.map(
    (srv, idx) => `
      <div class="info-card" style="display:flex;flex-direction:column;">
        <div class="icon-box"><i class="fa-solid ${srv.icon}"></i></div>
        <h3>${srv.title}</h3>
        <p>${srv.desc}</p>
        <span class="service-price">${srv.price}</span>
        <button type="button" class="btn btn-primary" style="margin-top:auto;" onclick="openServiceBooking(${idx})">
          <i class="fa-regular fa-calendar-check"></i> Booking Layanan
        </button>
      </div>
    `
  ).join("");
}

function openServiceBooking(index) {
  currentDetailGallery = [];
  const srv = SERVICES_DATA[index];
  if (!srv) return;

  document.getElementById("modal-content").innerHTML = `
    <h2 style="margin-bottom:6px;">Formulir Booking Layanan</h2>
    <p style="font-size:0.88rem;color:#6C5D53;margin-bottom:16px;">Layanan dipilih: <strong>${srv.title}</strong> (${srv.price})</p>

    <form id="service-booking-form">
      <div class="form-row-2">
        <div class="form-group">
          <label for="sb-name">Nama Pemilik</label>
          <input type="text" id="sb-name" placeholder="Nama lengkap" required>
        </div>
        <div class="form-group">
          <label for="sb-phone">No. HP / WhatsApp</label>
          <input type="tel" id="sb-phone" placeholder="08xxxxxxxxxx" required>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label for="sb-breed">Ras &amp; Usia Anjing</label>
          <input type="text" id="sb-breed" placeholder="Contoh: Poodle, 6 bulan" required>
        </div>
        <div class="form-group">
          <label for="sb-date">Tanggal &amp; Jam Booking</label>
          <input type="text" id="sb-date" placeholder="Contoh: Sabtu, 10.00 WIB" required>
        </div>
      </div>
      <div class="form-group">
        <label for="sb-method">Metode Layanan</label>
        <select id="sb-method">
          <option value="Datang Langsung ke Lokasi">Datang Langsung ke Lokasi</option>
          <option value="Layanan Antar-Jemput (Pick Up)">Layanan Antar-Jemput (Pick Up)</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sb-note">Alamat (jika antar-jemput) / Catatan Khusus</label>
        <textarea id="sb-note" rows="2" placeholder="Tulis alamat atau kondisi khusus anabul..."></textarea>
      </div>
      <button type="submit" class="btn btn-wa" style="width:100%;">
        <i class="fa-brands fa-whatsapp"></i> Kirim Booking ke WhatsApp
      </button>
    </form>
  `;

  document.getElementById("service-booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("sb-name").value.trim();
    const phone = document.getElementById("sb-phone").value.trim();
    const breed = document.getElementById("sb-breed").value.trim();
    const date = document.getElementById("sb-date").value.trim();
    const method = document.getElementById("sb-method").value;
    const note = document.getElementById("sb-note").value.trim() || "-";

    const waText =
      `*FORMULIR BOOKING LAYANAN — RUMAH PUPPIES & PETS*\n` +
      `• Layanan: ${srv.title} (${srv.price})\n` +
      `• Nama Pemilik: ${name}\n` +
      `• No. HP/WA: ${phone}\n` +
      `• Ras & Usia Anjing: ${breed}\n` +
      `• Jadwal Diminta: ${date}\n` +
      `• Metode: ${method}\n` +
      `• Alamat / Catatan: ${note}`;

    window.open(getWALink(waText), "_blank");
    closeModal();
  });

  openModal(false);
}

// ===== BLOG PAGE =====
function initBlogPage() {
  const grid = document.getElementById("blog-grid");
  if (!grid) return;

  grid.innerHTML = BLOG_DATA.map(
    (post) => `
    <article class="blog-card">
      <div class="blog-thumb">
        <img src="${post.image}" alt="${post.title}" loading="lazy" onerror="handleImgError(this, '${post.category}')">
      </div>
      <div class="blog-body">
        <span class="blog-tag">${post.category} &bull; ${post.date}</span>
        <h3>${post.title}</h3>
        <p>${post.excerpt}</p>
        <button type="button" class="btn btn-primary" onclick="openBlogModal(${post.id})">Baca Selengkapnya</button>
      </div>
    </article>
  `
  ).join("");
}

function openBlogModal(postId) {
  currentDetailGallery = [];
  const post = BLOG_DATA.find((p) => p.id === postId);
  if (!post) return;

  document.getElementById("modal-content").innerHTML = `
    <img src="${post.image}" alt="${post.title}" class="modal-img" onerror="handleImgError(this, '${post.category}')">
    <span class="blog-tag">${post.category} &bull; ${post.date}</span>
    <h2 style="margin:10px 0 14px;">${post.title}</h2>
    ${post.content
      .map((para) => `<p style="margin-bottom:12px;color:#4B3E35;">${para}</p>`)
      .join("")}
    <button type="button" class="btn btn-primary" style="margin-top:10px;" onclick="openQuickChatModal('Konsultasi Perawatan Anjing')">
      <i class="fa-solid fa-comments"></i> Ada Pertanyaan? Isi Form Konsultasi
    </button>
  `;
  openModal(false);
}

// ===== CONTACT FORM =====
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name").value.trim();
    const phone = document.getElementById("c-phone").value.trim();
    const topic = document.getElementById("c-topic").value;
    const msg = document.getElementById("c-message").value.trim();

    const waText =
      `*FORMULIR KONTAK — RUMAH PUPPIES & PETS*\n` +
      `• Nama: ${name}\n` +
      `• No. HP/WA: ${phone}\n` +
      `• Keperluan: ${topic}\n` +
      `• Pesan: ${msg}`;

    window.open(getWALink(waText), "_blank");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderLayout();
  initHomePage();
  initCatalogPage();
  initServicesPage();
  initBlogPage();
  initContactForm();
});
