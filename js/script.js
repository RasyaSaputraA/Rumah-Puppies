const CART_STORAGE_KEY = "rp_cart_v1";

function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function getWALink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getDiscountPercent(oldPrice, price) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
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
      <p class="checkout-sub">Isi data singkat di bawah agar admin bisa langsung memproses pesananmu lewat WhatsApp tanpa banyak tanya.</p>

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
            <label for="co-payment">Rencana Pembayaran</label>
            <select id="co-payment">
              <option value="Bayar di Tempat (COD / Tunai)">Bayar di Tempat (COD / Tunai)</option>
              <option value="DP 30% Transfer Bank">DP 30% Transfer Bank</option>
              <option value="Lunas via Transfer Bank / QRIS">Lunas via Transfer / QRIS</option>
              <option value="E-Wallet (GoPay / OVO / DANA)">E-Wallet (GoPay / OVO / DANA)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="co-note">Catatan Tambahan (Opsional)</label>
          <textarea id="co-note" rows="2" placeholder="Misal: warna bulu favorit, minta video anakan dulu, dll."></textarea>
        </div>

        <button type="submit" class="btn btn-wa" style="width:100%;">
          <i class="fa-brands fa-whatsapp"></i> Kirim Formulir Pesanan ke WhatsApp
        </button>
      </form>
    </div>
  `;

  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    submitCartToWhatsApp(totalPrice);
  });
}

function submitCartToWhatsApp(totalPrice) {
  const cart = getCart();
  const name = document.getElementById("co-name").value.trim();
  const phone = document.getElementById("co-phone").value.trim();
  const gender = document.getElementById("co-gender").value;
  const delivery = document.getElementById("co-delivery").value;
  const location = document.getElementById("co-location").value.trim();
  const schedule = document.getElementById("co-schedule").value.trim();
  const payment = document.getElementById("co-payment").value;
  const note = document.getElementById("co-note").value.trim() || "-";

  const orderLines = cart
    .map((item, idx) => {
      const dog = DOGS_DATA.find((d) => d.id === item.id);
      return `${idx + 1}. ${dog.name} (${item.qty} ekor) — ${formatRupiah(dog.price * item.qty)}`;
    })
    .join("\n");

  const message =
    `*FORMULIR PESANAN ADOPSI — RUMAH PUPPIES & PETS*\n` +
    `------------------------------------\n` +
    `*Daftar Pesanan:*\n${orderLines}\n` +
    `*Total Estimasi:* ${formatRupiah(totalPrice)}\n` +
    `------------------------------------\n` +
    `*Data Pembeli:*\n` +
    `• Nama: ${name}\n` +
    `• No. HP/WA: ${phone}\n` +
    `• Preferensi Kelamin: ${gender}\n` +
    `• Metode Ambil/Kirim: ${delivery}\n` +
    `• Lokasi/Alamat: ${location}\n` +
    `• Rencana Jadwal: ${schedule}\n` +
    `• Metode Pembayaran: ${payment}\n` +
    `• Catatan: ${note}\n` +
    `------------------------------------\n` +
    `Mohon konfirmasi ketersediaan stok dan proses selanjutnya ya, Admin!`;

  window.open(getWALink(message), "_blank");
}

// ===== LAYOUT =====
function renderLayout() {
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
      <!-- KIRI: GALERI FOTO INTERAKTIF -->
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

      <!-- KANAN: INFORMASI LENGKAP & TAB -->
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

        <!-- TAB 1: RUPA & FISIK -->
        <div class="detail-tab-panel active" id="tab-fisik">
          <p style="font-size:0.88rem;color:#5A4A40;">${dog.desc}</p>
          <div class="spec-list">
            <div><span class="spec-label">Usia Saat Ini</span><strong>${dog.age}</strong></div>
            <div><span class="spec-label">Perkiraan Dewasa</span><strong>${dog.adultSize}</strong></div>
            <div><span class="spec-label">Warna Bulu</span><strong>${dog.coatColor}</strong></div>
            <div><span class="spec-label">Tingkat Kerontokan</span><strong>${dog.shedding}</strong></div>
          </div>
        </div>

        <!-- TAB 2: KARAKTER -->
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

        <!-- TAB 3: VAKSIN & BONUS -->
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