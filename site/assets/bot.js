/* Oxyderma guided assistant: answers only from the product data in bot-data.js */
(function () {
  var D = window.OXY_BOT; if (!D) return;
  var P = D.products, here = window.OXY_PAGE_SKU || null;
  var root = document.createElement('div'); root.className = 'oxbot';
  root.innerHTML =
    '<button class="oxbot-fab" aria-label="مساعدة"><span class="dot"></span><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.8 2 11.5c0 2.4 1.2 4.6 3.1 6.1L4 21l4.1-2c1.2.4 2.5.6 3.9.6 5.5 0 10-3.8 10-8.5S17.5 3 12 3z"/></svg></button>' +
    '<div class="oxbot-panel" role="dialog" aria-label="مساعد Oxyderma" hidden>' +
    '<div class="oxbot-head"><img src="' + D.logo + '" alt="Oxyderma"><div><b>مساعدة Oxyderma</b><small>كنجاوبك دابا</small></div><button class="oxbot-x" aria-label="سد">×</button></div>' +
    '<div class="oxbot-log"></div><div class="oxbot-opts"></div></div>';
  document.body.appendChild(root);
  var fab = root.querySelector('.oxbot-fab'), panel = root.querySelector('.oxbot-panel'),
      log = root.querySelector('.oxbot-log'), opts = root.querySelector('.oxbot-opts');
  var started = false;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function user(t) { var m = document.createElement('div'); m.className = 'm u'; m.textContent = t; log.appendChild(m); scroll(); }
  function say(lines, next) {
    lines = [].concat(lines); opts.innerHTML = '';
    var i = 0;
    (function step() {
      if (i >= lines.length) { next && next(); return; }
      var t = document.createElement('div'); t.className = 'm b typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); scroll();
      setTimeout(function () { t.className = 'm b'; t.innerHTML = lines[i++]; scroll(); step(); }, 450 + Math.min(900, String(lines[i]).length * 6));
    })();
  }
  function choices(list) {
    opts.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement(c.href ? 'a' : 'button'); b.className = 'opt' + (c.main ? ' main' : ''); b.textContent = c.t;
      if (c.href) { b.href = c.href; b.addEventListener('click', function () { if (c.close) close(); }); }
      else b.addEventListener('click', function () { user(c.t); c.go(); });
      opts.appendChild(b);
    });
    scroll();
  }
  function menu() {
    say('شنو بغيتي نعاونك فيه؟', function () {
      var l = [{ t: '🧭 عاوني نختار', go: pickProblem }, { t: '🛍️ شوف المنتجات', go: listProducts }, { t: '🚚 التوصيل والخلاص', go: delivery }];
      if (here) l.unshift({ t: '💬 سول على ' + P[here].name, go: function () { product(here); } });
      choices(l);
    });
  }
  function pickProblem() {
    say('شنو اللي كيقلقك بالضبط؟', function () {
      choices(D.problems.map(function (p) { return { t: p.t, go: function () { say(['عندنا ليك <b>' + esc(P[p.sku].name) + '</b>.', esc(P[p.sku].tag) + '.'], function () { productMenu(p.sku); }); } }; }).concat([{ t: '↩︎ رجوع', go: menu }]));
    });
  }
  function listProducts() {
    say('هادو المنتجات ديالنا، اختار واحد:', function () {
      choices(D.order.map(function (s) { return { t: P[s].name, go: function () { product(s); } }; }).concat([{ t: '↩︎ رجوع', go: menu }]));
    });
  }
  function product(s) {
    var p = P[s];
    say(['<b>' + esc(p.name) + '</b>', esc(p.intro)], function () { productMenu(s); });
  }
  function orderLink(s) { return here === s && document.getElementById('order') ? '#order' : D.base + 'products/' + P[s].slug + '#order'; }
  function productMenu(s) {
    var p = P[s], l = [{ t: '✨ علاش كيصلح؟', go: function () { benefits(s); } }];
    if (p.ingredients.length) l.push({ t: '🌿 شنو فيه؟', go: function () { ingredients(s); } });
    l.push({ t: '🧴 كيفاش نستعملو؟', go: function () { how(s); } });
    if (p.warnings.length) l.push({ t: '⚠️ احتياطات', go: function () { warn(s); } });
    l.push({ t: '💰 الثمن والعروض', go: function () { price(s); } });
    l.push({ t: '🛒 اطلب دابا', href: orderLink(s), main: true, close: true });
    l.push({ t: '↩︎ منتوج آخر', go: listProducts });
    choices(l);
  }
  function benefits(s) { say('<ul>' + P[s].benefits.map(function (b) { return '<li><b>' + esc(b[0]) + ':</b> ' + esc(b[1]) + '</li>'; }).join('') + '</ul>', function () { productMenu(s); }); }
  function ingredients(s) { say('المكونات:<ul>' + P[s].ingredients.map(function (x) { return '<li>' + esc(x[0]) + (x[1] ? ' <span class="q">' + esc(x[1]) + '</span>' : '') + '</li>'; }).join('') + '</ul>', function () { productMenu(s); }); }
  function how(s) { say('<ol>' + P[s].how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>', function () { productMenu(s); }); }
  function warn(s) { say('<ul>' + P[s].warnings.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>', function () { productMenu(s); }); }
  function price(s) {
    var o = P[s].offers, best = o[o.length - 1];
    say(['الأثمنة:<ul>' + o.map(function (x) { return '<li>' + ({1:'حبة وحدة',2:'جوج حبات',3:'تلاتة حبات'}[x.qty] || x.qty) + ' بـ <b dir="ltr">' + x.price + ' DH</b></li>'; }).join('') + '</ul>',
      o.length > 1 ? 'أحسن عرض: ' + ({2:'جوج حبات',3:'تلاتة حبات'}[best.qty] || best.qty) + ' بـ <b dir="ltr">' + best.price + ' DH</b>، كتوفر <b dir="ltr">' + (best.qty * o[0].price - best.price) + ' DH</b>.' : '',
      'التوصيل فابور والخلاص عند الاستلام.'].filter(Boolean), function () { productMenu(s); });
  }
  function delivery() {
    say(['🚚 التوصيل <b>فابور</b> لجميع المدن.', '💵 كتخلص <b>عند الاستلام</b>، ملي توصلك السلعة.', 'من بعد ما تطلب، كنعيطو ليك باش نأكدو معاك الطلب.'], function () {
      choices([{ t: '🛍️ شوف المنتجات', go: listProducts }, { t: '↩︎ رجوع', go: menu }]);
    });
  }
  function open(action) {
    panel.hidden = false; root.classList.add('open'); hideTeaser(true);
    var d = fab.querySelector('.dot'); if (d) d.remove();
    if (!started) {
      started = true;
      say(['مرحبا بيك 👋', here ? 'شفتك كتشوف <b>' + esc(P[here].name) + '</b>. أي سؤال عندك، أنا هنا نعاونك.' : 'أي حاجة احتاجيتيها، أنا هنا نعاونك تختار المنتوج اللي يناسبك.'], function () {
        if (action) { user(action.label); action.go(); } else menu();
      });
    } else if (action) { user(action.label); action.go(); }
  }
  function close() { panel.hidden = true; root.classList.remove('open'); }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  root.querySelector('.oxbot-x').addEventListener('click', close);

  /* Teaser bubble: rotating messages next to the button */
  var tips = [
    { t: 'مرحبا 👋 محتاج مساعدة تختار المنتوج اللي يناسبك؟', label: '🧭 عاوني نختار', go: pickProblem },
    { t: '🛍️ شوف المنتجات ديالنا وشنو كيدير كل واحد', label: '🛍️ شوف المنتجات', go: listProducts },
    { t: '🚚 التوصيل فابور والخلاص عند الاستلام', label: '🚚 التوصيل والخلاص', go: delivery }
  ];
  if (here) tips.unshift({ t: 'عندك شي سؤال على ' + P[here].name + '؟ 💬', label: '💬 سول على ' + P[here].name, go: function () { product(here); } });
  var teaser = document.createElement('div'); teaser.className = 'oxbot-teaser'; teaser.hidden = true;
  teaser.innerHTML = '<button class="tx" aria-label="سد">×</button><span class="tt"></span>';
  root.appendChild(teaser);
  var tt = teaser.querySelector('.tt'), ti = 0, timer = null, dismissed = false;
  try { dismissed = sessionStorage.getItem('oxbot_tz') === '1'; } catch (e) {}
  function showTip() { tt.classList.remove('in'); void tt.offsetWidth; tt.textContent = tips[ti].t; tt.classList.add('in'); }
  function hideTeaser(forever) {
    teaser.hidden = true; clearInterval(timer);
    if (forever) { dismissed = true; try { sessionStorage.setItem('oxbot_tz', '1'); } catch (e) {} }
  }
  teaser.addEventListener('click', function (e) {
    if (e.target.classList.contains('tx')) { hideTeaser(true); return; }
    open(tips[ti]);
  });
  setTimeout(function () {
    if (dismissed || started) return;
    teaser.hidden = false; root.classList.add('nudge'); showTip();
    timer = setInterval(function () { ti = (ti + 1) % tips.length; showTip(); }, 4500);
  }, 4000);
})();
