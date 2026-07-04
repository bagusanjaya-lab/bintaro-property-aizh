/* ============================================================
   BINTARO PROPERTY BY AIZH — Core JS
   - Load listings.json
   - Render cards (home featured + listing grid)
   - Filter logic
   - Mobile nav toggle
   - Detail page renderer
   ============================================================ */

const WA_NUMBER = "6285241634545"; // dari bio IG: 0852-4163-4545

function formatIDR(num) {
  return "Rp " + num.toLocaleString("id-ID");
}

function waLink(listingTitle) {
  const msg = listingTitle
    ? `Halo Aizh, saya tertarik dengan properti "${listingTitle}". Boleh minta info lebih lanjut?`
    : `Halo Aizh, saya tertarik dengan properti di Bintaro & sekitarnya. Boleh dibantu?`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

async function loadListings() {
  // 1) Coba dari Supabase bila sudah dikonfigurasi.
  if (window.SB_READY && window.sb) {
    try {
      const { data, error } = await window.sb
        .from("listings")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (Array.isArray(data)) return data.map(window.mapListingRow);
    } catch (e) {
      console.warn("Supabase gagal, memakai data lokal:", e.message);
    }
  }
  // 2) Data inline (works via file://).
  if (Array.isArray(window.LISTINGS)) return window.LISTINGS;
  // 3) Fallback terakhir: fetch JSON.
  try {
    const res = await fetch("listings/listings.json");
    if (!res.ok) throw new Error("Gagal memuat data listing");
    return await res.json();
  } catch (e) {
    console.error(e);
    return [];
  }
}

// Foto bisa berupa URL penuh (dari Supabase Storage) atau nama file lokal.
function imgSrc(name) {
  if (!name) return "images/placeholder.jpg";
  if (/^https?:\/\//.test(name)) return name;
  return "images/" + name;
}

/* SVG icons for listing specs */
const SPEC_ICONS = {
  lt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h18v18H3z"/><path d="M3 9h18M9 3v18" stroke-dasharray="2 2"/></svg>',
  lb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 11 12 5l8 6"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/></svg>',
  kt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 18v-6a2 2 0 0 1 2-2h10a3 3 0 0 1 3 3v5"/><path d="M3 14h18"/><path d="M3 18v2M21 16v4"/><path d="M7 10V8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/></svg>',
  km: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12V6a2 2 0 0 1 2-2 2 2 0 0 1 2 2"/><path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M7 19l-1 2M17 19l1 2"/></svg>',
};

function specRow(item) {
  return `
    <div class="card-specs">
      <span class="spec"><span class="spec-ic">${SPEC_ICONS.lt}</span><span class="spec-txt"><b>LT</b> ${item.landSize}m²</span></span>
      <span class="spec"><span class="spec-ic">${SPEC_ICONS.lb}</span><span class="spec-txt"><b>LB</b> ${item.buildingSize}m²</span></span>
      <span class="spec"><span class="spec-ic">${SPEC_ICONS.kt}</span><span class="spec-txt"><b>KT</b> ${item.bedrooms}</span></span>
      <span class="spec"><span class="spec-ic">${SPEC_ICONS.km}</span><span class="spec-txt"><b>KM</b> ${item.bathrooms}</span></span>
    </div>`;
}

function cardTemplate(item) {
  const statusLabel = item.status === "dijual" ? "Dijual" : "Disewa";
  return `
    <a class="card" href="detail.html?id=${item.id}">
      <div class="card-media">
        <img src="${imgSrc(item.cover)}" alt="${item.title}" loading="lazy"
             onerror="this.src='images/placeholder.jpg'">
        ${item.tag ? `<span class="card-tag">${item.tag}</span>` : ""}
        <span class="card-status">${statusLabel}</span>
        <span class="card-price-tag">${item.priceLabel}</span>
      </div>
      <div class="card-body">
        <div class="card-title">${item.title}</div>
        <div class="card-loc">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${item.area}
        </div>
        ${specRow(item)}
        <div class="card-agent">Aizh · 0852-4163-4545</div>
      </div>
    </a>
  `;
}

function renderGrid(container, items) {
  if (!container) return;
  if (!items.length) {
    container.innerHTML = `<div class="empty-state"><h3>Belum ada properti yang cocok</h3><p>Coba ubah filter pencarian, atau hubungi Aizh langsung untuk rekomendasi.</p></div>`;
    return;
  }
  container.innerHTML = items.map(cardTemplate).join("");
}

function applyFilters(listings, filters) {
  return listings.filter((item) => {
    if (filters.status && filters.status !== "all" && item.status !== filters.status) return false;
    if (filters.sektor && filters.sektor !== "all" && item.sektor !== filters.sektor) return false;
    if (filters.maxPrice && item.price > Number(filters.maxPrice)) return false;
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase();
      const haystack = `${item.title} ${item.area}`.toLowerCase();
      if (!haystack.includes(kw)) return false;
    }
    return true;
  });
}

/* ---------- Mobile nav ---------- */
function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => links.classList.toggle("open"));
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => links.classList.remove("open"))
  );
}

/* ---------- Floating WA link wiring ---------- */
function initFloatWA() {
  const btn = document.querySelector(".float-wa");
  if (btn) btn.href = waLink();
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initFloatWA();
});
