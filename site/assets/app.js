{
// ---------- Pixels (IDs go in assets/config.js) ----------
const C = window.OXY_CONFIG || {};
function px(event, data) {
  try { if (window.fbq) fbq('track', event, data); } catch (e) {}
  try { if (window.ttq) ttq.track(event === 'Purchase' ? 'PlaceAnOrder' : event, data); } catch (e) {}
  try { if (window.pintrk) pintrk('track', event === 'Purchase' ? 'checkout' : event.toLowerCase(), data); } catch (e) {}
}

// ---------- Gallery ----------
const main = document.querySelector('.gal .main img');
document.querySelectorAll('.thumbs button').forEach(b => b.addEventListener('click', () => {
  if (main) main.src = b.dataset.src;
  document.querySelectorAll('.thumbs button').forEach(x => x.setAttribute('aria-current', x === b));
}));

// ---------- Order form ----------
const form = document.querySelector('form.order');
if (form) {
  const P = JSON.parse(form.dataset.product);
  px('ViewContent', { content_ids: [P.sku], content_type: 'product', value: P.offers[0].price, currency: 'MAD' });

  const totalEl = form.querySelector('.total b');
  const stickyPrice = document.querySelector('.sticky b');
  const offer = () => P.offers[+form.querySelector('input[name=offer]:checked').value];
  const upd = () => { const o = offer(); totalEl.textContent = o.price + ' درهم'; if (stickyPrice) stickyPrice.textContent = o.price + ' DH'; };
  form.addEventListener('change', e => { if (e.target.name === 'offer') upd(); });
  upd();

  const rules = {
    name: v => v.trim().length >= 3 || 'كتب السمية الكاملة',
    phone: v => /^0[5-7]\d{8}$/.test(v.replace(/[\s.-]/g, '').replace(/^(\+212|00212)/, '0')) || 'رقم الهاتف خاصو يكون 10 أرقام، بحال 06XXXXXXXX',
    city: v => v.trim().length >= 2 || 'كتب المدينة',
    address: v => v.trim().length >= 4 || 'كتب العنوان',
  };
  const check = el => {
    const r = rules[el.name] ? rules[el.name](el.value) : true;
    const err = el.parentElement.querySelector('.err');
    el.setAttribute('aria-invalid', r !== true);
    if (err) err.textContent = r === true ? '' : r;
    return r === true;
  };
  form.querySelectorAll('input[name]').forEach(el => el.addEventListener('blur', () => el.value && check(el)));

  let started = false;
  form.addEventListener('input', () => { if (!started) { started = true; px('InitiateCheckout', { content_ids: [P.sku], value: offer().price, currency: 'MAD' }); } });

  let busy = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const els = [...form.querySelectorAll('input[name=name],input[name=phone],input[name=city],input[name=address]')];
    const bad = els.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const o = offer();
    const phone = form.phone.value.replace(/[\s.-]/g, '').replace(/^(\+212|00212)/, '0');
    const body = {
      sku: o.sku || P.sku, qty: o.qty, price: o.price, product: P.name,
      name: form.name.value.trim(), phone, city: form.city.value.trim(), address: form.address.value.trim(),
      source: form.dataset.source || 'store', page: location.pathname, website: form.website.value,
      event_id: 'o' + Date.now() + Math.random().toString(36).slice(2, 8),
    };
    busy = true;
    const btn = form.querySelector('button[type=submit]');
    const label = btn.textContent; btn.textContent = 'كنصيفطو الطلب...'; btn.disabled = true;
    let ok = false, preview = false;
    try {
      const r = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      ok = r.ok;
    } catch (err) { preview = true; }
    if (!ok && location.hostname.includes('claude')) preview = true;
    busy = false; btn.textContent = label; btn.disabled = false;
    if (ok || preview) {
      px('Purchase', { content_ids: [P.sku], content_type: 'product', value: o.price, currency: 'MAD', num_items: o.qty, eventID: body.event_id });
      const m = document.querySelector('.modal');
      m.querySelector('.sum').textContent = `${P.name} × ${o.qty} — ${o.price} درهم`;
      m.querySelector('.note').hidden = !preview;
      m.classList.add('on'); m.querySelector('button').focus();
      form.reset(); upd();
    } else {
      alertBox('وقع مشكل فالإرسال. عاود حاول، ولا تواصل معانا فالواتساب.');
    }
  });

  const alertBox = t => { const p = form.querySelector('.formerr'); p.textContent = t; p.hidden = false; };
  document.querySelector('.modal button')?.addEventListener('click', () => document.querySelector('.modal').classList.remove('on'));

  // sticky CTA appears when the form is off screen
  const st = document.querySelector('.sticky');
  if (st) new IntersectionObserver(([en]) => st.classList.toggle('on', !en.isIntersecting), { threshold: 0 }).observe(form);
}
}

// ---------- Sci-fi effects ----------
{
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// starfield / particles
const cv = document.getElementById('fx');
if (cv && !still) {
  const g = cv.getContext('2d'); let W, H, pts = [];
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; H = cv.height = innerHeight * d; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    const n = Math.round(Math.min(90, innerWidth / 14)); pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .4) * d, v: (Math.random() * .25 + .05) * d, m: Math.random() < .25 })); };
  size(); addEventListener('resize', size);
  let on = true; document.addEventListener('visibilitychange', () => { on = !document.hidden; if (on) requestAnimationFrame(tick); });
  function tick() {
    if (!on) return;
    g.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.y -= p.v; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283);
      g.fillStyle = p.m ? 'rgba(46,240,196,.75)' : 'rgba(170,185,255,.5)'; g.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
// glass card tilt + spotlight
if (!still && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `perspective(800px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 10}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}
// reveal on scroll
const rv = document.querySelectorAll('.reveal, .card, .ben div, .steps li');
if (still || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('reveal', 'in'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  rv.forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
}
}
