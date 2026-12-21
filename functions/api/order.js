// Cloudflare Pages Function: POST /api/order
// Env vars (Cloudflare dashboard > Settings > Variables):
//   SHEET_WEBHOOK_URL  = Google Apps Script web app URL
//   SHEET_SECRET       = same secret as in apps-script.gs
// Prices live here on the server: the browser never decides the price.
const PRICES = {"deodorant": {"1": 249, "2": 349, "3": 449}, "anti-transpirant": {"1": 249, "2": 349, "3": 449}, "foots-deodorizer": {"1": 249, "2": 349, "3": 449}, "fresh-breath": {"1": 199, "2": 299}, "mint-mouth": {"1": 199, "2": 299}, "acne-corps": {"1": 199, "2": 299}, "anti-douleur": {"1": 199, "2": 299}, "anti-friction": {"1": 199, "2": 299}, "pack-pack-fresh-360": {"1": 399, "2": 699}};

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  if (b.website) return json({ ok: true }); // honeypot: bots fill the hidden field
  const phone = String(b.phone || "").replace(/[\s.-]/g, "").replace(/^(\+212|00212)/, "0");
  const qty = parseInt(b.qty, 10);
  const sku = String(b.sku || "");
  const price = PRICES[sku] && PRICES[sku][String(qty)];
  if (!/^0[5-7]\d{8}$/.test(phone) || !price || String(b.name || "").trim().length < 3 || String(b.address || "").trim().length < 3)
    return json({ ok: false, error: "invalid" }, 400);
  // strip line breaks, and stop Google Sheets from reading a value as a formula (=, +, -, @)
  const clean = (s, n) => String(s || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n).replace(/^[=+\-@]+/, "");
  const row = {
    secret: env.SHEET_SECRET,
    full_name: clean(b.name, 80),
    phone,
    address: clean(b.city, 40) + " - " + clean(b.address, 160),
    sku,
    qte: qty,
    price,
    note: "src:" + clean(b.source, 20) + " " + clean(b.page, 80),
    delivery_note: "",
  };
  const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row), redirect: "follow" });
  if (!r.ok) return json({ ok: false, error: "sheet" }, 502);
  return json({ ok: true });
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
