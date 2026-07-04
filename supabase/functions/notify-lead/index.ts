// notify-lead — kirim Email (Resend) + WhatsApp (Fonnte) saat ada lead baru.
// Dipicu oleh Database Webhook pada INSERT tabel "leads".
// Secrets: RESEND_API_KEY, RESEND_FROM, NOTIFY_EMAIL, FONNTE_TOKEN, NOTIFY_WA (semua opsional).
Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const lead = body.record || body.lead || body;
    if (!lead || !lead.name) {
      return new Response(JSON.stringify({ ok: false, error: "no lead data" }), {
        status: 400, headers: { "Content-Type": "application/json" },
      });
    }

    const lines = [
      "🔔 LEAD BARU — Bintaro Property by Aizh", "",
      `Nama   : ${lead.name || "-"}`,
      `No. WA : ${lead.phone || "-"}`,
      `Minat  : ${lead.intent || "-"}`,
      lead.listing_title ? `Listing: ${lead.listing_title}` : null,
      `Pesan  : ${lead.message || "-"}`,
      `Sumber : ${lead.source || "website"}`,
    ].filter(Boolean);
    const text = lines.join("\n");
    const results = {};

    // EMAIL (Resend)
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const NOTIFY_EMAIL = Deno.env.get("NOTIFY_EMAIL");
    const RESEND_FROM = Deno.env.get("RESEND_FROM");
    if (RESEND_API_KEY && NOTIFY_EMAIL && RESEND_FROM) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: RESEND_FROM, to: [NOTIFY_EMAIL],
          subject: `Lead baru: ${lead.name} (${lead.intent || "Konsultasi"})`,
          text,
        }),
      });
      results.email = r.ok ? "sent" : `error ${r.status}`;
    }

    // WHATSAPP (Fonnte)
    const FONNTE_TOKEN = Deno.env.get("FONNTE_TOKEN");
    const NOTIFY_WA = Deno.env.get("NOTIFY_WA");
    if (FONNTE_TOKEN && NOTIFY_WA) {
      const form = new FormData();
      form.append("target", NOTIFY_WA);
      form.append("message", text);
      const w = await fetch("https://api.fonnte.com/send", {
        method: "POST", headers: { Authorization: FONNTE_TOKEN }, body: form,
      });
      results.whatsapp = w.ok ? "sent" : `error ${w.status}`;
    }

    return new Response(JSON.stringify({ ok: true, results }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
});
