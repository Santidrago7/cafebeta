const products = [
  { id:"espresso", name:"Espresso Doble", category:"cafes", price:14, desc:"Intenso, aromático y con crema persistente.", tag:"INTENSO", img:"assets/espresso.svg" },
  { id:"latte-vainilla", name:"Latte Vainilla", category:"cafes", price:22, desc:"Espresso, leche cremosa y un toque de vainilla.", tag:"FAVORITO", img:"assets/latte.svg" },
  { id:"mocca", name:"Mocca Cacao", category:"cafes", price:24, desc:"Café, leche texturizada y cacao profundo.", tag:"NUEVO", img:"assets/mocca.svg" },
  { id:"cold-brew", name:"Cold Brew", category:"frios", price:23, desc:"Extracción en frío, suave y refrescante.", tag:"FRÍO", img:"assets/coldbrew.svg" },
  { id:"frappe", name:"Frappé Caramelo", category:"frios", price:27, desc:"Café helado, crema y caramelo tostado.", tag:"DULCE", img:"assets/frappe.svg" },
  { id:"croissant", name:"Croissant Almendra", category:"dulces", price:18, desc:"Hojaldrado, mantecoso y relleno de almendra.", tag:"HORNEADO", img:"assets/croissant.svg" }
];

let cart = JSON.parse(localStorage.getItem("bruma-cart") || "{}");
let currentCategory = "todos";
let orderType = "Recojo";

const grid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const toast = document.getElementById("toast");
const mobileMenu = document.getElementById("mobileMenu");

function money(n) { return `Bs ${n}`; }
function saveCart() { localStorage.setItem("bruma-cart", JSON.stringify(cart)); }

function renderProducts() {
  const filtered = currentCategory === "todos"
    ? products
    : products.filter(p => p.category === currentCategory);

  grid.innerHTML = filtered.map(p => `
    <article class="product-card">
      <div class="product-image">
        <img src="${p.img}" alt="${p.name}">
        <span class="product-tag">${p.tag}</span>
      </div>
      <div class="product-body">
        <small>${p.category === "cafes" ? "Café caliente" : p.category === "frios" ? "Bebida fría" : "Pastelería"}</small>
        <div class="product-title-row">
          <h3>${p.name}</h3>
          <strong>${money(p.price)}</strong>
        </div>
        <p>${p.desc}</p>
        <button class="add-btn" data-add="${p.id}">Añadir al pedido +</button>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  showToast("Producto añadido al pedido");
}

function updateQty(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const entries = Object.entries(cart);
  const count = entries.reduce((sum,[,qty]) => sum + qty, 0);
  document.getElementById("cartCount").textContent = count;

  if (!entries.length) {
    cartItems.innerHTML = "";
    cartEmpty.style.display = "grid";
    cartFooter.style.display = "none";
    return;
  }

  cartEmpty.style.display = "none";
  cartFooter.style.display = "block";

  cartItems.innerHTML = entries.map(([id,qty]) => {
    const p = products.find(x => x.id === id);
    if (!p) return "";
    return `
      <div class="cart-item">
        <img src="${p.img}" alt="${p.name}">
        <div>
          <h4>${p.name}</h4>
          <small>${money(p.price)} c/u</small>
          <div class="qty">
            <button data-qty="${id}" data-delta="-1">−</button>
            <span>${qty}</span>
            <button data-qty="${id}" data-delta="1">+</button>
          </div>
        </div>
        <strong>${money(p.price * qty)}</strong>
      </div>
    `;
  }).join("");

  const subtotal = entries.reduce((sum,[id,qty]) => {
    const p = products.find(x => x.id === id);
    return sum + (p ? p.price * qty : 0);
  }, 0);
  const delivery = orderType === "Delivery" ? 8 : 0;

  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("deliveryPrice").textContent = money(delivery);
  document.getElementById("totalPrice").textContent = money(subtotal + delivery);
  document.getElementById("deliveryRow").style.opacity = orderType === "Delivery" ? "1" : ".45";
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
  document.body.style.overflow = "";
}
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  const quickAdd = e.target.closest("[data-quick-add]");
  const qty = e.target.closest("[data-qty]");
  const category = e.target.closest("[data-category]");
  const type = e.target.closest("[data-order-type]");

  if (add) addToCart(add.dataset.add);
  if (quickAdd) { addToCart(quickAdd.dataset.quickAdd); openCart(); }
  if (qty) updateQty(qty.dataset.qty, Number(qty.dataset.delta));
  if (category) {
    currentCategory = category.dataset.category;
    document.querySelectorAll(".category").forEach(btn => btn.classList.toggle("active", btn === category));
    renderProducts();
  }
  if (type) {
    orderType = type.dataset.orderType;
    document.querySelectorAll("[data-order-type]").forEach(btn => btn.classList.toggle("active", btn === type));
    renderCart();
  }
});

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.getElementById("quickOrderBtn").addEventListener("click", () => {
  addToCart("latte-vainilla");
  addToCart("croissant");
  openCart();
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!Object.keys(cart).length) return;
  const code = "BR-" + Math.floor(1000 + Math.random() * 9000);
  document.getElementById("orderCode").textContent = code;
  closeCart();
  document.getElementById("successModal").classList.add("show");
  overlay.classList.add("show");
  cart = {};
  saveCart();
  renderCart();
});

document.getElementById("closeSuccessBtn").addEventListener("click", () => {
  document.getElementById("successModal").classList.remove("show");
  overlay.classList.remove("show");
});

document.getElementById("menuBtn").addEventListener("click", () => {
  mobileMenu.classList.toggle("open");
});
mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mobileMenu.classList.remove("open")));

document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("night");
  localStorage.setItem("bruma-theme", document.body.classList.contains("night") ? "night" : "day");
});
if (localStorage.getItem("bruma-theme") === "night") document.body.classList.add("night");

document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
