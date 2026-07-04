/* ============================================================
   ADMIN — Bintaro Property by Aizh
   Auth + CRUD listing + upload foto + kelola lead (Supabase)
   ============================================================ */

const cfg = window.SUPABASE_CFG || {};
const configured =
  cfg.url && cfg.anonKey &&
  cfg.url.indexOf("YOUR_SUPABASE") === -1 &&
  cfg.anonKey.indexOf("YOUR_SUPABASE") === -1;

if (!configured) {
  document.getElementById("loginError").textContent =
    "config.js belum diisi. Tempel Project URL & anon key dulu.";
}
const sb = configured ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
const BUCKET = "listing-photos";

const $ = (id) => document.getElementById(id);
function toast(msg) {
  const t = $("toast");
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- AUTH ---------- */
async function checkSession() {
  if (!sb) return;
  const { data } = await sb.auth.getSession();
  if (data.session) showApp();
}
checkSession();

$("loginBtn").addEventListener("click", login);
$("password").addEventListener("keydown", (e) => { if (e.key === "Enter") login(); });

async function login() {
  if (!sb) return;
  const email = $("email").value.trim();
  const password = $("password").value;
  $("loginError").textContent = "";
  $("loginBtn").disabled = true; $("loginBtn").textContent = "Memproses...";
  const { error } = await sb.auth.signInWithPassword({ email, password });
  $("loginBtn").disabled = false; $("loginBtn").textContent = "Masuk";
  if (error) { $("loginError").textContent = "Email atau kata sandi salah."; return; }
  showApp();
}

$("logoutBtn").addEventListener("click", async () => {
  await sb.auth.signOut();
  location.reload();
});

function showApp() {
  $("loginView").style.display = "none";
  $("appView").style.display = "block";
  loadListings();
  loadLeads();
}

/* ---------- TABS ---------- */
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const which = tab.dataset.tab;
    $("tabListings").style.display = which === "listings" ? "block" : "none";
    $("tabLeads").style.display = which === "leads" ? "block" : "none";
  });
});

/* ---------- LISTINGS ---------- */
const fmtNum = (n) => Number(n || 0).toLocaleString("id-ID");

async function loadListings() {
  const { data, error } = await sb.from("listings").select("*")
    .order("sort_order", { ascending: true }).order("created_at", { ascending: false });
  const wrap = $("listingsWrap");
  if (error) { wrap.innerHTML = `<div class="empty-admin">Gagal memuat: ${error.message}</div>`; return; }
  if (!data.length) { wrap.innerHTML = `<div class="empty-admin">Belum ada listing. Klik “Tambah Listing”.</div>`; return; }

  wrap.innerHTML = `<table class="admin-table"><thead><tr>
    <th>Judul</th><th>Status</th><th>Harga</th><th>Spesifikasi</th><th>Tampil</th><th>Aksi</th>
  </tr></thead><tbody>${data.map(rowListing).join("")}</tbody></table>`;

  wrap.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => openModal(data.find((x) => x.id === b.dataset.edit))));
  wrap.querySelectorAll("[data-del]").forEach((b) =>
    b.addEventListener("click", () => deleteListing(b.dataset.del)));
  wrap.querySelectorAll("[data-toggle]").forEach((b) =>
    b.addEventListener("click", () => togglePublish(b.dataset.toggle, b.dataset.pub === "true")));
}

function rowListing(x) {
  return `<tr>
    <td><strong>${x.title}</strong><br><span style="color:var(--taupe);font-size:0.8rem">${x.area}</span></td>
    <td><span class="pill-status pill-${x.status}">${x.status}</span></td>
    <td>${x.price_label || "Rp " + fmtNum(x.price)}</td>
    <td style="font-size:0.8rem;color:var(--ink-soft)">LT ${x.land_size} · LB ${x.building_size}<br>KT ${x.bedrooms} · KM ${x.bathrooms}</td>
    <td>${x.is_published ? "✅" : "🚫"}</td>
    <td><div class="row-actions">
      <button class="mini-btn" data-edit="${x.id}">Edit</button>
      <button class="mini-btn" data-toggle="${x.id}" data-pub="${x.is_published}">${x.is_published ? "Sembunyikan" : "Tampilkan"}</button>
      <button class="mini-btn danger" data-del="${x.id}">Hapus</button>
    </div></td>
  </tr>`;
}

async function togglePublish(id, current) {
  await sb.from("listings").update({ is_published: !current }).eq("id", id);
  toast(current ? "Listing disembunyikan" : "Listing ditampilkan");
  loadListings();
}

async function deleteListing(id) {
  if (!confirm("Hapus listing ini? Tindakan tidak bisa dibatalkan.")) return;
  const { error } = await sb.from("listings").delete().eq("id", id);
  if (error) { toast("Gagal hapus: " + error.message); return; }
  toast("Listing dihapus");
  loadListings();
}

/* ---------- MODAL ADD/EDIT ---------- */
let uploadedImages = []; // URL hasil upload pada sesi modal

function slugify(s) {
  return (s || "listing").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
}

$("addListingBtn").addEventListener("click", () => openModal(null));
$("cancelModal").addEventListener("click", closeModal);
$("saveListing").addEventListener("click", saveListing);
$("f_photos").addEventListener("change", handlePhotoUpload);

function openModal(item) {
  uploadedImages = item && Array.isArray(item.images) ? [...item.images] : [];
  $("modalTitle").textContent = item ? "Edit Listing" : "Tambah Listing";
  $("f_id").value = item ? item.id : "";
  $("f_title").value = item ? item.title : "";
  $("f_status").value = item ? item.status : "dijual";
  $("f_sektor").value = item ? item.sektor : "Bintaro";
  $("f_area").value = item ? item.area : "";
  $("f_tag").value = item && item.tag ? item.tag : "";
  $("f_price").value = item ? item.price : "";
  $("f_pricelabel").value = item ? item.price_label : "";
  $("f_lt").value = item ? item.land_size : "";
  $("f_lb").value = item ? item.building_size : "";
  $("f_kt").value = item ? item.bedrooms : "";
  $("f_km").value = item ? item.bathrooms : "";
  $("f_carport").value = item ? item.carport : "";
  $("f_desc").value = item ? item.description : "";
  $("f_fac").value = item && Array.isArray(item.facilities) ? item.facilities.join("\n") : "";
  $("f_published").value = item ? String(item.is_published) : "true";
  renderPhotoPreview();
  $("listingModal").classList.add("open");
}
function closeModal() { $("listingModal").classList.remove("open"); }

function renderPhotoPreview() {
  $("photoPreview").innerHTML = uploadedImages
    .map((u, i) => `<img src="${u}" title="${i === 0 ? "Cover" : ""}">`).join("");
}

async function handlePhotoUpload(e) {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  toast("Mengunggah foto...");
  for (const file of files) {
    const path = `${Date.now()}-${slugify(file.name)}`;
    const { error } = await sb.storage.from(BUCKET).upload(path, file, { upsert: false });
    if (error) { toast("Upload gagal: " + error.message); continue; }
    const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
    uploadedImages.push(data.publicUrl);
  }
  renderPhotoPreview();
  toast("Foto terunggah");
  e.target.value = "";
}

async function saveListing() {
  const title = $("f_title").value.trim();
  if (!title) { toast("Judul wajib diisi"); return; }
  const existingId = $("f_id").value;
  const status = $("f_status").value;
  const id = existingId || `${slugify(title)}-${status}-${Date.now().toString().slice(-5)}`;

  const facilities = $("f_fac").value.split("\n").map((s) => s.trim()).filter(Boolean);
  const payload = {
    id, title, status,
    sektor: $("f_sektor").value,
    area: $("f_area").value.trim(),
    tag: $("f_tag").value.trim() || null,
    price: Number(String($("f_price").value).replace(/[^\d]/g, "")) || 0,
    price_label: $("f_pricelabel").value.trim(),
    land_size: Number($("f_lt").value) || 0,
    building_size: Number($("f_lb").value) || 0,
    bedrooms: Number($("f_kt").value) || 0,
    bathrooms: Number($("f_km").value) || 0,
    carport: Number($("f_carport").value) || 0,
    description: $("f_desc").value.trim(),
    facilities,
    images: uploadedImages,
    cover: uploadedImages[0] || "placeholder.jpg",
    is_published: $("f_published").value === "true",
    maps_query: $("f_area").value.trim()
  };

  $("saveListing").disabled = true; $("saveListing").textContent = "Menyimpan...";
  let res;
  if (existingId) res = await sb.from("listings").update(payload).eq("id", existingId);
  else res = await sb.from("listings").insert(payload);
  $("saveListing").disabled = false; $("saveListing").textContent = "Simpan";

  if (res.error) { toast("Gagal simpan: " + res.error.message); return; }
  toast(existingId ? "Listing diperbarui" : "Listing ditambahkan");
  closeModal();
  loadListings();
}

/* ---------- LEADS ---------- */
async function loadLeads() {
  const { data, error } = await sb.from("leads").select("*").order("created_at", { ascending: false });
  const wrap = $("leadsWrap");
  if (error) { wrap.innerHTML = `<div class="empty-admin">Gagal memuat: ${error.message}</div>`; return; }

  const baru = data.filter((l) => l.status === "baru").length;
  const badge = $("leadCount");
  if (baru > 0) { badge.style.display = "inline-block"; badge.textContent = baru; }
  else badge.style.display = "none";

  if (!data.length) { wrap.innerHTML = `<div class="empty-admin">Belum ada lead masuk.</div>`; return; }

  wrap.innerHTML = `<table class="admin-table"><thead><tr>
    <th>Tanggal</th><th>Nama</th><th>No. WA</th><th>Minat</th><th>Pesan</th><th>Status</th><th>Aksi</th>
  </tr></thead><tbody>${data.map(rowLead).join("")}</tbody></table>`;

  wrap.querySelectorAll(".lead-status").forEach((sel) =>
    sel.addEventListener("change", () => updateLeadStatus(sel.dataset.id, sel.value)));
  wrap.querySelectorAll("[data-delLead]").forEach((b) =>
    b.addEventListener("click", () => deleteLead(b.dataset.dellead || b.getAttribute("data-delLead"))));
}

function rowLead(l) {
  const d = new Date(l.created_at);
  const tgl = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }) + " " +
              d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const waNum = String(l.phone || "").replace(/[^\d]/g, "").replace(/^0/, "62");
  const waText = encodeURIComponent(`Halo ${l.name}, terima kasih sudah menghubungi Bintaro Property by Aizh.`);
  const opts = ["baru", "dihubungi", "closing", "batal"]
    .map((s) => `<option value="${s}" ${l.status === s ? "selected" : ""}>${s}</option>`).join("");
  return `<tr>
    <td style="white-space:nowrap;font-size:0.82rem">${tgl}</td>
    <td><strong>${l.name}</strong></td>
    <td>${l.phone || "-"}</td>
    <td>${l.intent || "-"}${l.listing_title ? `<br><span style="color:var(--taupe);font-size:0.78rem">${l.listing_title}</span>` : ""}</td>
    <td style="max-width:200px;font-size:0.82rem;color:var(--ink-soft)">${l.message || "-"}</td>
    <td><select class="lead-status" data-id="${l.id}">${opts}</select></td>
    <td><div class="row-actions">
      ${waNum ? `<a class="mini-btn wa" href="https://wa.me/${waNum}?text=${waText}" target="_blank" rel="noopener">WA</a>` : ""}
      <button class="mini-btn danger" data-delLead="${l.id}">Hapus</button>
    </div></td>
  </tr>`;
}

async function updateLeadStatus(id, status) {
  await sb.from("leads").update({ status }).eq("id", id);
  toast("Status lead diperbarui");
  loadLeads();
}
async function deleteLead(id) {
  if (!confirm("Hapus lead ini?")) return;
  await sb.from("leads").delete().eq("id", id);
  toast("Lead dihapus");
  loadLeads();
}
