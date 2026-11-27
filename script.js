const products = [
  {id:1, name:"The Everyday Overshirt", category:"Men", type:"Shirts", price:1899, tag:"Bestseller", image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85", desc:"An easy layer with a relaxed fit, clean lines and a soft hand-feel. Made for repeat wear.", sizes:["S","M","L","XL"]},
  {id:2, name:"Soft Form Knit Top", category:"Women", type:"Tops", price:1499, tag:"New", image:"https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85", desc:"A versatile knit top with a flattering shape that moves from slow mornings to late plans.", sizes:["XS","S","M","L"]},
  {id:3, name:"Relaxed Straight Denim", category:"Men", type:"Jeans", price:2299, tag:"Popular", image:"https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85", desc:"Your new everyday denim: straight through the leg, easy to style and comfortable all day.", sizes:["30","32","34","36"]},
  {id:4, name:"The Weekend Dress", category:"Women", type:"Dresses", price:2499, tag:"New", image:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85", desc:"A relaxed, effortless dress with a timeless silhouette. Dress it up or keep it simple.", sizes:["XS","S","M","L"]},
  {id:5, name:"Essential Cotton Tee", category:"Men", type:"T-shirts", price:899, tag:"Essential", image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85", desc:"A soft cotton staple with a comfortable everyday fit. The one you'll want in every colour.", sizes:["S","M","L","XL"]},
  {id:6, name:"Modern Wide-Leg Trousers", category:"Women", type:"Trousers", price:1999, tag:"Bestseller", image:"https://images.unsplash.com/photo-1506629905607-d9a8d8f5f1e8?auto=format&fit=crop&w=800&q=85", desc:"A fluid wide-leg shape with a polished feel. An easy foundation for countless outfits.", sizes:["XS","S","M","L"]},
  {id:7, name:"Everyday Crossbody", category:"Accessories", type:"Bags", price:1299, tag:"Easy carry", image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85", desc:"A compact everyday bag with room for the essentials and a clean, minimal finish.", sizes:["One size"]},
  {id:8, name:"Classic Layer Jacket", category:"Women", type:"Jackets", price:2899, tag:"Limited edit", image:"https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=800&q=85", desc:"A considered outer layer with a modern shape. The finishing touch to an easy outfit.", sizes:["S","M","L","XL"]}
];

const money = value => new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:0}).format(value);
let activeFilter = "All";
let cart = JSON.parse(localStorage.getItem("stylezone-cart") || "[]");
let selectedProduct = null;
let selectedSize = "";

const productGrid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function saveCart() {
  localStorage.setItem("stylezone-cart", JSON.stringify(cart));
  renderCart();
}
function renderProducts() {
  const term = document.getElementById("headerSearch").value.trim().toLowerCase();
  let list = products.filter(p => (activeFilter === "All" || p.category === activeFilter) &&
    (p.name.toLowerCase().includes(term) || p.type.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)));
  const sort = document.getElementById("sortSelect").value;
  if (sort === "low") list.sort((a,b) => a.price-b.price);
  if (sort === "high") list.sort((a,b) => b.price-a.price);
  if (sort === "name") list.sort((a,b) => a.name.localeCompare(b.name));
  document.getElementById("resultCount").textContent = `${list.length} ${list.length === 1 ? "piece" : "pieces"}`;
  productGrid.innerHTML = list.length ? list.map(p => `
    <article class="product-card">
      <div class="product-image-wrap" data-view="${p.id}" tabindex="0" role="button" aria-label="View ${p.name}">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-tag">${p.tag}</span>
        <button class="quick-add" data-quick="${p.id}">Quick add +</button>
      </div>
      <div class="product-info"><div><h3>${p.name}</h3><p>${p.category} · ${p.type}</p></div><span class="product-price">${money(p.price)}</span></div>
    </article>`).join("") : `<p class="no-results">No pieces found. Try another search.</p>`;
}
function setFilter(filter) {
  activeFilter = filter;
  document.querySelectorAll(".filter-button").forEach(b => b.classList.toggle("active", b.dataset.filter === filter));
  renderProducts();
}
function addToCart(id, size) {
  const product = products.find(p => p.id === Number(id));
  if (!product) return;
  const chosenSize = size || product.sizes[0];
  const existing = cart.find(item => item.id === product.id && item.size === chosenSize);
  if (existing) existing.qty += 1;
  else cart.push({id:product.id, size:chosenSize, qty:1});
  saveCart();
  showToast(`${product.name} added to your bag`);
}
function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.qty, 0);
  const total = cart.reduce((sum,item) => sum + products.find(p => p.id === item.id).price * item.qty, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerCount").textContent = `(${count})`;
  document.getElementById("cartSubtotal").textContent = money(total);
  document.getElementById("checkoutTotal").textContent = money(total);
  document.getElementById("cartItems").innerHTML = cart.map(item => {
    const p = products.find(product => product.id === item.id);
    return `<div class="cart-row">
      <img src="${p.image}" alt="${p.name}">
      <div><h4>${p.name}</h4><p>Size: ${item.size} · ${money(p.price)}</p>
        <div class="qty-control"><button data-qty="${p.id}|${item.size}|-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="${p.id}|${item.size}|1" aria-label="Increase quantity">+</button></div>
        <button class="remove-item" data-remove="${p.id}|${item.size}">Remove</button>
      </div><strong>${money(p.price * item.qty)}</strong>
    </div>`;
  }).join("");
  const empty = cart.length === 0;
  document.getElementById("cartEmpty").hidden = !empty;
  document.getElementById("cartFooter").hidden = empty;
}
function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("visible");
  cartDrawer.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("visible");
  cartDrawer.setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
function openProduct(id) {
  const p = products.find(item => item.id === Number(id));
  if (!p) return;
  selectedProduct = p;
  selectedSize = p.sizes[0];
  document.getElementById("dialogContent").innerHTML = `
    <div class="dialog-product">
      <img src="${p.image}" alt="${p.name}">
      <div class="dialog-product-copy">
        <p class="eyebrow">${p.category.toUpperCase()} / ${p.type.toUpperCase()}</p>
        <h2>${p.name}</h2><p>${p.desc}</p><div class="dialog-price">${money(p.price)}</div>
        <span class="size-label">SELECT SIZE</span>
        <div class="size-options">${p.sizes.map((s,i) => `<button type="button" data-size="${s}" class="${i===0?"selected":""}">${s}</button>`).join("")}</div>
        <button class="button button-dark" id="dialogAdd">Add to bag <span>↗</span></button>
      </div>
    </div>`;
  document.getElementById("productDialog").showModal();
}
document.querySelectorAll(".filter-button").forEach(b => b.addEventListener("click", () => setFilter(b.dataset.filter)));
document.getElementById("headerSearch").addEventListener("input", renderProducts);
document.getElementById("sortSelect").addEventListener("change", renderProducts);
document.querySelectorAll("[data-nav-category], .category-tile").forEach(el => el.addEventListener("click", () => {
  setFilter(el.dataset.navCategory || el.dataset.category);
  document.getElementById("shop").scrollIntoView({behavior:"smooth"});
}));
productGrid.addEventListener("click", e => {
  const quick = e.target.closest("[data-quick]");
  const view = e.target.closest("[data-view]");
  if (quick) { e.stopPropagation(); openProduct(quick.dataset.quick); }
  else if (view) openProduct(view.dataset.view);
});
productGrid.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-view]")) openProduct(e.target.dataset.view);
});
document.getElementById("dialogContent").addEventListener("click", e => {
  const size = e.target.closest("[data-size]");
  if (size) {
    selectedSize = size.dataset.size;
    document.querySelectorAll("[data-size]").forEach(b => b.classList.toggle("selected", b === size));
  }
  if (e.target.closest("#dialogAdd")) {
    addToCart(selectedProduct.id, selectedSize);
    document.getElementById("productDialog").close();
    openCart();
  }
});
document.getElementById("cartOpen").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
document.getElementById("continueShopping").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("cartItems").addEventListener("click", e => {
  const qty = e.target.closest("[data-qty]");
  const remove = e.target.closest("[data-remove]");
  if (qty) {
    const [id,size,delta] = qty.dataset.qty.split("|");
    const item = cart.find(x => x.id === Number(id) && x.size === size);
    if (item) item.qty += Number(delta);
    cart = cart.filter(x => x.qty > 0);
    saveCart();
  }
  if (remove) {
    const [id,size] = remove.dataset.remove.split("|");
    cart = cart.filter(x => !(x.id === Number(id) && x.size === size));
    saveCart();
  }
});
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) return;
  closeCart();
  document.getElementById("checkoutDialog").showModal();
});
document.getElementById("checkoutClose").addEventListener("click", () => document.getElementById("checkoutDialog").close());
document.getElementById("checkoutForm").addEventListener("submit", e => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  const firstName = String(form.get("name")).trim().split(/\s+/)[0];
  document.getElementById("checkoutMessage").textContent = `Thanks, ${firstName}! This demo checkout is complete. No payment was taken.`;
  cart = [];
  saveCart();
  e.currentTarget.reset();
});
document.getElementById("newsletterForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("newsletterEmail").value;
  document.getElementById("newsletterMessage").textContent = `Thanks for joining us, ${email}! This demo form doesn't send or store emails.`;
  e.currentTarget.reset();
});
document.getElementById("dialogClose").addEventListener("click", () => document.getElementById("productDialog").close());
document.getElementById("menuToggle").addEventListener("click", () => {
  const nav = document.getElementById("mainNav");
  const shown = nav.classList.toggle("show");
  document.getElementById("menuToggle").setAttribute("aria-expanded", String(shown));
});
document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => {
  document.getElementById("mainNav").classList.remove("show");
  document.getElementById("menuToggle").setAttribute("aria-expanded","false");
}));
document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
