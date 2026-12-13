import { firebaseConfig } from "./firebase-config.js";
import { defaults } from "./defaults.js";

const $ = (id) => document.getElementById(id);
const CACHE_KEY = "linkbio_cache_v1";
const AD_KEY = "linkbio_ad_state_v1";
let data = defaults;
let lastBg = null;

/* ---------- یارمەتیدەر ---------- */
const safeUrl = (u) => (/^(https?:\/\/|mailto:|tel:)/i.test(u || "") ? u : "#");
const store = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
function merge(remote = {}) {
  return {
    ...defaults, ...remote,
    bg: { ...defaults.bg, ...(remote.bg || {}) },
    ads: { ...defaults.ads, ...(remote.ads || {}) },
    links: Array.isArray(remote.links) ? remote.links : defaults.links
  };
}

/* ---------- باگراوند ---------- */
function setBackground(bg) {
  const url = bg.url || "assets/bg.gif";
  $("bg-overlay").style.background = `rgba(8,6,25,${bg.overlay ?? 0.45})`;
  if (url === lastBg) return;
  lastBg = url;
  const el = $("bg");
  el.innerHTML = "";
  el.style.backgroundImage = "";
  if (/\.(mp4|webm)(\?|#|$)/i.test(url)) {
    const v = document.createElement("video");
    v.src = url; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
    el.appendChild(v);
    v.play().catch(() => {});
  } else {
    const img = new Image();
    img.onload = () => { el.style.backgroundImage = `url("${url.replace(/"/g, "%22")}")`; };
    img.src = url;
  }
}

/* ---------- دروستکردنی لاپەڕە ---------- */
function makeBtn(title, icon, href) {
  const a = document.createElement("a");
  a.className = "link-btn";
  a.href = safeUrl(href);
  const t = document.createElement("span"); t.className = "tile";
  const i = document.createElement("i"); i.className = icon || "fas fa-link";
  t.appendChild(i);
  const s = document.createElement("span"); s.className = "label"; s.textContent = title;
  a.append(t, s);
  return a;
}
function makeMini(label, icon, href) {
  const a = document.createElement("a");
  a.className = "mini"; a.href = safeUrl(href); a.title = label; a.setAttribute("aria-label", label);
  if (!/^(mailto:|tel:)/i.test(href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  const i = document.createElement("i"); i.className = icon;
  a.appendChild(i);
  return a;
}

function render() {
  document.title = data.name;
  $("name").textContent = data.name;
  $("bio").textContent = data.bio;
  $("avatar").src = data.avatar || "assets/profile.png";
  setBackground(data.bg);

  const c = $("contact");
  c.innerHTML = "";
  if (data.email) c.appendChild(makeMini("Email", "fas fa-envelope", "mailto:" + data.email));
  if (data.website) c.appendChild(makeMini("Website", "fas fa-globe", data.website));

  const box = $("links");
  box.innerHTML = "";
  data.links.forEach((l) => {
    const acc = (l.accounts || []).filter((x) => x.url);
    if (l.enabled === false || (!l.url && !acc.length)) return;
    const a = makeBtn(l.title, l.icon, acc.length ? acc[0].url : l.url);
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (acc.length > 1) openPicker(l, acc); else go(a.href);
    });
    box.appendChild(a);
  });
}

function openPicker(link, acc) {
  const list = $("pick-list"), modal = $("pick-modal");
  list.innerHTML = "";
  $("pick-title").textContent = link.title;
  acc.forEach((x) => {
    const b = makeBtn(x.title || x.url, link.icon, x.url);
    b.addEventListener("click", (e) => { e.preventDefault(); modal.classList.add("hidden"); go(b.href); });
    list.appendChild(b);
  });
  $("pick-close").onclick = () => modal.classList.add("hidden");
  modal.classList.remove("hidden");
}

function go(href) {
  if (adDue()) showAd(href); else window.open(href, "_blank", "noopener");
}

/* ---------- ڕیکلام ---------- */
function adState() { return store.get(AD_KEY) || { last: 0, next: 0 }; }
function adDue() {
  const ads = data.ads;
  if (!ads.enabled || !ads.items || !ads.items.length) return false;
  const s = adState();
  return !s.last || Date.now() - s.last >= (Number(ads.cooldownHours) || 12) * 3600 * 1000;
}

function showAd(href) {
  const ads = data.ads;
  const s = adState();
  const ad = ads.items[(s.next || 0) % ads.items.length];
  store.set(AD_KEY, { last: Date.now(), next: ((s.next || 0) + 1) % ads.items.length });

  $("ad-title").textContent = ad.title || "";
  $("ad-text").textContent = ad.text || "";
  const img = $("ad-image");
  if (ad.image) { img.src = ad.image; img.classList.remove("hidden"); } else img.classList.add("hidden");
  const open = $("ad-open");
  if (ad.url) { open.href = safeUrl(ad.url); open.classList.remove("hidden"); } else open.classList.add("hidden");

  const modal = $("ad-modal"), btn = $("ad-continue"), close = $("ad-close");
  modal.classList.remove("hidden");
  let left = Number(ads.skipSeconds) || 5;
  btn.disabled = true;
  btn.textContent = `بەردەوامبوون (${left})`;
  const timer = setInterval(() => {
    left--;
    if (left <= 0) { clearInterval(timer); btn.disabled = false; btn.textContent = "بەردەوامبوون"; }
    else btn.textContent = `بەردەوامبوون (${left})`;
  }, 1000);

  const done = () => { clearInterval(timer); modal.classList.add("hidden"); btn.onclick = close.onclick = null; };
  btn.onclick = () => { done(); window.open(href, "_blank", "noopener"); };
  close.onclick = done;
}

/* ---------- Firebase ---------- */
async function startFirebase() {
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("YOUR")) return;
  try {
    const V = "10.12.2";
    const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const { getFirestore, doc, onSnapshot } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    const db = getFirestore(initializeApp(firebaseConfig));
    onSnapshot(doc(db, "site", "main"), (snap) => {
      if (!snap.exists()) return;
      data = merge(snap.data());
      store.set(CACHE_KEY, snap.data());
      render();
    }, (err) => console.warn("Firebase:", err));
  } catch (err) { console.warn("Firebase failed:", err); }
}

const cached = store.get(CACHE_KEY);
if (cached) data = merge(cached);
render();
startFirebase();
