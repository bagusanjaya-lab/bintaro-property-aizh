/* ============================================================
   SUPABASE CLIENT (frontend publik)
   Membuat klien hanya jika config sudah diisi. Jika belum,
   window.sb tetap null dan website memakai data lokal.
   Muat file ini SETELAH config.js dan SETELAH script CDN supabase.
   ============================================================ */
(function () {
  const cfg = window.SUPABASE_CFG || {};
  const ready =
    cfg.url &&
    cfg.anonKey &&
    cfg.url.indexOf("YOUR_SUPABASE") === -1 &&
    cfg.anonKey.indexOf("YOUR_SUPABASE") === -1 &&
    window.supabase &&
    typeof window.supabase.createClient === "function";

  window.sb = ready ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  window.SB_READY = !!ready;

  // Ubah baris listing dari DB (snake_case) -> bentuk yang dipakai website (camelCase)
  window.mapListingRow = function (r) {
    return {
      id: r.id,
      title: r.title,
      status: r.status,
      area: r.area,
      sektor: r.sektor,
      price: Number(r.price) || 0,
      priceLabel: r.price_label || "",
      landSize: r.land_size || 0,
      buildingSize: r.building_size || 0,
      bedrooms: r.bedrooms || 0,
      bathrooms: r.bathrooms || 0,
      carport: r.carport || 0,
      tag: r.tag || null,
      cover: r.cover || "placeholder.jpg",
      images: Array.isArray(r.images) ? r.images : [],
      description: r.description || "",
      facilities: Array.isArray(r.facilities) ? r.facilities : [],
      mapsQuery: r.maps_query || ""
    };
  };
})();
