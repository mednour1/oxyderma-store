#!/usr/bin/env python3
"""Builds the Oxyderma store into site/. Run: python3 build.py"""
import json, html, os
from content import PRODUCTS, ORDER

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "site")
HERO = open(os.path.join(ROOT, "hero.tpl")).read()  # home hero (HUD stage)
DOMAIN = "https://oxyderma.ma"
WHATSAPP = ""  # e.g. "2126XXXXXXXX" — empty hides the button

data = {p["sku"]: p for p in json.load(open(os.path.join(ROOT, "products.json")))}
E = html.escape
import hashlib
ASSETV = hashlib.md5(open("site/assets/style.css","rb").read()+open("site/assets/lp.css","rb").read()).hexdigest()[:8]
BOTV = hashlib.md5(open(os.path.join(OUT if "OUT" in dir() else "site","assets","bot.js"),"rb").read()+open(os.path.join("site","assets","bot.css"),"rb").read()).hexdigest()[:8]

def prods():
    for sku in ORDER:
        d = dict(data[sku]); d.update(PRODUCTS[sku]); yield d

ICONS = {
 "cod": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/></svg>',
 "truck": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
 "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
 "leaf": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/></svg>',
}

def head(title, desc, pre, canon, og_img=None, jsonld=None, lp=False):
    og = f'<meta property="og:image" content="{DOMAIN}/img/{og_img}">' if og_img else ""
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ""
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="claude:search" content="Oxyderma online store preview: a Moroccan cash-on-delivery shop for body care products such as foot odour spray and deodorant cream. Dark futuristic sci-fi design in royal blue with glowing mint accents, orbiting HUD rings around the product in Arabic (Darija), with product cards and an order form on each product page.">
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{DOMAIN}{canon}">
<meta property="og:type" content="website"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{DOMAIN}{canon}">{og}
<meta name="theme-color" content="#04061a">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Poppins:wght@500;700&family=Orbitron:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}assets/style.css?v={ASSETV}">{f'<link rel="stylesheet" href="{pre}assets/lp.css?v={ASSETV}"><meta name="robots" content="noindex">' if lp else ""}
<link rel="stylesheet" href="{pre}assets/bot.css?v={BOTV}">
<script src="{pre}assets/config.js"></script>
<script src="{pre}assets/pixels.js"></script>
{ld}
</head>
<body>
<canvas id="fx" aria-hidden="true"></canvas>
<div class="bar">التوصيل <b>مجاني</b> لجميع المدن · الدفع عند الاستلام</div>
<header class="top"><div class="wrap">
<a href="/" aria-label="Oxyderma"><img src="{pre}img/logo-white.png" alt="Oxyderma" width="160" height="38"></a>
{'<nav><a class="cta" href="#order">اطلب دابا</a></nav>' if lp else f'<nav><a href="/#products">المنتجات</a><a href="/#faq">أسئلة</a><a class="cta" href="/#products">اطلب دابا</a></nav>'}
</div></header>
"""

def foot(pre):
    links = "".join(f'<a href="/products/{p["slug"]}">{E(p["name"])}</a>' for p in list(prods())[:5])
    wa = f'<a href="https://wa.me/{WHATSAPP}">واتساب</a>' if WHATSAPP else ""
    return f"""<footer><div class="wrap">
<div><img src="{pre}img/logo-white.png" alt="Oxyderma"><p>منتجات العناية بالجسم، مختارة بعناية وكتوصلك حتى لباب الدار. الدفع عند الاستلام.</p></div>
<div><h4>المنتجات</h4>{links}</div>
<div><h4>معلومات</h4><a href="/#faq">أسئلة متكررة</a><a href="/#how">كيفاش كنطلب؟</a><a href="/lp/spray-odeur-pieds">عرض بخاخ الرجلين</a>{wa}</div>
<div class="cp">© 2026 Oxyderma · Votre bien-être, notre priorité.</div>
</div></footer>
"""

def visual(p, pre, cls=""):
    if p["img"]:
        return f'<img src="{pre}img/{p["img"][0]}" alt="{E(p["name"])}" loading="lazy" width="750" height="1000">'
    return f'<div class="ph {cls}"><div><img src="{pre}img/logo-white.png" alt=""><b>{E(p["name"])}</b><i>{E(p["fr"])}</i></div></div>'

def card(p, pre):
    badge = '<span class="badge">الأكثر طلبًا</span>' if p.get("badge", p["landing"]) else ""
    off = '<span>جوج بثمن أقل</span>' if len(p["offers"]) > 1 else ""
    return f"""<a class="card" href="/products/{p["slug"]}">
<div class="pic">{visual(p, pre)}{badge}</div>
<div class="bd"><h3>{E(p["name"])}</h3><small>{E(p["tag"])}</small><div class="pr">{p["price"]} درهم {off}</div></div></a>"""

FAQ_STORE = [
 ("كيفاش كنخلص؟", "كتخلص كاش ملي كيوصلك الطلب لباب الدار. ما كتخلص حتى درهم قبل."),
 ("شحال كيكلف التوصيل؟", "التوصيل مجاني لجميع المدن ديال المغرب."),
 ("واش غادي يعيطو ليا؟", "ايه، فريق ديالنا كيعيط ليك باش يأكد الطلب والعنوان قبل الإرسال."),
 ("واش نقدر نطلب أكثر من منتج؟", "ايه، عمر الطلب ديال كل منتج بوحدو، ولا قولها للفريق ملي يعيطو ليك."),
]

def faq_html(items):
    return "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in items)

def index():
    pre = ""
    ps = list(prods())
    hero = ps[0]
    org = {"@context": "https://schema.org", "@type": "Organization", "name": "Oxyderma", "url": DOMAIN, "logo": f"{DOMAIN}/img/logo-blue.png", "slogan": "Votre bien-être, notre priorité."}
    h = head("Oxyderma — العناية بالجسم، الدفع عند الاستلام", "منتجات العناية بالجسم: بخاخ ريحة الرجلين، كريم مزيل العرق وأكثر. التوصيل مجاني لجميع المدن والدفع عند الاستلام.", pre, "/", hero["img"][0], org)
    trust = [("cod", "الدفع عند الاستلام"), ("truck", "توصيل مجاني لجميع المدن"), ("phone", "كنعيطو ليك نأكدو الطلب"), ("leaf", "مكونات مختارة بعناية")]
    body = f"""
"""+HERO.format(hs=hero["slug"],hi=hero["img"][0],mq="".join(f'<span>{ICONS[i]}{E(t)}</span>' for i,t in trust*2))+f"""<section class="s" id="products"><div class="wrap">
<div class="head"><div><span class="hud">Nos produits</span><h2>المنتجات ديالنا</h2></div><p>كل منتج كيوصلك بالدفع عند الاستلام</p></div>
<div class="grid">{"".join(card(p, pre) for p in ps)}</div>

</div></section>

<section class="s" id="how"><div class="wrap">
<div class="head"><div><span class="hud">Comment commander</span><h2>كيفاش كنطلب؟</h2></div></div>
<div class="why">
<div class="reveal"><span class="n">01</span><h3>ختار المنتج</h3><p>دخل للصفحة ديال المنتج وختار العرض اللي بغيتي.</p></div>
<div class="reveal"><span class="n">02</span><h3>عمر الفورمولير</h3><p>السمية، التيليفون، المدينة والعنوان. ما كتخلص والو دابا.</p></div>
<div class="reveal"><span class="n">03</span><h3>نعيطو ليك ونوصلوك</h3><p>كنأكدو معاك الطلب، ومن بعد كيوصلك. كتخلص ملي تستلم.</p></div>
</div></div></section>

<section class="s" id="faq"><div class="wrap" style="max-width:820px">
<h2>أسئلة متكررة</h2>{faq_html(FAQ_STORE)}
</div></section>
"""
    return h + body + foot(pre) + f'<script src="assets/app.js"></script>\n<script src="assets/bot-data.js"></script><script src="assets/bot.js?v={BOTV}" defer></script>\n</body></html>\n'


def order_form(p, source="store", title="اطلب دابا وخلص ملي يوصلك"):
    offers = p["offers"]
    names = {1: "باك واحد", 2: "جوج باكات", 3: "تلاتة باكات"} if p["sku"].startswith("pack") else {1: "حبة وحدة", 2: "جوج حبات", 3: "تلاتة حبات"}
    default = 1 if len(offers) > 1 else 0
    oh = ""
    for i, o in enumerate(offers):
        save = o["qty"] * offers[0]["price"] - o["price"]
        sv = f"<small>كتوفر {save} درهم</small>" if save > 0 else "<small>&nbsp;</small>"
        pop = '<span class="pop">الأكثر طلبًا</span>' if i == default and len(offers) > 1 else ""
        chk = " checked" if i == default else ""
        oh += f'<label class="offer"><input type="radio" name="offer" value="{i}"{chk}><span class="dot"></span><span class="t"><b>{names[o["qty"]]}</b>{sv}</span><span class="p">{o["price"]} DH</span>{pop}</label>'
    pdata = {"sku": p["sku"], "name": p["name"], "offers": offers}
    return f"""<form class="order" id="order" novalidate data-source="{source}" data-product='{E(json.dumps(pdata, ensure_ascii=False))}'>
<span class="hud">Commande sécurisée · Paiement à la livraison</span><h2>{title}</h2>
<div class="offers">{oh}</div>
<div class="fld"><label for="f-name">السمية الكاملة</label><input id="f-name" name="name" autocomplete="name" required><span class="err"></span></div>
<div class="fld"><label for="f-phone">رقم الهاتف</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="06XXXXXXXX" dir="ltr" required><span class="err"></span></div>
<div class="two">
<div class="fld"><label for="f-city">المدينة</label><input id="f-city" name="city" autocomplete="address-level2" required><span class="err"></span></div>
<div class="fld"><label for="f-address">العنوان</label><input id="f-address" name="address" autocomplete="street-address" required><span class="err"></span></div>
</div>
<div class="hp" aria-hidden="true"><label>Site web<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="total"><span>المجموع</span><b></b></div>
<button class="btn" type="submit">أكد الطلب</button>
<p class="formerr err" hidden></p>
<div class="assure"><span>✓ الدفع عند الاستلام</span><span>✓ التوصيل مجاني</span><span>✓ كنعيطو ليك نأكدو</span></div>
</form>"""

MODAL = """<div class="modal" role="dialog" aria-modal="true" aria-labelledby="m-t"><div class="box">
<div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#04241d" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></div>
<h2 id="m-t">شكرا! توصلنا بالطلب ديالك</h2>
<div class="sum"></div>
<p>غادي نعيطو ليك قريب باش نأكدو معاك الطلب. خلي التيليفون قريب منك.</p>
<p class="note" hidden>(Preview: هاد الطلب ما تصيفطش، الإرسال كيخدم ملي يتحط الموقع على Cloudflare.)</p>
<button class="btn" type="button" style="margin-top:12px">مزيان</button>
</div></div>"""

def details(p):
    parts = ""
    if p.get("ingredients"):
        rows = "".join(f"<tr><td>{E(a)}</td><td>{E(q)}</td></tr>" for a, q in p["ingredients"])
        parts += f'<div class="dcard"><h3>المكونات</h3><table class="ing">{rows}</table></div>'
    if p.get("warnings"):
        parts += '<div class="dcard"><h3>احتياطات</h3><ul>' + "".join(f"<li>{E(w)}</li>" for w in p["warnings"]) + "</ul>"
        if p.get("storage"): parts += f'<p class="stor">{E(p["storage"])}</p>'
        parts += "</div>"
    if not parts: return ""
    return f'<section class="s"><div class="wrap"><span class="hud">Informations</span><h2>معلومات المنتج</h2><div class="dgrid">{parts}</div></div></section>'

def product(p):
    pre = "../"
    url = f"/products/{p['slug']}"
    offers = p["offers"]
    names = {1: "باك واحد", 2: "جوج باكات", 3: "تلاتة باكات"} if p["sku"].startswith("pack") else {1: "حبة وحدة", 2: "جوج حبات", 3: "تلاتة حبات"}
    default = 1 if len(offers) > 1 else 0
    oh = ""
    for i, o in enumerate(offers):
        save = o["qty"] * offers[0]["price"] - o["price"]
        sv = f"<small>كتوفر {save} درهم</small>" if save > 0 else "<small>&nbsp;</small>"
        pop = '<span class="pop">الأكثر طلبًا</span>' if i == default and len(offers) > 1 else ""
        chk = " checked" if i == default else ""
        oh += f'<label class="offer"><input type="radio" name="offer" value="{i}"{chk}><span class="dot"></span><span class="t"><b>{names[o["qty"]]}</b>{sv}</span><span class="p">{o["price"]} DH</span>{pop}</label>'
    pdata = {"sku": p["sku"], "name": p["name"], "offers": offers}
    imgs = p["img"]
    gal = visual(p, pre).replace(' loading="lazy"', "")
    th = ""
    if len(imgs) > 1:
        th = '<div class="thumbs">' + "".join(f'<button type="button" data-src="{pre}img/{s}" aria-current="{str(i==0).lower()}" aria-label="صورة {i+1}"><img src="{pre}img/{s}" alt="" loading="lazy"></button>' for i, s in enumerate(imgs)) + "</div>"
    ld = {"@context": "https://schema.org", "@type": "Product", "name": p["name"], "description": p["intro"], "sku": p["sku"], "brand": {"@type": "Brand", "name": "Oxyderma"},
          "offers": {"@type": "Offer", "price": offers[0]["price"], "priceCurrency": "MAD", "availability": "https://schema.org/InStock", "url": DOMAIN + url}}
    if imgs: ld["image"] = [f"{DOMAIN}/img/{s}" for s in imgs]
    h = head(f"{p['name']} — Oxyderma", f"{p['tag']}. {p['intro'][:110]}", pre, url, imgs[0] if imgs else None, ld)
    pts = ["الدفع عند الاستلام", "توصيل مجاني لجميع المدن", p["benefits"][0][0]]
    body = f"""
<div class="wrap"><div class="crumb"><a href="/">الرئيسية</a> › <a href="/#products">المنتجات</a> › {E(p["name"])}</div>
<div class="pp">
<div class="gal"><div class="main">{gal}</div>{th}</div>
<div class="info">
<p class="fr hud">Oxyderma · {E(p["fr"])}</p>
<h1>{E(p["name"])}</h1>
<p class="tag">{E(p["tag"])}</p>
<div class="price">{offers[0]["price"]} درهم <small>· {"باك فيه 3 منتجات" if p["sku"].startswith("pack") else "حبة وحدة"}</small></div>
<p>{E(p["intro"])}</p>
<ul class="pts">{"".join(f"<li>{E(x)}</li>" for x in pts)}</ul>

{order_form(p)}
</div></div></div>

<section class="s"><div class="wrap">
<span class="hud">Bienfaits</span><h2>علاش {E(p["name"])}؟</h2>
<div class="ben">{"".join(f"<div><h3>{E(a)}</h3><p>{E(b)}</p></div>" for a, b in p["benefits"])}</div>
</div></section>

<section class="s"><div class="wrap">
<span class="hud">Mode d’emploi</span><h2>طريقة الاستعمال</h2>
<ol class="steps">{"".join(f"<li>{E(x)}</li>" for x in p["how"])}</ol>
</div></section>

{details(p)}
<section class="s"><div class="wrap" style="max-width:820px">
<h2>أسئلة متكررة</h2>{faq_html(p["faq"] + FAQ_STORE[:3])}
<p style="text-align:center;margin-top:24px"><a class="btn" href="#order">اطلب دابا</a></p>
</div></section>

<div class="sticky"><b></b><a class="btn" href="#order">اطلب دابا</a></div>
{MODAL}
"""
    return h + body + foot(pre) + f'<script>window.OXY_PAGE_SKU={json.dumps(p["sku"])}</script><script src="{pre}assets/app.js"></script>\n<script src="{pre}assets/bot-data.js"></script><script src="{pre}assets/bot.js?v={BOTV}" defer></script>\n</body></html>\n'

def sitemap():
    urls = ["/"] + [f"/products/{p['slug']}" for p in prods()]
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{DOMAIN}{u}</loc></url>\n" for u in urls) + "</urlset>\n"

os.makedirs(os.path.join(OUT, "products"), exist_ok=True)
open(os.path.join(OUT, "index.html"), "w").write(index())
for p in prods():
    open(os.path.join(OUT, "products", p["slug"] + ".html"), "w").write(product(p))
open(os.path.join(OUT, "sitemap.xml"), "w").write(sitemap())
open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n")
print("built", len(ORDER) + 1, "pages")

# ---------- Landing page: foot spray ----------
def landing(sku="foots-deodorizer"):
    p = next(x for x in prods() if x["sku"] == sku)
    pre = "../"
    o = p["offers"]
    h = head("ودّع ريحة الرجلين — Oxyderma", "بخاخ Oxyderma بالنعناع والزنك لريحة الرجلين. الدفع عند الاستلام والتوصيل مجاني.", pre, f"/lp/{p['slug']}", p["img"][0], None, lp=True)
    pains = [("lp-guests.webp", "عند الضياف", "ملي كتحيد الصباط فدار شي حد وكتبقى خايف من الريحة."),
             ("lp-mosque.webp", "فالجامع", "بلايص فين خاصك تحيد الصباط قدام الناس."),
             ("lp-work.webp", "من بعد الخدمة", "نهار طويل فالصباط، والريحة كتبان غير تحلو."),
             ("lp-sneakers.webp", "الصباط كيشد الريحة", "واخا تغسل رجليك، الصباط كيرجعها ليك.")]
    steps = [("lp-dry.webp", "غسل ونشف", "غسل رجليك ونشفهم مزيان، حتى بين الصوابع."),
             ("lp-foot.webp", "بخ على الرجلين", "بخ بالتساوي على الرجلين وهوما نقيين وناشفين."),
             ("lp-shoe.webp", "خليه ينشف", "خلي البخاخ ينشف قبل ما تلبس الصباط، وعاود كل نهار.")]
    feats = [("MENTHE", "النعناع", "انتعاش وبرودة من أول بخة."),
             ("ZINC", "الزنك", "كيعاون يقلل البكتيريا اللي كتسبب الريحة."),
             ("PEAU", "كيرطب الجلد", "كيعاون يخلي الرجلين مرطبين ونعام.")]
    body = f"""
<section class="hero lp-hero"><div class="wrap">
<div>
<span class="hud">Oxyderma · Spray anti-odeurs pieds</span>
<h1>ودّع ريحة الرجلين <span class="glow">وحيد الصباط مرتاح</span></h1>
<p class="lead">بخاخ بالنعناع والزنك كيعطيك رجلين فريش طول النهار. حيد الصباط فين ما بغيتي وانت مرتاح.</p>
<div class="price-line"><b>{o[0]["price"]} DH</b><span>· جوج بـ{o[1]["price"]} درهم</span></div>
<div class="acts"><a class="btn" href="#order">اطلب دابا · الدفع عند الاستلام</a></div>
<div class="stats"><div><b>2%</b><span>مستخلص النعناع</span></div><div><b>60ML</b><span>عبوة عملية</span></div><div><b>0 DH</b><span>قبل الاستلام</span></div></div>
</div>
<div class="stage" aria-hidden="true">
<div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
<div class="core"><img src="{pre}img/lp-hero.webp" alt="" width="1080" height="1350"></div><div class="scan"></div>
<div class="chip c1"><span class="hud">Fraîcheur</span>طول النهار</div>
<div class="chip c2"><span class="hud">Formule</span>نعناع + زنك</div>
<div class="chip c3"><span class="hud">Livraison</span>مجاني · الدفع عند الاستلام</div>
</div>
</div></section>

<section class="s"><div class="wrap">
<span class="hud">Le problème</span><h2>واش عمرك تحشمتي تحيد الصباط؟</h2>
<div class="pain">{"".join(f'<div class="reveal"><img src="{pre}img/{im}" alt="{E(a)}" loading="lazy" width="1080" height="1350"><span><i>0{i+1}</i><b>{E(a)}</b><p>{E(b)}</p></span></div>' for i,(im,a,b) in enumerate(pains))}</div>
</div></section>

<section class="s"><div class="wrap split">
<figure class="reveal vid"><video src="{pre}img/lp-hero.mp4" poster="{pre}img/lp-hero-poster.jpg" autoplay muted loop playsinline preload="metadata" width="720" height="1280" aria-label="{E(p["name"])}"></video></figure>
<div>
<span class="hud">La solution</span><h2>رجلين فريش ومرتاحين</h2>
<p style="color:#c4cbf2">{E(p["intro"])}</p>
<div class="feat">{"".join(f'<div><span class="ic">{c}</span><div><b>{E(a)}</b><p>{E(b)}</p></div></div>' for c,a,b in feats)}</div>
<div class="lab"><span>صنع فالمغرب</span><span>منتوج تجميلي</span><span>للرجال والعيالات</span></div>
</div>
</div></section>

<section class="s"><div class="wrap">
<span class="hud">Mode d’emploi</span><h2>كيفاش كيتستعمل؟</h2>
<figure class="tuto reveal"><video src="{pre}img/lp-tuto.mp4" poster="{pre}img/lp-tuto-poster.jpg" autoplay muted loop playsinline preload="metadata" width="720" height="1280" aria-label="طريقة استعمال البخاخ"></video><button type="button" class="snd" onclick="var v=this.previousElementSibling;v.muted=!v.muted;if(!v.muted)v.currentTime=0,v.play();this.classList.toggle('on',!v.muted);this.textContent=v.muted?'🔇 شعل الصوت':'🔊 الصوت خدام'">🔇 شعل الصوت</button></figure>
<div class="stepcards">{"".join(f'<div class="reveal">{f"<img src=\"{pre}img/{im}\" alt=\"{E(a)}\" loading=\"lazy\" width=\"1080\" height=\"1350\">" if im else "<div class=\"stepph\"><span>01</span></div>"}<span><i>0{i+1}</i><b>{E(a)}</b><p>{E(b)}</p></span></div>' for i,(im,a,b) in enumerate(steps))}</div>
<p style="text-align:center;margin-top:26px"><a class="btn" href="#order">بغيتو دابا</a></p>
</div></section>

<section class="s" id="order-sec"><div class="wrap order-wrap">
{order_form(p, "lp", "عرض اليوم: جوج حبات بـ" + str(o[1]["price"]) + " درهم")}
</div></section>

<section class="s"><div class="wrap" style="max-width:820px">
<span class="hud">Questions fréquentes</span><h2>أسئلة متكررة</h2>{faq_html(p["faq"] + FAQ_STORE[:3])}
</div></section>

<section class="final"><div class="wrap">
<h2>رجلين فريش، وثقة فالنفس</h2>
<p>الدفع عند الاستلام · التوصيل مجاني لجميع المدن</p>
<a class="btn" href="#order">اطلب دابا</a>
</div></section>

<div class="sticky"><b></b><a class="btn" href="#order">اطلب دابا</a></div>
{MODAL}
"""
    tail = f'<footer><div class="wrap"><div class="cp">© 2026 Oxyderma · Votre bien-être, notre priorité.</div></div></footer>\n<script>window.OXY_PAGE_SKU={json.dumps(sku)};window.OXY_BOT_MODE="lp"</script><script src="{pre}assets/app.js"></script>\n<script src="{pre}assets/bot-data.js"></script><script src="{pre}assets/bot.js?v={BOTV}" defer></script>\n</body></html>\n'
    os.makedirs(os.path.join(OUT, "lp"), exist_ok=True)
    open(os.path.join(OUT, "lp", p["slug"] + ".html"), "w").write(h + body + tail)

landing()
print("landing page built")

def landing_pack(sku="pack-pack-fresh-360"):
    p = next(x for x in prods() if x["sku"] == sku)
    pre = "../"
    price = p["offers"][0]["price"]
    singles = [x for x in prods() if x["sku"] in ("foots-deodorizer", "deodorant", "fresh-breath")]
    total = sum(x["offers"][0]["price"] for x in singles)
    h = head("Pack Fresh 360° — فريش من الراس حتى الرجلين | Oxyderma",
             f"باك Oxyderma فيه بخاخ الرجلين، كريم مزيل العرق وخلاصة نفس منعش بـ{price} درهم. الدفع عند الاستلام والتوصيل مجاني.",
             pre, f"/lp/{p['slug']}", p["img"][0], None, lp=True)
    items = [("spray-studio.webp", "بخاخ مزيل لريحة الرجلين 60ml", "بالنعناع والزنك، كيعاون يحيد ريحة الرجلين ويحارب البكتيريا اللي كتسببها."),
             ("cream-real-1.webp", "كريم مزيل العرق 50g", "Fraîcheur Repensée: حماية من العرق والريحة تحت الباط، فاليدين ولا فالرجلين."),
             ("breath-real-3.webp", "خلاصة نفس منعش 50ml", "Pureté & Fraîcheur: بالزيوت الأساسية ديال النعناع والزعتر، لنفس فريش.")]
    routine = [("cream-real-2.webp", "الصباح: الكريم", "طبقة رقيقة على بلاصة نقية وناشفة، مرة حتى جوج فالنهار."),
               ("lp-foot.webp", "قبل الصباط: البخاخ", "بخ على رجليك وهوما نقيين وناشفين، وخليه ينشف قبل الصباط."),
               ("breath-real-1.webp", "طول النهار: الخلاصة", "تبع طريقة الاستعمال المكتوبة على العلبة.")]
    body = f"""
<section class="hero lp-hero"><div class="wrap">
<div>
<span class="hud">Oxyderma · Pack Fresh 360°</span>
<h1>فريش من الراس <span class="glow">حتى الرجلين</span></h1>
<p class="lead">تلاتة ديال المنتجات ضد الريحة فباك واحد: الرجلين، العرق والفم. بثمن أرخص من إلا شريتيهم بوحدهم.</p>
<div class="price-line"><b>{price} DH</b><span>· بلاصة <s>{total} درهم</s> · جوج باكات بـ{p["offers"][1]["price"]}</span></div>
<div class="acts"><a class="btn" href="#order">اطلب الباك · الدفع عند الاستلام</a></div>
<div class="stats"><div><b>3</b><span>منتجات فباك واحد</span></div><div><b>{total - price} DH</b><span>كتوفر</span></div><div><b>0 DH</b><span>قبل الاستلام</span></div></div>
</div>
<div class="stage" aria-hidden="true">
<div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
<div class="core"></div><div class="scan"></div>
<div class="trio">
<figure class="p cream"><img src="{pre}img/hero-cream-v2.webp" alt="" width="490" height="420"></figure>
<figure class="p spray"><img src="{pre}img/hero-spray-v2.webp" alt="" width="300" height="900"></figure>
<figure class="p breath"><img src="{pre}img/hero-breath-v2.webp" alt="" width="257" height="780"></figure>
</div>
<div class="chip c1"><span class="hud">Fraîcheur</span>طول النهار</div>
<div class="chip c2"><span class="hud">Pack</span>3 منتجات</div>
<div class="chip c3"><span class="hud">Livraison</span>مجاني · الدفع عند الاستلام</div>
</div>
</div></section>

<section class="s"><div class="wrap">
<span class="hud">Le problème</span><h2>الريحة ماشي غير فالرجلين</h2>
<p style="color:#c4cbf2;max-width:720px">ريحة الرجلين ملي كتحيد الصباط، العرق والريحة تحت الباط فنهار طويل، وريحة الفم ملي كتهضر مع الناس. Pack Fresh 360° كيجمع ليك الحل ديال التلاتة فبلاصة وحدة.</p>
</div></section>

<section class="s"><div class="wrap">
<span class="hud">Le pack</span><h2>شنو كاين فالباك؟</h2>
<div class="pain">{"".join(f'<div class="reveal"><img src="{pre}img/{im}" alt="{E(a)}" loading="lazy" width="1080" height="1350"><span><i>0{i+1}</i><b>{E(a)}</b><p>{E(b)}</p></span></div>' for i,(im,a,b) in enumerate(items))}</div>
</div></section>

<section class="s"><div class="wrap split">
<figure class="reveal"><img src="{pre}img/{p["img"][0]}" alt="{E(p["name"])}" loading="lazy" width="1080" height="1350" style="width:100%;height:auto;border-radius:22px"></figure>
<div>
<span class="hud">Le prix</span><h2>تلاتة منتجات بثمن واحد</h2>
<div class="feat">{"".join(f'<div><span class="ic">{x["offers"][0]["price"]}</span><div><b>{E(x["name"])}</b><p>{x["offers"][0]["price"]} درهم بوحدو</p></div></div>' for x in singles)}</div>
<p style="font-size:20px;margin-top:18px">بوحدهم: <s>{total} درهم</s> · فالباك: <b class="glow">{price} درهم</b></p>
<div class="lab"><span>التوصيل مجاني</span><span>الدفع عند الاستلام</span><span>للرجال والعيالات</span></div>
</div>
</div></section>

<section class="s"><div class="wrap">
<span class="hud">Mode d’emploi</span><h2>الروتين ديالك كل نهار</h2>
<div class="stepcards">{"".join(f'<div class="reveal"><img src="{pre}img/{im}" alt="{E(a)}" loading="lazy" width="1080" height="1350"><span><i>0{i+1}</i><b>{E(a)}</b><p>{E(b)}</p></span></div>' for i,(im,a,b) in enumerate(routine))}</div>
<p style="text-align:center;margin-top:26px"><a class="btn" href="#order">بغيت الباك</a></p>
</div></section>

<section class="s" id="order-sec"><div class="wrap order-wrap">
{order_form(p, "lp", f"باك بـ{price} درهم · جوج باكات بـ{p['offers'][1]['price']} درهم")}
</div></section>

<section class="s"><div class="wrap" style="max-width:820px">
<span class="hud">Précautions</span><h2>احتياطات</h2>
<ul style="color:#c4cbf2;line-height:2">{"".join(f"<li>{E(w)}</li>" for w in p["warnings"])}</ul>
</div></section>

<section class="s"><div class="wrap" style="max-width:820px">
<span class="hud">Questions fréquentes</span><h2>أسئلة متكررة</h2>{faq_html(p["faq"] + FAQ_STORE[:3])}
</div></section>

<section class="final"><div class="wrap">
<h2>فريش من الراس حتى الرجلين</h2>
<p>الدفع عند الاستلام · التوصيل مجاني لجميع المدن</p>
<a class="btn" href="#order">اطلب الباك</a>
</div></section>

<div class="sticky"><b></b><a class="btn" href="#order">اطلب دابا</a></div>
{MODAL}
"""
    tail = f'<footer><div class="wrap"><div class="cp">© 2026 Oxyderma · Votre bien-être, notre priorité.</div></div></footer>\n<script>window.OXY_PAGE_SKU={json.dumps(sku)};window.OXY_BOT_MODE="lp"</script><script src="{pre}assets/app.js"></script>\n<script src="{pre}assets/bot-data.js"></script><script src="{pre}assets/bot.js?v={BOTV}" defer></script>\n</body></html>\n'
    open(os.path.join(OUT, "lp", p["slug"] + ".html"), "w").write(h + body + tail)

landing_pack()
print("pack landing built")

# ---------- Assistant bot data (from content.py + products.json only) ----------
# Packs shown by the bot. Empty until the pack exists in Space Seller with its own SKU (see PLAN-pack.md).
PACKS = [{"name": "Pack Fresh 360°", "tag": "فريش من الراس حتى الرجلين: الرجلين، العرق والفم فباك واحد، بثمن أرخص.",
          "skus": ["foots-deodorizer", "deodorant", "fresh-breath"], "price": 399, "url": "/products/pack-fresh-360#order"}]

def bot_data():
    prods_d = {}
    for p in prods():
        prods_d[p["sku"]] = {"name": p["name"], "slug": p["slug"], "tag": p["tag"], "intro": p["intro"],
            "benefits": [list(b) for b in p["benefits"]], "ingredients": [list(i) for i in p.get("ingredients", [])],
            "how": p["how"], "warnings": p.get("warnings", []), "offers": p["offers"],
            "monthsPerUnit": p.get("months_per_unit")}
    problems = [
        {"t": "👣 ريحة الرجلين", "sku": "foots-deodorizer"},
        {"t": "💧 العرق والريحة", "sku": "deodorant"},
        {"t": "💊 كنعرق بزاف", "sku": "anti-transpirant"},
        {"t": "😮‍💨 ريحة الفم", "sku": "fresh-breath"},
        {"t": "🦷 اللثة والفم", "sku": "mint-mouth"},
        {"t": "🔴 حبوب الظهر والصدر", "sku": "acne-corps"},
        {"t": "💪 وجع العضلات والمفاصل", "sku": "anti-douleur"},
        {"t": "🩲 الحكة والتسلخات", "sku": "anti-friction"},
    ]
    d = {"base": "/", "logo": "/img/logo-white.png", "order": ORDER, "products": prods_d, "problems": problems, "packs": PACKS}
    return "window.OXY_BOT=" + json.dumps(d, ensure_ascii=False) + ";\n"

open(os.path.join(OUT, "assets", "bot-data.js"), "w").write(bot_data())
print("bot data built")
