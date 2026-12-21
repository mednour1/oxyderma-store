# Plan: Pack "Fresh 360°" (to do once the pack exists)

Name: **Pack Fresh 360°** — "فريش من الراس حتى الرجلين" (fresh from head to toe)
Contents:
- foots-deodorizer — بخاخ مزيل لريحة الرجلين
- deodorant — كريم مزيل العرق
- fresh-breath — خلاصة طبيعية لنفس منعش (chosen: odor theme). Its fiche has no usage/ingredients yet: get them from Space Seller before launch.

Steps when it is ready:
1. Create the pack in Space Seller with its own SKU and price (account manager).
2. Add it to products.json + content.py (product page /products/pack-fresh-360, landing optional).
3. Add the price to functions/api/order.js PRICES (server-side check).
4. Fill PACKS in build.py, e.g.
   {"name": "Pack Fresh 360°", "tag": "...", "skus": ["foots-deodorizer","deodorant","fresh-breath"],
    "price": <price>, "url": "/products/pack-fresh-360#order"}
   -> the bot then offers the pack automatically on each of these products (store + landing)
   and adds a "الباكات" button in the store menu.

Also pending: months_per_unit per product (how long one unit lasts). When confirmed, set it in content.py
and the bot's offer advisor switches to "شهر / شهرين / 3 شهور".

# Later (after the first ad test)
- Group-buy idea parked: not suited to COD (one delivery/call per member, cancellations, no refunds).
- Options to revisit with real data: "اشري مع صاحبك" wording on 2-unit offers; referral code after delivery.
- Ask Abdelkrim how Space Seller counts upsell.
