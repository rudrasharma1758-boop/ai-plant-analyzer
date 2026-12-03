// AI Plant Analyzer: Capture -> Analyse -> Review -> Decide (+ online identification)
const MIN_CONF = 0.6;            // below this: "insufficient confidence"
const STORE_KEY = "aiplantanalyzer.saved.v1";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let model = null;
let labels = [];
let current = null;          // { matches, raw, thumb, selected }
let lastFile = null;         // last photo, used for online identification
let lastKingdom = "plant";   // "plant" or "fungi", decided by our own model
let selectedKind = "auto";   // chosen with the photo type buttons
let onlineItems = [];        // online matches currently on screen

// ---------- model ----------
async function loadModel() {
  try {
    model = await tf.loadLayersModel("model/model.json");
    labels = await (await fetch("model/labels.json")).json();
    $("modelStatus").textContent = "Model ready. Choose a photo to begin.";
  } catch (e) {
    console.error(e);
    $("modelStatus").textContent = "Could not load the model. Run python server.py in this folder and check the model/ folder.";
  }
}

async function classify(img, k = 5) {
  const probs = tf.tidy(() => {
    const x = tf.browser.fromPixels(img)
      .resizeBilinear([224, 224])
      .toFloat()
      .div(127.5).sub(1)          // same as MobileNetV2 preprocess_input
      .expandDims(0);
    return model.predict(x);
  });
  const data = await probs.data();
  probs.dispose();
  return Array.from(data)
    .map((p, i) => ({ className: labels[i], probability: p }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, k);
}

function matchSpecies(preds) {
  const out = [];
  for (const p of preds) {
    if (p.className.startsWith("other_")) continue;   // model says "not one of my species"
    const sp = SPECIES.find((s) => s.id === p.className);
    if (sp) out.push({ sp, prob: p.probability });
  }
  return out;
}

// ---------- capture & analyse ----------
function handleFile(file) {
  if (!file) return;
  lastFile = file;
  const url = URL.createObjectURL(file);
  const img = $("previewImg");
  img.onload = () => analyse(img);
  img.src = url;
  $("preview").hidden = false;
  $("result").innerHTML = '<p class="muted">Analysing…</p>';
}

function makeThumb(img) {
  const c = document.createElement("canvas");
  const r = 240 / Math.max(img.naturalWidth, img.naturalHeight);
  c.width = Math.round(img.naturalWidth * Math.min(r, 1));
  c.height = Math.round(img.naturalHeight * Math.min(r, 1));
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}

async function analyse(img) {
  if (!model) { $("result").innerHTML = '<p class="muted">Model is still loading, try again in a moment.</p>'; return; }
  const preds = await classify(img, 5);
  const fungiIds = new Set(SPECIES.filter((s) => s.group === "Mushroom").map((s) => s.id).concat("other_fungi"));
  lastKingdom = fungiIds.has(preds[0].className) ? "fungi" : "plant";
  const topIsOther = preds[0].className.startsWith("other_");
  const matches = topIsOther ? [] : matchSpecies(preds).filter((m) => m.prob >= MIN_CONF);
  current = { matches, raw: preds.slice(0, 3), thumb: makeThumb(img), selected: 0 };
  renderResult();
}

// ---------- review ----------
function renderResult() {
  const { matches, raw, selected } = current;
  const box = $("result");
  if (!matches.length) {
    box.innerHTML = `
      <div class="note"><b>Insufficient confidence / not in supported classes.</b>
      The model could not match this photo to a species record. Try a clearer, closer photo with good light showing key features (flower, leaves, fruit, cap and stem).</div>
      <p class="muted">Closest model guesses (low confidence, not species records): ${raw.map((r) => esc(r.className) + " " + Math.round(r.probability * 100) + "%").join(" · ")}</p>
      <div class="row"><button class="btn" id="onlineBtn">Identify online + more info</button><button class="btn ghost" id="retry">Retry with another photo</button></div>`;
    $("onlineBtn").onclick = identifyOnline;
    $("retry").onclick = () => $("camInput").click();
    return;
  }
  const cands = matches.map((m, i) => `
    <div class="cand ${i === selected ? "active" : ""}" data-i="${i}">
      <div style="flex:1">${esc(m.sp.name)}<div class="bar"><i style="width:${Math.round(m.prob * 100)}%"></i></div></div>
      <div>${Math.round(m.prob * 100)}%</div>
    </div>`).join("");
  box.innerHTML = `<h3>Possible matches</h3><div>${cands}</div><div id="cardBox"></div>`;
  box.querySelectorAll(".cand").forEach((el) => (el.onclick = () => { current.selected = +el.dataset.i; renderResult(); }));
  $("cardBox").innerHTML = cardHTML(matches[selected].sp, matches[selected].prob, true);
  $("saveBtn").onclick = saveCurrent;
  $("discardBtn").onclick = () => { current = null; $("result").innerHTML = '<p class="muted">Discarded. Nothing was saved.</p>'; $("preview").hidden = true; };
  $("retryBtn").onclick = () => $("camInput").click();
  $("onlineBtn").onclick = identifyOnline;
}

function cardHTML(sp, prob, withActions) {
  return `
  <div class="card">
    <span class="badge">${esc(sp.group)}</span>
    <h3>${esc(sp.name)}</h3>
    <div class="sci">${esc(sp.scientific)}</div>
    <div class="caution">⚠️ <b>Candidate match, not a definitive identification.</b> ${esc(sp.caution)}${prob != null ? ` Model confidence ${Math.round(prob * 100)}% does not prove an organism is harmless.` : ""}</div>
    ${sp.group === "Mushroom" ? '<div class="alert">☠️ <b>Mushroom warning:</b> this is a genus-level match only, not a species. Many edible and deadly mushrooms look alike. Never eat a wild mushroom based on this app.</div>' : ""}
    <dl>
      <dt>Features</dt><dd>${esc(sp.features)}</dd>
      <dt>Habitat</dt><dd>${esc(sp.habitat)}</dd>
      <dt>Seasonality</dt><dd>${esc(sp.season)}</dd>
      <dt>Notes</dt><dd>${esc(sp.notes)}</dd>
    </dl>
    <div class="src">Source: ${esc(sp.source)}</div>
    ${withActions ? `<div class="row"><button class="btn" id="saveBtn">Save to my collection</button><button class="btn ghost" id="onlineBtn">Identify online + more info</button><button class="btn ghost" id="retryBtn">Retry</button><button class="btn danger" id="discardBtn">Discard</button></div>` : ""}
  </div>`;
}

// ---------- online identification (plants: Pl@ntNet, mushrooms: mushroom service, info: Wikipedia) ----------
async function toJpeg(file) {
  const bmp = await createImageBitmap(file);
  const c = document.createElement("canvas");
  const s = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.9));
}

async function callPlantnet(jpg) {
  let r, text = "";
  for (const organ of ["auto", "leaf", "flower", "fruit"]) {
    const fd = new FormData();
    fd.append("images", jpg, "photo.jpg");
    fd.append("organs", organ);
    r = await fetch("/plantnet", { method: "POST", body: fd });
    text = await r.text();
    if (r.status !== 400) break;
  }
  if (r.status === 404) return [];
  if (!r.ok) throw new Error("Plant service HTTP " + r.status + ": " + text.slice(0, 200));
  return (JSON.parse(text).results || []).filter((t) => t.score >= 0.2).slice(0, 3).map((t) => ({
    kind: "plant", name: t.species.scientificNameWithoutAuthor,
    commons: (t.species.commonNames || []).slice(0, 3), pct: Math.round(t.score * 100) }));
}

async function callMushroom(jpg) {
  const r = await fetch("/mushroom", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: jpg });
  const text = await r.text();
  if (!r.ok) throw new Error("Mushroom service HTTP " + r.status + ": " + text.slice(0, 200));
  const d = JSON.parse(text).result || {};
  if (d.is_mushroom && d.is_mushroom.probability < 0.5) return [];
  const sug = (d.classification && d.classification.suggestions) || [];
  return sug.filter((s) => s.probability >= 0.1).slice(0, 3).map((s) => ({
    kind: "mushroom", name: s.name,
    commons: ((s.details && s.details.common_names) || []).slice(0, 3), pct: Math.round(s.probability * 100) }));
}

// ---- background information from Wikipedia (full article, split into sections) ----
const RISK_RE = /toxic|poison|symptom|safety|hazard|danger|side.?effect|adverse|allerg|look-?alike|similar|confus|caution|risk/i;
const USE_RE = /edib|culinar|cuisine|food|cook|nutrition|^uses?$|medic|health|pharmac|traditional|folk|cultivation/i;
const FOOD_RE = /prized|delicac|culinary|gourmet|tasty|delicious|flavou?r|recipe|saut[eé]|fried|grill/i;

function stripFood(t) {
  return t.split(/(?<=[.!?])\s+/).filter((s) => !FOOD_RE.test(s)).join(" ");
}

function clip(t, n = 600) {
  t = t.replace(/\n{2,}/g, "\n").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(".\n"));
  return end > 200 ? cut.slice(0, end + 1) : cut + "…";
}

async function wikiFull(title) {
  try {
    const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
      "&prop=extracts|pageimages|info&inprop=url&explaintext=1&piprop=thumbnail&pithumbsize=320&titles=" + encodeURIComponent(title);
    const r = await fetch(url);
    if (!r.ok) return null;
    const j = await r.json();
    const page = Object.values((j.query && j.query.pages) || {})[0];
    if (!page || page.missing !== undefined || !page.extract) return null;
    if (/may refer to|disambiguation/i.test(page.extract.slice(0, 300))) return null;
    const secs = {};
    let cur = "Intro";
    secs[cur] = "";
    for (const line of page.extract.split("\n")) {
      const m = line.match(/^(=+)\s*(.+?)\s*\1\s*$/);
      if (m) { cur = m[2]; secs[cur] = secs[cur] || ""; } else secs[cur] += line + "\n";
    }
    return { page, secs };
  } catch { return null; }
}

function buildInfo(w, kind) {
  const isMush = kind === "mushroom";
  const clean = (t) => (isMush ? stripFood(t) : t);
  const intro = clip(clean(w.secs.Intro || ""), 450);
  const risk = [], uses = [];
  for (const [h, t] of Object.entries(w.secs)) {
    if (h === "Intro" || t.trim().length < 40) continue;
    if (RISK_RE.test(h)) risk.push([h, clip(clean(t))]);
    else if (!isMush && USE_RE.test(h)) uses.push([h, clip(t)]);
  }
  const riskText = Object.entries(w.secs).filter(([h]) => h === "Intro" || RISK_RE.test(h)).map(([, t]) => t).join(" ");
  return {
    intro, risk: risk.slice(0, 2), uses: uses.slice(0, 2),
    toxic: /poisonous|toxic|deadly|fatal|lethal/i.test(riskText),
    url: w.page.fullurl, thumb: w.page.thumbnail && w.page.thumbnail.source,
  };
}

function infoHTML(info, kind) {
  const isMush = kind === "mushroom";
  const banner = isMush
    ? `<div class="alert">☠️ <b>Treat every wild mushroom as potentially deadly.</b> Do not eat or taste it. Wash your hands after touching it. If anyone has eaten a wild mushroom, call emergency services (112 in India) or a poison information centre immediately and keep a sample.</div>`
    : (info && info.toxic ? `<div class="alert">⚠️ <b>Reported as toxic or poisonous in parts or when misused.</b> Read the hazards below before touching or eating it.</div>` : "");
  if (!info) return banner + '<div class="src">No further background found for this name.</div>';
  const blocks = (arr) => arr.map(([h, t]) => `<p><i>${esc(h)}:</i> ${esc(t)}</p>`).join("");
  return `${banner}
    ${info.thumb ? `<img src="${esc(info.thumb)}" alt="" style="max-width:180px;border-radius:8px;display:block;margin:8px 0">` : ""}
    ${info.intro ? `<div class="infoblock"><b>What it is</b><p>${esc(info.intro)}</p></div>` : ""}
    ${info.risk.length ? `<div class="infoblock"><b>Hazards, side effects and look-alikes</b>${blocks(info.risk)}</div>` : ""}
    ${!isMush && info.uses.length ? `<div class="infoblock"><b>Uses and preparation</b>${blocks(info.uses)}</div>` : ""}
    ${isMush ? `<div class="infoblock"><b>Edibility</b><p>Not shown on purpose. A photo cannot tell an edible mushroom from a deadly look-alike, and cooking advice from an app has caused poisonings. Ask a qualified local expert.</p></div>` : ""}
    <div class="src">Background text from Wikipedia (CC BY-SA)${info.url ? ` · <a href="${esc(info.url)}" target="_blank" rel="noopener">source</a>` : ""}</div>`;
}

async function onlineCards(items) {
  const infos = await Promise.all(items.map(async (it) => {
    const w = (await wikiFull(it.name)) || (it.commons[0] ? await wikiFull(it.commons[0]) : null);
    return w ? buildInfo(w, it.kind) : null;
  }));
  onlineItems = items.map((it, i) => {
    const warn = it.kind === "mushroom"
      ? "Mushroom identification from a photo is unreliable and a wrong answer can be fatal. Never eat a wild mushroom based on an app."
      : "Never eat or use a wild plant based on an app result.";
    const body = `
      <span class="badge">${it.kind === "mushroom" ? "Mushroom (online)" : "Plant (online)"}</span>
      <h3>${esc(it.name)}</h3>
      <div class="sci">${esc(it.commons.join(", ") || "no common name listed")}</div>
      <div class="caution">⚠️ <b>Candidate match, not a definitive identification.</b> Score ${it.pct}%. ${warn}</div>
      ${infoHTML(infos[i], it.kind)}`;
    return { ...it, html: `<div class="card">${body}</div>`, body };
  });
  return onlineItems.map((it, i) => `<div class="card">${it.body}
      <div class="row"><button class="btn" data-savonline="${i}">✔ This is correct: save to my collection</button></div></div>`).join("");
}

async function identifyOnline() {
  if (!lastFile) { $("result").innerHTML = '<div class="note">No photo selected. Upload a photo first.</div>'; return; }
  const box = $("result");
  const kind = selectedKind === "auto" ? lastKingdom : selectedKind;
  const first = kind === "fungi" ? "mushroom" : "plant";
  // manual choice: call only that service. Auto: try the other one if the first finds nothing.
  const order = selectedKind !== "auto" ? [first] : (first === "mushroom" ? ["mushroom", "plant"] : ["plant", "mushroom"]);
  box.innerHTML = `<p class="muted">Searching the ${first} database online…</p>`;
  try {
    const jpg = await toJpeg(lastFile);
    for (const route of order) {
      const items = route === "plant" ? await callPlantnet(jpg) : await callMushroom(jpg);
      if (items.length) {
        box.innerHTML = `<h3>Online matches (${route === "plant" ? "Pl@ntNet" : "mushroom service"})</h3><p class="muted">Pick the one that looks right and save it.</p>` + await onlineCards(items);
        box.querySelectorAll("[data-savonline]").forEach((b) => (b.onclick = () => saveOnline(+b.dataset.savonline)));
        return;
      }
    }
    box.innerHTML = '<div class="note"><b>No reliable match found online.</b> Try a clearer, closer photo. If this is a mushroom, do not eat or handle it based on any app. Ask a qualified local expert.</div>';
  } catch (e) {
    console.error(e);
    box.innerHTML = `<div class="note"><b>Online search failed.</b> ${esc(String(e))}</div>`;
  }
}

// ---------- decide: user-controlled saving ----------
const getSaved = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; } };
const setSaved = (a) => localStorage.setItem(STORE_KEY, JSON.stringify(a));

function saveCurrent() {
  const m = current.matches[current.selected];
  const list = getSaved();
  list.unshift({ id: Date.now(), speciesId: m.sp.id, confidence: m.prob, thumb: current.thumb, date: new Date().toISOString() });
  setSaved(list);
  renderSaved();
  $("result").innerHTML = '<p class="muted">Saved to your collection ✔ (you can delete it any time).</p>';
  $("preview").hidden = true;
  current = null;
}

function saveOnline(i) {
  const it = onlineItems[i];
  if (!it) return;
  let thumb = "";
  try { thumb = makeThumb($("previewImg")); } catch (e) { console.error(e); }
  const list = getSaved();
  list.unshift({ id: Date.now(), online: true, name: it.name, kind: it.kind, pct: it.pct, thumb, date: new Date().toISOString(), html: it.html });
  try { setSaved(list); } catch (e) { $("result").innerHTML = '<div class="note">Could not save: browser storage is full. Delete some saved cards.</div>'; return; }
  renderSaved();
  $("result").innerHTML = '<p class="muted">Saved to your collection ✔ (you can delete it any time).</p>';
  $("preview").hidden = true;
}

function renderSaved() {
  const list = getSaved();
  const el = $("saved");
  if (!list.length) { el.innerHTML = '<p class="muted">Nothing saved yet.</p>'; return; }
  el.innerHTML = list.map((it) => {
    const sp = it.online ? null : SPECIES.find((s) => s.id === it.speciesId);
    const title = it.online ? it.name : (sp ? sp.name : it.speciesId);
    const pct = it.online ? it.pct : Math.round(it.confidence * 100);
    return `<div class="mini"><img src="${esc(it.thumb)}" alt=""><h4>${esc(title)}</h4>
      <small>${new Date(it.date).toLocaleString()} · ${pct}%${it.online ? " · online" : ""}</small>
      <div class="row"><button class="btn ghost" data-view="${it.id}">View</button><button class="btn danger" data-del="${it.id}">Delete</button></div></div>`;
  }).join("");
  el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { setSaved(getSaved().filter((x) => x.id !== +b.dataset.del)); renderSaved(); }));
  el.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => {
    const it = getSaved().find((x) => x.id === +b.dataset.view);
    $("preview").hidden = true;
    const card = it.online ? it.html : cardHTML(SPECIES.find((s) => s.id === it.speciesId), it.confidence, false);
    $("result").innerHTML = `<h3>Saved card</h3><img src="${esc(it.thumb)}" style="max-width:240px;border-radius:10px">${card}`;
    location.hash = "identify";
  }));
}

// ---------- init ----------
$("camInput").onchange = (e) => handleFile(e.target.files[0]);
$("galInput").onchange = (e) => handleFile(e.target.files[0]);
document.querySelectorAll(".kind").forEach((b) => (b.onclick = () => {
  selectedKind = b.dataset.kind;
  document.querySelectorAll(".kind").forEach((x) => x.classList.toggle("active", x === b));
}));
renderSaved();
loadModel();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(console.error);