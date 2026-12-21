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
  var LP = window.OXY_BOT_MODE === 'lp' && here;
  var QN = { 1: 'حبة وحدة', 2: 'جوج حبات', 3: 'تلاتة حبات' };
  function qn(q, s) { if (s && String(s).indexOf('pack') === 0) return { 1: 'باك واحد', 2: 'جوج باكات', 3: 'تلاتة باكات' }[q] || (q + ' باكات'); return QN[q] || (q + ' حبات'); }
  function dh(v) { return '<b dir="ltr">' + v + ' DH</b>'; }
  function home() { LP ? productMenu(here) : menu(); }
  function packsFor(s) { return (D.packs || []).filter(function (k) { return k.skus.indexOf(s) >= 0; }); }

  function menu() {
    say('شنو بغيتي نعاونك فيه؟', function () {
      var l = [{ t: '🧭 عاوني نختار', go: pickProblem }, { t: '🛍️ شوف المنتجات', go: listProducts }];
      if ((D.packs || []).length) l.push({ t: '📦 الباكات', go: function () { packs(D.packs); } });
      l.push({ t: '🚚 التوصيل والخلاص', go: delivery });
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
  function hasForm(s) { return here === s && document.getElementById('order'); }
  function orderLink(s) { return hasForm(s) ? '#order' : D.base + 'products/' + P[s].slug + '#order'; }
  function productMenu(s) {
    var p = P[s], l = [{ t: '✨ علاش كيصلح؟', go: function () { benefits(s); } }];
    if (p.ingredients.length) l.push({ t: '🌿 شنو فيه؟', go: function () { ingredients(s); } });
    l.push({ t: '🧴 كيفاش نستعملو؟', go: function () { how(s); } });
    if (p.warnings.length) l.push({ t: '⚠️ احتياطات', go: function () { warn(s); } });
    l.push({ t: '💰 الثمن والعروض', go: function () { price(s); } });
    if (p.offers.length > 1) l.push({ t: '🎯 شنو العرض اللي يناسبني؟', go: function () { advise(s); } });
    if (packsFor(s).length) l.push({ t: '📦 كاين باك فيه هاد المنتوج', go: function () { packs(packsFor(s), s); } });
    if (LP) l.push({ t: '🚚 التوصيل والخلاص', go: delivery });
    l.push({ t: '🛒 اطلب دابا', href: orderLink(s), main: true, close: true });
    if (!LP) l.push({ t: '↩︎ منتوج آخر', go: listProducts });
    choices(l);
  }
  function back(s) { return function () { productMenu(s); }; }
  function benefits(s) { say('<ul>' + P[s].benefits.map(function (b) { return '<li><b>' + esc(b[0]) + ':</b> ' + esc(b[1]) + '</li>'; }).join('') + '</ul>', back(s)); }
  function ingredients(s) { say('المكونات:<ul>' + P[s].ingredients.map(function (x) { return '<li>' + esc(x[0]) + (x[1] ? ' <span class="q">' + esc(x[1]) + '</span>' : '') + '</li>'; }).join('') + '</ul>', back(s)); }
  function how(s) { say('<ol>' + P[s].how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>', back(s)); }
  function warn(s) { say('<ul>' + P[s].warnings.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>', back(s)); }
  function price(s) {
    var o = P[s].offers, best = o[o.length - 1];
    say(['الأثمنة:<ul>' + o.map(function (x) { return '<li>' + qn(x.qty, s) + ' بـ ' + dh(x.price) + '</li>'; }).join('') + '</ul>',
      o.length > 1 ? 'أحسن عرض: ' + qn(best.qty, s) + ' بـ ' + dh(best.price) + '، كتوفر ' + dh(best.qty * o[0].price - best.price) + '.' : '',
      'التوصيل فابور والخلاص عند الاستلام.'].filter(Boolean), back(s));
  }
  /* Offer advisor: by treatment length when the product's duration is known, otherwise by price per unit */
  function offerButtons(s) {
    return P[s].offers.map(function (x, i) { return { t: '🛒 بغيت ' + qn(x.qty, s) + ' (' + x.price + ' DH)', main: i === P[s].offers.length - 1, go: function () { pickOffer(s, i); } }; });
  }
  function advise(s) {
    var p = P[s], o = p.offers;
    if (p.monthsPerUnit) {
      var ML = { 1: 'شهر', 2: 'شهرين', 3: '3 شهور' };
      say(['فالاستعمال العادي ديال كل نهار، الحبة كتكفي تقريبا ' + (p.monthsPerUnit === 1 ? 'شهر' : p.monthsPerUnit + ' شهور') + '.', 'شحال من مدة بغيتي تبع العلاج؟'], function () {
        choices([1, 2, 3].map(function (m) {
          return { t: ML[m], go: function () {
            say('واش غادي تستعملو بوحدك ولا معاك شي حد فالدار؟', function () {
              choices([{ t: '🙋 بوحدي', go: function () { suggest(m, 1); } }, { t: '👥 معايا شي حد', go: function () { suggest(m, 2); } }]);
            });
          } };
        }));
      });
      function suggest(m, users) {
        var need = Math.ceil(m / p.monthsPerUnit) * users, i = 0;
        o.forEach(function (x, j) { if (x.qty <= need) i = j; });
        var lines = ['لمدة ' + ML[m] + (users > 1 ? ' وجوج ديال الناس' : '') + '، كيناسبك عرض <b>' + qn(o[i].qty, s) + '</b> بـ ' + dh(o[i].price) + (o[i].qty > 1 ? '، كتوفر ' + dh(o[i].qty * o[0].price - o[i].price) : '') + '.'];
        if (need > o[i].qty) lines.push('أكبر عرض عندنا هو ' + qn(o[i].qty, s) + '، وتقدر تعاود تطلب ملي يقرب يسالي.');
        else if (users === 1 && i < o.length - 1) lines.push('وإلا كان شي حد غادي يستعملو معاك، الأحسن تاخد ' + qn(o[Math.min(i + 1, o.length - 1)].qty, s) + '.');
        say(lines, function () {
          choices([{ t: '🛒 بغيت ' + qn(o[i].qty, s) + ' (' + o[i].price + ' DH)', main: true, go: function () { pickOffer(s, i); } }].concat(offerButtons(s).filter(function (x, j) { return j !== i; })).concat([{ t: '↩︎ رجوع', go: back(s) }]));
        });
      }
      return;
    }
    var PK = String(s).indexOf('pack') === 0;
    say([(PK ? 'ثمن الباك' : 'ثمن الحبة') + ' كينقص كل ما زدتي:<ul>' + o.map(function (x) { return '<li>' + qn(x.qty, s) + ': ' + dh(Math.round(x.price / x.qty)) + (PK ? ' للباك' : ' للحبة') + '</li>'; }).join('') + '</ul>',
      'إلا غادي تستعملو كل نهار، أو بغيتي تقسمو مع شي حد فالدار، العروض ديال ' + qn(o[1].qty, s) + ' ولا ' + qn(o[o.length - 1].qty, s) + ' كيرجعو ليك أرخص بزاف.'], function () {
      choices(offerButtons(s).concat([{ t: '↩︎ رجوع', go: back(s) }]));
    });
  }
  function pickOffer(s, i) {
    var f = hasForm(s);
    if (!f) { location.href = D.base + 'products/' + P[s].slug + '#order'; return; }
    var r = f.querySelector('input[name=offer][value="' + i + '"]');
    if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    close(); f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { var n = f.querySelector('input[name=name]'); if (n) n.focus({ preventScroll: true }); }, 700);
  }
  function packs(list, from) {
    say(list.map(function (k) {
      return '📦 <b>' + esc(k.name) + '</b><br>' + esc(k.tag) + '<ul>' + k.skus.map(function (x) { return '<li>' + esc(P[x] ? P[x].name : x) + '</li>'; }).join('') + '</ul>' + (k.price ? 'الثمن: ' + dh(k.price) : '');
    }), function () {
      choices(list.map(function (k) { return { t: '🛒 بغيت ' + k.name, href: k.url, main: true, close: true }; }).concat([{ t: '↩︎ رجوع', go: from ? back(from) : menu }]));
    });
  }
  function delivery() {
    say(['🚚 التوصيل <b>فابور</b> لجميع المدن.', '💵 كتخلص <b>عند الاستلام</b>، ملي توصلك السلعة.', 'من بعد ما تطلب، كنعيطو ليك باش نأكدو معاك الطلب.'], function () {
      choices(LP ? [{ t: '🛒 اطلب دابا', href: '#order', main: true, close: true }, { t: '↩︎ رجوع', go: home }] : [{ t: '🛍️ شوف المنتجات', go: listProducts }, { t: '↩︎ رجوع', go: menu }]);
    });
  }
  function open(action) {
    panel.hidden = false; root.classList.add('open'); hideTeaser(true);
    var d = fab.querySelector('.dot'); if (d) d.remove();
    if (!started) {
      started = true;
      say(['مرحبا بيك 👋', here ? 'شفتك كتشوف <b>' + esc(P[here].name) + '</b>. أي سؤال عندك، أنا هنا نعاونك.' : 'أي حاجة احتاجيتيها، أنا هنا نعاونك تختار المنتوج اللي يناسبك.'], function () {
        if (action) { user(action.label); action.go(); } else home();
      });
    } else if (action) { user(action.label); action.go(); }
  }
  function close() { panel.hidden = true; root.classList.remove('open'); }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  root.querySelector('.oxbot-x').addEventListener('click', close);

  /* Teaser bubble: rotating messages next to the button */
  var tips;
  if (LP) {
    var po = P[here].offers, b2 = po[1];
    tips = [{ t: 'عندك شي سؤال على ' + P[here].name + '؟ 💬', label: '💬 سول على ' + P[here].name, go: function () { productMenu(here); } }];
    if (b2) tips.push({ t: '💰 ' + qn(b2.qty, here) + ' بـ ' + b2.price + ' DH بلاصة ' + (b2.qty * po[0].price) + ' DH', label: '🎯 شنو العرض اللي يناسبني؟', go: function () { advise(here); } });
    tips.push({ t: '🧴 بغيتي تعرف كيفاش كيتستعمل؟', label: '🧴 كيفاش نستعملو؟', go: function () { how(here); } });
    tips.push({ t: '🚚 التوصيل فابور والخلاص عند الاستلام', label: '🚚 التوصيل والخلاص', go: delivery });
  } else {
    tips = [
      { t: 'مرحبا 👋 محتاج مساعدة تختار المنتوج اللي يناسبك؟', label: '🧭 عاوني نختار', go: pickProblem },
      { t: '🛍️ شوف المنتجات ديالنا وشنو كيدير كل واحد', label: '🛍️ شوف المنتجات', go: listProducts },
      { t: '🚚 التوصيل فابور والخلاص عند الاستلام', label: '🚚 التوصيل والخلاص', go: delivery }
    ];
    if (here) tips.unshift({ t: 'عندك شي سؤال على ' + P[here].name + '؟ 💬', label: '💬 سول على ' + P[here].name, go: function () { product(here); } });
  }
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
