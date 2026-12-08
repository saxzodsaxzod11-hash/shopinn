(function () {
  const FALLBACK_IMG = "https://placehold.co/600x450/151515/C7FF3D?text=SNEAKERZONE";
  const STORAGE_KEY = "sz_cart_items_v1";

  const PRODUCTS = [
    {
      id: "snk-1",
      brand: "Nike",
      name: "Air Max 90 Essential",
      price: 1150000,
      tag: "new",
      sizes: ["40", "41", "42", "43"],
      colors: ["Black", "White", "Red"],
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "snk-2",
      brand: "Adidas",
      name: "Ultraboost Light Running",
      price: 1320000,
      tag: "new",
      sizes: ["41", "42", "43", "44"],
      colors: ["White", "Black", "Blue"],
      image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "snk-3",
      brand: "Jordan",
      name: "Air Jordan 1 Retro High OG",
      price: 1680000,
      tag: "sale",
      sizes: ["40", "41", "42", "43", "44"],
      colors: ["Red", "Black", "White"],
      image: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "snk-4",
      brand: "New Balance",
      name: "530 Classic Streetwear",
      price: 980000,
      tag: "sale",
      sizes: ["39", "40", "41", "42", "43"],
      colors: ["White", "Green", "Black"],
      image: "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "snk-5",
      brand: "Puma",
      name: "RS-X Efekt Turbo",
      price: 890000,
      tag: "new",
      sizes: ["40", "42", "43", "44"],
      colors: ["Black", "Blue", "White"],
      image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: "snk-6",
      brand: "Nike",
      name: "Dunk Low Retro Panda",
      price: 1240000,
      tag: "sale",
      sizes: ["38", "39", "40", "41", "42"],
      colors: ["Black", "White"],
      image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80"
    }
  ];

  const state = {
    search: "",
    brand: "all",
    quickFilter: "all",
    cart: loadCart()
  };

  let toastTimer = null;

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Storage mavjud bo'lmasa ham davom etadi
    }
  }

  function formatSum(value) {
    return `${(Number(value) || 0).toLocaleString("uz-UZ")} so‘m`;
  }

  function escapeText(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function attachFallbacks(root = document) {
    root.querySelectorAll("img").forEach((img) => {
      if (img.dataset.fbBound === "1") return;
      img.dataset.fbBound = "1";
      img.addEventListener("error", () => {
        if (img.src !== FALLBACK_IMG) {
          img.src = FALLBACK_IMG;
        }
      });
    });
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const brandOk = state.brand === "all" || p.brand === state.brand;
      const quickOk = state.quickFilter === "all" || p.tag === state.quickFilter;
      const searchOk =
        !q || `${p.name} ${p.brand}`.toLowerCase().includes(q);
      return brandOk && quickOk && searchOk;
    });
  }

  function renderProducts() {
    const grid = document.getElementById("productsGrid");
    if (!grid) return;

    const list = getFilteredProducts();
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-box">Mos krossovka topilmadi.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const sizeOpts = p.sizes
          .map((s) => `<option value="${escapeText(s)}">Razmer ${escapeText(s)}</option>`)
          .join("");
        const colorOpts = p.colors
          .map((c) => `<option value="${escapeText(c)}">${escapeText(c)}</option>`)
          .join("");

        return `
          <article class="product-card" data-id="${escapeText(p.id)}">
            <img src="${escapeText(p.image)}" alt="${escapeText(p.name)}" />
            <div class="product-body">
              <div class="product-brand">${escapeText(p.brand)}</div>
              <h3 class="product-name">${escapeText(p.name)}</h3>
              <div class="product-options">
                <select class="opt-select size-select" aria-label="Razmer tanlash">${sizeOpts}</select>
                <select class="opt-select color-select" aria-label="Rang tanlash">${colorOpts}</select>
              </div>
              <div class="product-price">${formatSum(p.price)}</div>
              <button type="button" class="btn btn-primary btn-full add-btn" data-id="${escapeText(p.id)}">
                Savatchaga qo‘shish
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    attachFallbacks(grid);
  }

  function updateBadge() {
    const badge = document.getElementById("cartCount");
    if (!badge) return;
    const totalQty = state.cart.reduce((acc, item) => acc + (Number(item.qty) || 0), 0);
    badge.textContent = String(totalQty);
  }

  function renderCart() {
    const listEl = document.getElementById("cartList");
    const totalEl = document.getElementById("cartTotal");
    if (!listEl || !totalEl) return;

    if (state.cart.length === 0) {
      listEl.innerHTML = `<p class="muted">Savatcha bo‘sh.</p>`;
      totalEl.textContent = formatSum(0);
      updateBadge();
      return;
    }

    let sum = 0;
    listEl.innerHTML = state.cart
      .map((item, index) => {
        const line = (Number(item.price) || 0) * (Number(item.qty) || 1);
        sum += line;
        return `
          <div class="cart-row">
            <div>
              <strong>${escapeText(item.name)}</strong>
              <div class="muted">${escapeText(item.color)} • Razmer ${escapeText(item.size)}</div>
            </div>
            <div class="qty-box">
              <button type="button" class="qty-btn dec" data-idx="${index}">−</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn inc" data-idx="${index}">+</button>
              <button type="button" class="qty-btn rm" data-idx="${index}">✕</button>
            </div>
          </div>
        `;
      })
      .join("");

    totalEl.textContent = formatSum(sum);
    updateBadge();
  }

  function addToCart(productId, size, color) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = state.cart.find(
      (i) => i.id === product.id && i.size === size && i.color === color
    );
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        size,
        color,
        qty: 1
      });
    }

    saveCart();
    renderCart();
    showToast(`${product.name} (${size}, ${color}) qo‘shildi`);
  }

  function openCart() {
    const modal = document.getElementById("cartModal");
    if (!modal) return;
    renderCart();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    const modal = document.getElementById("cartModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("DOMContentLoaded", () => {
    attachFallbacks(document);
    renderProducts();
    renderCart();

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    if (menuToggle && navLinks) {
      menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
      navLinks.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", (e) => {
          const qf = a.getAttribute("data-quick-filter");
          if (qf) {
            state.quickFilter = qf;
            renderProducts();
          } else if (a.getAttribute("href") === "#catalog") {
            state.quickFilter = "all";
            renderProducts();
          }
          navLinks.classList.remove("open");
        });
      });
    }

    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.search = e.target.value || "";
        renderProducts();
      });
    }

    const brandFilter = document.getElementById("brandFilter");
    if (brandFilter) {
      brandFilter.addEventListener("change", (e) => {
        state.brand = e.target.value || "all";
        renderProducts();
      });
    }

    const productsGrid = document.getElementById("productsGrid");
    if (productsGrid) {
      productsGrid.addEventListener("click", (e) => {
        const btn = e.target.closest(".add-btn");
        if (!btn) return;
        const card = btn.closest(".product-card");
        const size = card?.querySelector(".size-select")?.value || "42";
        const color = card?.querySelector(".color-select")?.value || "Black";
        addToCart(btn.getAttribute("data-id"), size, color);
      });
    }

    document.getElementById("openCartBtn")?.addEventListener("click", openCart);
    document.getElementById("closeCartBtn")?.addEventListener("click", closeCart);
    document.getElementById("cartModal")?.addEventListener("click", (e) => {
      if (e.target.id === "cartModal") closeCart();
    });

    document.getElementById("cartList")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const idx = Number(btn.getAttribute("data-idx"));
      if (Number.isNaN(idx) || !state.cart[idx]) return;

      if (btn.classList.contains("inc")) {
        state.cart[idx].qty += 1;
      } else if (btn.classList.contains("dec")) {
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      } else if (btn.classList.contains("rm")) {
        state.cart.splice(idx, 1);
      }
      saveCart();
      renderCart();
    });

    document.getElementById("checkoutBtn")?.addEventListener("click", () => {
      if (state.cart.length === 0) {
        showToast("Savatcha bo‘sh!");
        return;
      }
      state.cart = [];
      saveCart();
      renderCart();
      closeCart();
      showToast("Buyurtmangiz qabul qilindi!");
    });
  });
})();