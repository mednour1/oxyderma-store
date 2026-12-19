// Cloudflare Pages Function: POST /api/order
// Env vars (Cloudflare dashboard > Settings > Variables):
//   SHEET_WEBHOOK_URL  = Google Apps Script web app URL
//   SHEET_SECRET       = same secret as in apps-script.gs
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  if (b.website) return json({ ok: true }); // honeypot: bots fill the hidden field
  const phone = String(b.phone || "").replace(/[\s.-]/g, "").replace(/^(\+212|00212)/, "0");
  const qty = parseInt(b.qty, 10);
  if (!/^0[5-7]\d{8}$/.test(phone) || !b.sku || !(qty >= 1 && qty <= 10) || String(b.name || "").trim().length < 3)
    return json({ ok: false, error: "invalid" }, 400);
  const clean = (s, n) => String(s || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
  const row = {
    secret: env.SHEET_SECRET,
    full_name: clean(b.name, 80),
    phone,
    address: clean(b.city, 40) + " - " + clean(b.address, 160),
    sku: clean(b.sku, 60),
    qte: qty,
    price: Number(b.price) || 0,
    note: "src:" + clean(b.source, 20) + " " + clean(b.page, 80),
    delivery_note: "",
  };
  const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row), redirect: "follow" });
  if (!r.ok) return json({ ok: false, error: "sheet" }, 502);
  return json({ ok: true });
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
