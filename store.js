// Front-end demo: cart, sample checkout, local demo orders and enquiry capture.
// No live payment is processed. No real customer information should be entered.
const CATALOGUE = [
  {id:1,name:"Whey Protein",category:"Protein",price:2499,label:"POPULAR"},
  {id:2,name:"Whey Protein Isolate",category:"Protein",price:3299,label:"PROTEIN"},
  {id:3,name:"Creatine Monohydrate",category:"Performance",price:899,label:"STRENGTH"},
  {id:4,name:"Pre-Workout",category:"Performance",price:1499,label:"PERFORMANCE"},
  {id:5,name:"Multivitamin",category:"Wellness",price:699,label:"WELLNESS"},
  {id:6,name:"Shaker Bottle",category:"Accessories",price:299,label:"ACCESSORY"}
];
const $ = selector => document.querySelector(selector);
const money = amount => "₹" + Number(amount || 0).toLocaleString("en-IN");
const readStore = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const writeStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let cart = readStore("an_v2_cart");
let selectedCategory = "All";
let search = "";

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.setTimeout(() => toast.classList.remove("visible"), 2400);
}
function renderProducts() {
  const matches = CATALOGUE.filter(product =>
    (selectedCategory === "All" || product.category === selectedCategory) &&
    (product.name + " " + product.category).toLowerCase().includes(search)
  );
  $("#products").innerHTML = matches.map(product => `
    <article class="product-card">
      <div class="product-art"><span>${product.label}</span><div class="product-can"><b>AN</b><strong>${product.category.toUpperCase()}</strong><small>ATHLETE NUTRITION</small></div></div>
      <div class="product-details"><small>${product.category.toUpperCase()}</small><h3>${product.name}</h3><p>Illustrative listing. Confirm actual brand, pack size, price and stock.</p><div class="product-bottom"><b>${money(product.price)}</b><button data-add="${product.id}">Add +</button></div></div>
    </article>`).join("") || '<p class="muted">No matching products. Try another search.</p>';
}
function renderBag() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  $("#bagCount").textContent = count;
  $("#drawerCount").textContent = `(${count})`;
  $("#bagTotal").textContent = money(total);
  $("#bagItems").innerHTML = cart.length ? cart.map(item => `
    <article class="bag-row"><div class="bag-thumb">AN</div><div class="bag-info"><b>${item.name}</b><small>${money(item.price)}</small><div class="quantity"><button data-change="${item.id}" data-step="-1">−</button><span>${item.quantity}</span><button data-change="${item.id}" data-step="1">+</button><button class="remove" data-remove="${item.id}">Remove</button></div></div><b>${money(item.price * item.quantity)}</b></article>`).join("") : '<div class="empty">Your bag is empty. Add a sample product to continue.</div>';
}
function addItem(id) {
  const product = CATALOGUE.find(item => item.id === Number(id));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({...product, quantity:1});
  writeStore("an_v2_cart", cart);
  renderBag();
  notify("Added to your bag");
}
function closeDrawer() {
  $("#bagDrawer").classList.remove("open");
  $("#overlay").classList.add("hidden");
}
$("#products").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addItem(button.dataset.add);
});
$("#filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  document.querySelectorAll("[data-category]").forEach(item => item.classList.toggle("active", item === button));
  renderProducts();
});
document.addEventListener("click", event => {
  const change = event.target.closest("[data-change]");
  if (change) {
    const item = cart.find(entry => entry.id === Number(change.dataset.change));
    item.quantity += Number(change.dataset.step);
    cart = cart.filter(entry => entry.quantity > 0);
    writeStore("an_v2_cart", cart);
    renderBag();
  }
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    cart = cart.filter(item => item.id !== Number(remove.dataset.remove));
    writeStore("an_v2_cart", cart);
    renderBag();
  }
});
$("#bagOpen").addEventListener("click", () => {
  $("#bagDrawer").classList.add("open");
  $("#overlay").classList.remove("hidden");
});
$("#bagClose").addEventListener("click", closeDrawer);
$("#overlay").addEventListener("click", closeDrawer);
$("#checkoutOpen").addEventListener("click", () => {
  if (!cart.length) return notify("Your bag is empty");
  closeDrawer();
  $("#checkoutDialog").showModal();
});
$("#dialogClose").addEventListener("click", () => $("#checkoutDialog").close());

$("#checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.currentTarget));
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orders = readStore("an_v2_orders");
  const order = {
    id: "AN-" + Date.now().toString().slice(-7),
    createdAt: new Date().toISOString(),
    customer: form.customer,
    mobile: form.mobile,
    pincode: form.pincode,
    address: form.address,
    paymentMethod: form.payment,
    paymentStatus: form.payment === "Cash on Delivery" ? "COD selected · not confirmed" : "Simulation only · not paid",
    items: cart.map(item => ({name:item.name, quantity:item.quantity, price:item.price})),
    total,
    orderStatus: "Order enquiry received",
    courier: "",
    trackingNumber: "",
    trackingUrl: ""
  };
  orders.unshift(order);
  writeStore("an_v2_orders", orders);
  const enquiries = readStore("an_v2_enquiries");
  enquiries.unshift({id:Date.now(), name:form.customer, phone:form.mobile, topic:"Order enquiry", message:`${order.id} · ${order.items.map(item => item.name + " x " + item.quantity).join(", ")}`, createdAt:new Date().toISOString()});
  writeStore("an_v2_enquiries", enquiries);
  const message = `Hi Athlete Nutrition! I want to enquire about order ${order.id}.\n${order.items.map(item => item.name + " x " + item.quantity).join("\n")}\nEstimated total: ${money(total)}\nPayment preference: ${form.payment}\nName: ${form.customer}\nMobile: ${form.mobile}\nPincode: ${form.pincode}\nAddress: ${form.address}\nPlease confirm stock, final total, delivery and payment.`;
  cart = [];
  writeStore("an_v2_cart", cart);
  renderBag();
  $("#checkoutDialog").close();
  event.currentTarget.reset();
  notify("Demo order created — no payment collected");
  if (AN_CONFIG.whatsapp) window.open(`https://wa.me/${AN_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});
$("#leadForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const enquiries = readStore("an_v2_enquiries");
  enquiries.unshift({...data, id:Date.now(), createdAt:new Date().toISOString()});
  writeStore("an_v2_enquiries", enquiries);
  const message = `Hi Athlete Nutrition, ${data.name} here. ${data.topic}: ${data.message}. My mobile: ${data.phone}`;
  if (AN_CONFIG.whatsapp) window.open(`https://wa.me/${AN_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  notify("Demo enquiry saved in this browser");
  event.currentTarget.reset();
});
$("#searchToggle").addEventListener("click", () => $("#searchPanel").classList.toggle("hidden"));
$("#searchInput").addEventListener("input", event => { search = event.target.value.toLowerCase(); renderProducts(); });
$("#searchClear").addEventListener("click", () => { $("#searchInput").value = ""; search = ""; renderProducts(); });
$("#menuToggle").addEventListener("click", () => $("#nav").classList.toggle("mobile-open"));
$("#waLink").href = AN_CONFIG.whatsapp ? `https://wa.me/${AN_CONFIG.whatsapp}` : "#contact";
renderProducts();
renderBag();
