// Local-only admin preview. Replace with authenticated server-side admin in production.
const $ = selector => document.querySelector(selector);
const readStore = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const writeStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const money = amount => "₹" + Number(amount || 0).toLocaleString("en-IN");
const products = [
  ["Whey Protein","Protein","Sample price"],
  ["Whey Protein Isolate","Protein","Sample price"],
  ["Creatine Monohydrate","Performance","Sample price"],
  ["Pre-Workout","Performance","Sample price"],
  ["Multivitamin","Wellness","Sample price"],
  ["Shaker Bottle","Accessories","Sample price"]
];
function toast(message) {
  const node = $("#adminToast");
  node.textContent = message;
  node.classList.add("visible");
  window.setTimeout(() => node.classList.remove("visible"), 2200);
}
function renderOrderRows(orders) {
  if (!orders.length) return '<p class="muted">No demo orders yet. Submit a test order from the storefront.</p>';
  return `<div class="table-wrap"><table><thead><tr><th>Order / customer</th><th>Items</th><th>Amount</th><th>Payment</th><th>Order status</th></tr></thead><tbody>${orders.map(order => `
    <tr><td><b>${order.id}</b><small>${order.customer} · ${order.mobile}</small></td>
    <td>${order.items.map(item => `${item.name} × ${item.quantity}`).join("<br>")}</td>
    <td>${money(order.total)}</td>
    <td>${order.paymentMethod}<small>${order.paymentStatus}</small></td>
    <td><select data-order-status="${order.id}">${["Order enquiry received","Confirmed","Processing","Packed","Shipped","Out for delivery","Delivered","Cancelled"].map(status => `<option ${order.orderStatus === status ? "selected" : ""}>${status}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>`;
}
function renderShipping(orders) {
  if (!orders.length) return '<p class="muted">Create a demo order from the storefront to test this panel.</p>';
  return `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Courier</th><th>AWB / tracking number</th><th>Tracking URL</th><th>Save</th></tr></thead><tbody>${orders.map(order => `
    <tr><td><b>${order.id}</b><small>${order.customer}</small></td>
    <td><input data-courier="${order.id}" value="${order.courier || ""}" placeholder="Courier name"></td>
    <td><input data-tracking="${order.id}" value="${order.trackingNumber || ""}" placeholder="AWB number"></td>
    <td><input data-trackurl="${order.id}" value="${order.trackingUrl || ""}" placeholder="Courier tracking URL"></td>
    <td><button class="small-button" data-save-shipping="${order.id}">Save</button></td></tr>`).join("")}</tbody></table></div>`;
}
function render() {
  const orders = readStore("an_v2_orders");
  const enquiries = readStore("an_v2_enquiries");
  $("#statOrders").textContent = orders.length;
  $("#statEnquiries").textContent = enquiries.length;
  $("#statSales").textContent = money(orders.filter(order => ["Confirmed","Processing","Packed","Shipped","Out for delivery","Delivered"].includes(order.orderStatus) && order.paymentStatus.includes("paid")).reduce((sum, order) => sum + order.total, 0));
  $("#recentOrders").innerHTML = renderOrderRows(orders.slice(0,5));
  $("#ordersTable").innerHTML = renderOrderRows(orders);
  $("#shippingTable").innerHTML = renderShipping(orders);
  $("#productAdmin").innerHTML = products.map(product => `<div class="catalogue-row"><b>${product[0]}</b><span>${product[1]}</span><small>${product[2]} · placeholder</small></div>`).join("");
  $("#enquiryList").innerHTML = enquiries.length ? enquiries.map(enquiry => `<article class="enquiry-row"><div><b>${enquiry.name || "Customer"}</b><small>${enquiry.topic || "Enquiry"} · ${new Date(enquiry.createdAt).toLocaleString()}</small><p>${enquiry.message || ""}</p><small>${enquiry.phone || ""}</small></div><span class="pill">WEBSITE</span></article>`).join("") : '<p class="muted">No enquiries yet. Test the storefront contact form.</p>';
}
function showView(name) {
  document.querySelectorAll(".admin-view").forEach(view => view.classList.toggle("hidden", view.id !== `view-${name}`));
  document.querySelectorAll(".side-link").forEach(button => button.classList.toggle("active", button.dataset.view === name));
  $("#viewTitle").textContent = ({overview:"Overview",orders:"Orders",shipping:"Shipping & tracking",products:"Products",enquiries:"Enquiries",marketing:"Marketing"})[name];
}
document.addEventListener("click", event => {
  const nav = event.target.closest("[data-view]");
  if (nav) showView(nav.dataset.view);
  const jump = event.target.closest("[data-goto]");
  if (jump) showView(jump.dataset.goto);
  const saveButton = event.target.closest("[data-save-shipping]");
  if (saveButton) {
    const id = saveButton.dataset.saveShipping;
    const orders = readStore("an_v2_orders");
    const order = orders.find(item => item.id === id);
    order.courier = document.querySelector(`[data-courier="${id}"]`).value;
    order.trackingNumber = document.querySelector(`[data-tracking="${id}"]`).value;
    order.trackingUrl = document.querySelector(`[data-trackurl="${id}"]`).value;
    writeStore("an_v2_orders", orders);
    toast("Demo shipment details saved");
  }
});
document.addEventListener("change", event => {
  if (!event.target.matches("[data-order-status]")) return;
  const orders = readStore("an_v2_orders");
  const order = orders.find(item => item.id === event.target.dataset.orderStatus);
  order.orderStatus = event.target.value;
  writeStore("an_v2_orders", orders);
  render();
  toast("Demo order status updated");
});
$("#exportOrders").addEventListener("click", () => {
  const orders = readStore("an_v2_orders");
  if (!orders.length) return toast("No orders to export");
  const rows = [["Order","Date","Customer","Mobile","Items","Total","Payment","Payment status","Order status","Courier","Tracking number"], ...orders.map(order => [order.id,order.createdAt,order.customer,order.mobile,order.items.map(item => `${item.name} x${item.quantity}`).join("; "),order.total,order.paymentMethod,order.paymentStatus,order.orderStatus,order.courier,order.trackingNumber])];
  const csv = rows.map(row => row.map(value => `"${String(value ?? "").replaceAll('"','""')}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], {type:"text/csv"}));
  link.download = "athlete-nutrition-demo-orders.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});
render();
