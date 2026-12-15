"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#workspace");
const key = "aj.v1.juniper-books";
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let toast;
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(toast);
  toast = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function load(defaults) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaults;
  } catch {
    return defaults;
  }
}
function save(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("Browser storage is full or disabled. Changes are temporary.");
  }
}
const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const tabs = (items, active) =>
  items
    .map(
      (v, i) =>
        `<button type="button" data-tab="${i}" aria-pressed="${active === i}">${escapeHTML(v)}</button>`,
    )
    .join("");
function artwork(content, background = "var(--tint)") {
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="360" height="240" fill="${background}"/>${content}</svg>`;
}

const products = [
  ["The Salt Almanac", "Fiction", 18, "#e28369"],
  ["Walking Baltimore", "Travel", 22, "#71a4c8"],
  ["After the Line", "Poetry", 14, "#d5a2c3"],
  ["Orchard Radio", "Fiction", 19, "#99b574"],
  ["South by Ferry", "Travel", 20, "#dfae52"],
  ["Blue Hour Notes", "Poetry", 16, "#aba4cd"],
];
const options = ["Classic cover", "Art cover"];
const shape = `<rect x="116" y="35" width="128" height="176" rx="3" fill="#fffbe5"/><rect x="116" y="28" width="128" height="174" rx="3"/><path d="M127 28v174M144 59h78m-78 10h54M144 181h61"/><circle cx="184" cy="126" r="32" fill="#fff6df"/><path d="M155 138l24-28 12 16 10-9 12 21z"/>`;

let cart = load({}),
  filter = 0;
const groups = ["All", ...new Set(products.map((p) => p[1]))];
function design(tone, i) {
  return artwork(
    `<g transform="rotate(${i % 2 ? 6 : -6} 180 120)" fill="${tone}" stroke="#222433" stroke-width="3" stroke-linejoin="round">${shape}</g>`,
  );
}
function render() {
  const order = Object.keys(cart).filter((k) => cart[k] > 0);
  const total = order.reduce(
    (sum, k) => sum + products[Number(k.split("-")[0])][2] * cart[k],
    0,
  );
  root.innerHTML = `<div class="row"><div class="tools">${tabs(groups, filter)}</div><a class="btn" href="#bag">Bag · ${Object.values(cart).reduce((s, n) => s + n, 0)}</a></div><div class="grid">${products.map(([name, group, price, color], i) => (filter && group !== groups[filter] ? "" : `<article>${design(color, i)}<small>${group}</small><h3>${name}</h3><div class="row"><b>${usd(price)}</b><select aria-label="Option for ${name}" id="choice${i}">${options.map((v, j) => `<option value="${j}">${v}</option>`).join("")}</select><button class="primary" data-add="${i}">Add to bag</button></div></article>`)).join("")}</div>
 <div class="panel tint" id="bag"><h2>Your bag</h2><div class="list">${
   order
     .map((k) => {
       const [i, j] = k.split("-");
       return `<div class="row"><b>${products[i][0]} · ${options[j]}</b><div class="tools"><button data-less="${k}" aria-label="Remove one ${products[i][0]}">−</button>${cart[k]}<button data-more="${k}" aria-label="Add one ${products[i][0]}">+</button>${usd(products[i][2] * cart[k])}</div></div>`;
     })
     .join("") || "Choose an item to get started."
 }</div><div class="row"><strong>Subtotal · ${usd(total)}</strong>${order.length ? '<button class="primary" id="review">Preview order</button>' : ""}</div><div id="receipt" role="status"></div></div>`;
}
root.onclick = (e) => {
  const { tab, add, more, less } = e.target.dataset;
  if (e.target.id === "review") {
    $("#receipt").textContent =
      "Demo order summary ready. No payment or shipment will be made.";
    return;
  }
  if (tab !== undefined) filter = +tab;
  else if (add !== undefined) {
    const k = add + "-" + $("#choice" + add).value;
    cart[k] = (cart[k] || 0) + 1;
    notify(products[add][0] + " added");
  } else if (more) cart[more]++;
  else if (less) {
    if (!--cart[less]) delete cart[less];
  } else return;
  save(cart);
  render();
};
render();
