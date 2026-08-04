# PB Bake House — UI Redesign Notes

Frontend-only redesign. **The backend is byte-for-byte identical to what you sent me** —
verified with `diff -rq`. No route, schema, `.env` key, middleware or API contract was touched.

---

## Files changed

| File | Change |
|---|---|
| `frontend/css/style.css` | **Rewritten** — full design system |
| `frontend/js/ui.js` | **New** — presentation-only helpers |
| `frontend/js/main.js` | Edited — markup inside 4 render functions only |
| `frontend/index.html` | Rewritten |
| `frontend/menu.html` | Rewritten |
| `frontend/product.html` | Rewritten |
| `frontend/login.html` · `register.html` | Rewritten |
| `frontend/checkout.html` | Edited — head, step bar, styling |
| `frontend/about.html` | Edited — new sections |
| `frontend/track.html` · `success.html` | Edited — head + styling |
| `admin/css/admin.css` | **Rewritten** |
| `admin/index.html` | Edited — theme switch, copy |

Nothing else. `backend/` untouched.

---

## The safety trick worth knowing about

Your codebase has `var(--blue)`, `var(--red)`, `var(--ink)` etc. hardcoded inside dozens of
JavaScript template strings across `main.js`, `checkout.html`, `track.html` and `admin.js`.
Editing all of those by hand would have been the single most likely way to break something.

So instead of chasing them, I **remapped the variables themselves**:

```css
--blue       → #8B4513   /* chocolate brown */
--blue-dark  → #6B3410
--blue-light → #FFF5E6   /* cream */
--red        → #9E2A2B   /* wine */
--ok         → #1F7A5C   /* forest */
--ink        → #2D1B12
--line       → #EADFD3
```

Every existing inline style inherits the new palette automatically, and dark mode works
everywhere for free because it overrides the same token set. Zero logic risk.

**Consequence:** if you later add markup using `var(--blue)`, you get brown, not blue.
The names are legacy; the values are the brand.

---

## Design system

- **Palette** — exactly as you specified. Background `#FFF8F2`, cream `#FFF5E6`,
  chocolate `#4E342E`, coffee `#6D4C41`, primary `#8B4513`, gold `#D4AF37`, dark `#2D1B12`.
- **Type** — Playfair Display for headings, Poppins for body.
- **Radii** — 18–24px, exposed as `--r-sm` / `--r` / `--r-lg`.
- **Signature motif — the oven arch.** Hero banner, category cards and the product-detail
  image all use an arched top with a traced gold hairline inset. It comes from oven mouths
  and patisserie windows, and from the arch in your first reference image.
- **Secondary motif** — a gold hairline rule with a small rotated-square node, used for
  section eyebrows and dividers.

## Dark mode

Toggle in the navbar (storefront) and topbar (admin). Saved to `localStorage` under
`pb_theme` and applied by a blocking script in `<head>`, so there is no white flash on load.

---

## Three places I deviated from the brief — deliberately

**1. Testimonials show real reviews, not invented ones.**
You asked for a testimonial slider. Writing fake customer quotes for a real, named business
with a real address is something I wasn't willing to ship. Instead the homepage pulls actual
reviews via your existing `/reviews/:productId` endpoint for the featured products, keeps
those rated 4+ with a comment longer than 12 characters, and caps at 8. **If there are no
qualifying reviews, the entire section hides itself** — so it will look empty until you have
reviews, which is the honest outcome.

**2. The About page has no invented team members or awards.**
"Meet the team" cards with stock photos and made-up names would be a liability on a business
site. The section describes the four jobs instead — Breads, Cakes, Pastry, Delivery — with no
names attached. There's an HTML comment marking exactly where to drop in real photos and names.
I skipped awards entirely and leaned on your genuine FSSAI and GST credentials instead.

The **gallery is real**: it pulls actual product photos from `/products`. Nothing staged.

The **statistics row** uses only numbers I could verify from your own `site-config`:
100% eggless, 100% vegetarian, your real `eta_minutes`, your real `max_km`. No inflated
"10,000 happy customers".

**3. The newsletter box and "social login" do real things.**
There is no newsletter endpoint in your backend and no OAuth. Rather than ship a form that
silently throws input away, the footer signup validates the address and opens WhatsApp with it
pre-typed. The login page's social row became "Order as guest" and "Order on WhatsApp" — both
of which actually work today.

If you'd rather have a real mailing list, that needs a backend route and I'd be glad to spec it.

---

## What I verified

- `node --check` passes on all 3 JS files **and** every inline `<script>` block across all 9 pages.
- All 9 storefront pages plus the admin dashboard render in headless Chromium with
  **zero JavaScript errors**, at 1440px and at 390px mobile.
- **Every `getElementById` and `querySelector('#…')` reference resolves** — audited
  programmatically across storefront and admin.
- **Every inline `onclick`/`onchange` handler resolves** to a defined function.
- **All 41 API routes are unchanged** — none added, none removed, none altered.
- No CSS class is used in markup without a matching rule.

## What I could not verify

I had no database, so I could not exercise real login, checkout, payment or order tracking
end to end. The rendering was tested against a mock API. **Please click through a real order
on a staging copy before going live** — particularly checkout, since it has the most moving
parts (Leaflet map picker, coupon logic, delivery quoting, the Razorpay modal).

Two other notes:

- Google Fonts, Leaflet, OpenStreetMap and Razorpay are blocked in my sandbox, so those
  loaded as fallbacks in my screenshots. They will work normally for you. It does mean I have
  not actually seen the site in Playfair and Poppins — worth a look on your end.
- `/socket.io/socket.io.js` 404s in my preview because that file is served by your Express
  server at runtime. This is pre-existing and expected.

---

## Small things you may want to change

- Hero copy is currently "Baked this morning. At your door by evening." — swap freely in
  `index.html`.
- The `about.html` story text is the original copy, lightly reformatted. It reads well but
  it's yours to rewrite.
- Feature card icons are emoji. If you want a proper icon set, Lucide SVGs would drop in
  cleanly where the `.fi` divs are.


---
---

# Round 2 — Content management, Custom Cakes, occasions

All backend changes are **additive and backward-compatible**, verified by running
your original backend and the modified one side by side against identically
seeded databases and diffing every response.

## Verification result

```
OK 200/200  /api/site-config            (+['settings'])
OK 200/200  /api/products               (+['occasions'])
OK 200/200  /api/products/categories
OK 200/200  /api/coupons/active
OK 200/200  /api/banners
OK 200/200  /api/admin/dashboard, notifications, analytics, customers,
            coupons, reviews, staff, expenses, audit, banners/all
ISSUES: NONE — every existing endpoint matches the original
```

The only two differences are **added fields**. Nothing was removed, renamed or
re-typed. Schema migrations re-ran clean on a second boot.

End-to-end (real MariaDB, real Express, real browser): **27/28 checks passed.**
The one failure was "category cards use images (0)" — correct behaviour, because
your seed data has `image=''` on every product. Proven separately by uploading a
category image through the admin UI and watching it appear on the homepage.

## Your Banners page — verified before extending

Full CRUD already existed and worked: `GET /banners`, `GET /banners/all`,
`POST` with upload, `PATCH`, `DELETE`, plus a working table and modal in the
sidebar. It was extended, not rebuilt.

## Backend changes

**New table** — `custom_cake_requests`.

**New columns** (each checked against `information_schema` first, so re-running is safe):

| Column | Default | Why existing behaviour is unchanged |
|---|---|---|
| `banners.slot` | `'hero'` | Existing banners keep appearing in the hero carousel |
| `banners.cta_label` | `''` | Optional button text |
| `products.occasions` | `''` | Empty = product appears in no collection |
| `categories.description` | `''` | Optional |

**New file** `routes/content.js`, mounted at `/api` **after** the existing routers so
no existing path can be shadowed:

- `GET /categories`, `GET /categories/all`, `POST /categories`, `PATCH`, `DELETE`
- `GET /settings`, `GET /settings/public`, `PUT /settings`, `POST /settings/image`,
  `POST /settings/about-image`, `DELETE /settings/:key`
- `GET /occasions`, `PATCH /occasions/:id`
- `POST /custom-cakes`, `GET /custom-cakes/track/:ref`, `GET /custom-cakes`,
  `PATCH`, `DELETE`

**Edits to existing files, all additive:**
- `server.js` — one line mounting the new router
- `routes/misc.js` — `/banners` gained an **optional** `?slot=` filter (without the
  param the response is exactly as before); `site-config` gained a `settings` object
- `routes/products.js` — one **optional** `?occasion=` filter
- `middleware/upload.js` — four new upload folders; the existing two untouched

Nothing was changed in `routes/orders.js`, `routes/auth.js`, `routes/admin.js`,
`config/db.js`, `middleware/auth.js` or `utils/`.

### One thing worth knowing

`notifications.type` is an ENUM. My first version wrote `'custom_cake'` to it and
custom cake submissions failed with a 500. The ENUM already contained
`custom_order`, so that is what is used now — **no schema change was needed**.
If you ever add new notification types, that ENUM has to be extended first.

## Admin — new pages

- **Categories** — upload artwork per category. Categories that exist only as product
  strings are listed too, so you can add art without creating records by hand.
- **Occasions** — tick boxes to tag products (Birthday, Anniversary, Wedding, Baby
  shower, Congrats, Thank you). Writes only the `occasions` column.
- **Custom Cakes** — enquiry pipeline with status, quoted price, internal notes, and
  the customer's reference photo. New enquiries hit your existing notification bell.
- **Site Images** — payment image (with a show/hide toggle), three About-page images,
  custom-cakes banner. Upload and remove.
- **Banners** — now has four slots: Hero, New Arrivals, Offers, Promotional, with a
  dropdown to move banners between them.

`admin/js/admin-content.js` is a **new file** loaded after `admin.js`. It reuses the
existing `api()`, `toast()`, `openModal()`, `NAV`, `RENDER` and `go()`. **No line of
`admin.js` was modified.**

## Storefront

- Category cards read admin artwork, falling back to a real product photo from that
  category, then to a plain tile. Never hardcoded.
- Occasion collections on the homepage. A collection with nothing tagged stays hidden,
  so there are no dead links.
- Menu accepts `?occasion=` with removable filter chips.
- Product pages show **related products** (same category) and **recently viewed**
  (local only — a list of ids in `localStorage`, nothing sent anywhere).
- Homepage banner slots for New Arrivals, Offers and Promotional. An empty slot stays
  hidden rather than showing a blank frame.
- **Custom Cakes page** — drag-and-drop reference photo, flavour, weight, date,
  message, instructions. Only name and phone are required, matching how checkout now
  behaves. Returns a reference number.
- Payment popup rebuilt: large two-line Pay button, optional admin image, close
  button, Escape to dismiss.

## Still not done

- Cart drawer improvements beyond the earlier redesign
- Search autocomplete (the search box works; it has no typeahead)
- Admin analytics additions: visitors tracking and PDF export. **Visitors needs a
  tracking mechanism that does not exist yet** — it would mean logging page views,
  which is a real decision about storage and privacy, not just a UI change. Excel/CSV
  export already exists at `/admin/reports/:type`.
- Image compression on upload. Files are stored as-is; adding `sharp` would mean a new
  dependency.

## Before you go live

I had no access to your real data, only seeded test data. Please click through a real
order and a real payment on a staging copy first. Back up your database before the
first boot with these changes — the migrations are additive and idempotent, and I
tested them twice, but a backup costs nothing.


---
---

# Round 3 — Cake gallery, typography, final polish

**22/22 end-to-end checks passed** against real MariaDB, real Express, real browser.
Backend regression re-run: **every existing endpoint still matches the original.**

## 1. Custom cake gallery

New table `custom_cake_designs`. Admin uploads sample designs; customers browse
them first, pick one, and the form pre-fills from it.

**Admin -> Cake Gallery:** upload with photo, title, description, occasion,
starting price, flavours and weights offered. Edit, hide/show, delete, and
reorder with up/down arrows (saved via `PUT /custom-cake-designs/order`).

**Customer flow:** gallery at the top of the Custom Cakes page. Choosing a design
shows a banner in the form and **narrows the flavour and weight dropdowns to what
that design actually offers** — so nobody picks a combination you do not make.
There is a "Describe your own" escape hatch for a blank brief.

The enquiry records `design_id` and `design_title`, so the admin sees which
gallery design each request came from. With no designs uploaded the section stays
hidden and the page behaves exactly as before.

### Bug found and fixed during testing

Hiding a design did not hide it. `toggleDesign(id, 0)` sends JSON `{is_active: 0}`,
and the checks `0 === '0'`, `0 === false` and `String(0) === 'false'` are all false,
so a numeric zero fell through to `1`. Multipart forms send `'0'` as a string while
JSON sends a real `0`, and the old code only handled the string. There is now a
single `boolish()` helper covering `0 / '0' / false / 'false' / no / off`, unit-tested
across ten input shapes, used by every toggle in the file.

## 2. Typography — Manrope + Inter

Headings are **Manrope ExtraBold (800)**, body is **Inter**. Both load from Google
Fonts in one request.

**On Satoshi:** it is a Fontshare font, not Google Fonts. Using it means either a
commercial licence or self-hosting the files, which I cannot do for you here — so
I used Manrope, which you listed as the alternative. If you buy Satoshi later,
swap `--font-display` in `frontend/css/style.css` and `admin/css/admin.css`.

Playfair had italics that Manrope does not. Every italic accent became weight-800
plus gold, which reads as emphasis in a geometric sans the way italic did in a serif.

## 3. Logo — bigger and completely static

64px on desktop (was 50px), 52px on mobile; wordmark 25px. The nav grew to 94px to
hold it. The logo now carries `transition:none`, no transform, no hover state, and
no scroll-shrink. Verified in-browser: `transition=none, animation=none`.

Everything else keeps its motion — cards lift, buttons sweep, images scale on hover,
sections reveal on scroll, the availability dot pulses.

## 4. Date label

Now **16px, sentence case**: "When do you need it? (DD/MM/YYYY)". The checkout
delivery date and time slot got the same treatment. All form labels across the site
went from 10px uppercase to 13.5px sentence case — more legible and more consistent.

## 5. Availability

**"100% Slots Available" does not exist anywhere in this codebase** — I searched every
HTML, JS and CSS file. You may be seeing it on a deployed build that predates this
work, or remembering it from elsewhere. Tell me where you spotted it and I will
remove it.

I implemented the intent regardless. The Custom Cakes page now leads with
**"Check availability before booking"** and explains that dates fill up. The step
strip reads Pick a design -> We check the date -> We quote and bake. The confirmation
states plainly: **"This is an enquiry, not a confirmed order"**, and that you will
confirm availability and price before anything is final.

## 6. Finishing

Mobile verified at 390px across home, menu, custom cakes, checkout, about and track:
**zero horizontal overflow on every page.** No JS errors anywhere.

## Still not done

Search autocomplete, cart refinements, upload-time image compression (needs `sharp`),
and visitor analytics (needs a page-view tracking mechanism that does not exist —
a real storage and privacy decision, not a UI change).

## Before going live

Back up your database. Run `npm install` in `backend/`. Click through one real order
and one real payment on staging — I only ever had seeded test data.


---
---

# Round 4 — Final pre-launch changes

**33/33 checks passed.** Backend regression re-run clean; the cake gallery suite
re-run at 22/22.

## Contact number -> 8971727805

Changed at the source rather than page by page. `backend/.env`:

```
CONTACT_WHATSAPP=918971727805
CONTACT_PHONE=8971727805
```

`site-config` now also returns `contact_phone`, falling back to the WhatsApp number
with the country code stripped so it can never be empty. Every consumer — WhatsApp
button, Call button, About page, footer, newsletter deep link — reads from that one
value, so there is a single place to change it in future.

The old number appears nowhere: verified across home, About, Custom Cakes, Checkout
and Track. One stale reference survived in a code comment on `about.html`; that is
updated too.

**These are the only two lines changed in your `.env`.**

## Floating contact icons

Now four, top to bottom: **Google Maps, Call, Instagram, WhatsApp.**

Verified in-browser that all four share size (56px), radius (50%), spacing (14px),
shadow and hover transition. Only the fill differs, so each brand stays recognisable
while the set reads as one family. The Call button is `tel:8971727805`, wired from
site-config.

The float animation keeps its staggered delays — that is deliberate, and reordered to
match the new visual order. It is cosmetic only; the underlying spacing is a uniform
14px, confirmed by re-measuring with the animation frozen.

Mobile: all four fit on screen at 390px with no overflow.

## Google Maps icon

Was a gold gradient. Now a white button carrying a pin drawn in Google's own palette
— `#EA4335` red, `#4285F4` and `#1A73E8` blue, `#34A853` green, `#FBBC04` yellow —
so it reads as Maps at a glance. It is an original SVG built in those colours, not a
copy of Google's logo asset, which keeps you clear of their trademark rules while
still being instantly recognisable.

## Date label and placeholder

The label is now **17.5px** (16px on mobile), and the placeholder reads **DD-MM-YYYY**
in uppercase with letter-spacing.

**Worth understanding, because it constrains what is possible here:** a native
`<input type="date">` ignores the `placeholder` attribute entirely. The grey
"dd-mm-yyyy" you were seeing is drawn by the browser itself and cannot be set that way.

So while the field is empty its text is made transparent and our own uppercase
placeholder is shown on top; the moment a date is picked the overlay clears and the
browser renders the value. This works in Chrome, Safari, Firefox and Edge, and keeps
the native calendar picker — which matters most on phones.

**The one limit:** once a date is chosen, the browser displays it in the user's own
locale format (`20/08/2026` for en-IN, `08/20/2026` for en-US). No CSS or JavaScript
can override that on a native date input. The only way to force DD-MM-YYYY everywhere
would be to drop `type="date"` for a text field with manual parsing — which would cost
you the mobile date picker. I judged that a bad trade, but say the word and I will
switch it.

## Header info bar

"100% eggless, always" -> **"100% Eggless, Available"**.

## Before launch

Back up the database. Run `npm install` in `backend/`. Click through one real order
and one real payment on staging — everything above was tested against seeded data,
never your live catalogue.


---
---

# Round 5 — Premium visual pass

**23/23 visual checks + 8/8 functional checks passed.** Backend untouched this
round; regression suite re-run clean.

## Zero functionality changed — and proved, not assumed

I edited product card *markup*, so I clicked through the real flows rather than
trusting the CSS:

```
OK  clicking "Add to cart" adds an item (0 -> 1)
OK  cart badge shows '1'
OK  wishlist toggle works
OK  cart drawer lists the item
OK  "Buy now" navigates to checkout.html
OK  checkout has 1 item in cart
OK  checkout form and place-order button intact
OK  product page add-to-cart works
```

The `Cart.add(payload)` calls are byte-identical to before. Only class names and
button labels changed.

## Hero

Now **96vh** — 910px on a 950px viewport, up from a fixed 76px padding block.
Headline runs to 86px. It fills the screen the way the reference sites do.

## Product cards

- Image area is now **4:5 portrait** instead of square — the single biggest lever
  on how expensive a card looks, and what most of your references have in common.
- **Equal height, verified per row**: `[[654,654,654],[654,654,654], ...]` on
  desktop and `[[504,504],[491,491]]` on mobile. Achieved with `align-items:stretch`
  plus `margin-top:auto` on the button row, so a two-line product name never
  shortens its neighbours.
- Swapped translucent glass for **solid white** with a two-layer shadow
  (a tight 1px contact shadow plus a wide soft one). Glass looks cheap over
  photography; solid white with a real shadow is what reads as premium.

## Badge system

One badge per card, highest priority wins, so cards stay clean:

**Sold out → % off → Best seller → New → Popular**

Derived entirely from fields you already store — `is_featured`, `created_at`
(within 21 days), `is_trending`, `offer_price`. **Nothing is written and no extra
request is made.** Eggless keeps its own pill on the opposite corner.

## Animations

Added **image reveal** (fade up out of a soft blur as images scroll in, with a
2.6s failsafe so nothing can stay blurred) and **confetti on order success** —
110 pieces, pure CSS, no library, and it respects `prefers-reduced-motion`.

## Typography

Found and fixed six headings still carrying `font-weight:500` — a leftover from the
Playfair era, where 500 was elegant for a serif but reads as underweight in Manrope.
All display headings are now 800 with tighter tracking. Verified in-browser:
`headings Manrope 800`.

## Also

Nav gained spacing and a finer underline; buttons got softer, deeper shadows and a
consistent lift on hover; section rhythm moved to a fluid `clamp()` scale so spacing
grows with the viewport instead of snapping at breakpoints.

Mobile verified across six pages: **zero horizontal overflow**, cards equal height.

## A note on the references

I took the ideas — full-bleed hero, portrait product imagery, editorial spacing,
restrained type — and built them in your palette. None of the layouts, colours or
copy were copied from Dendara, Little Red Hen or the others.
