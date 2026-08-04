# PB Bake House — Bakery E-Commerce + Control Center

A complete bakery ordering platform: a fast, mobile-first **customer storefront** and a real-time **Bakery Control Center** for the owner. Built with Node.js + Express + MySQL, vanilla JS frontend, and Socket.IO for live order alerts.

Colours throughout: **white, blue, red**. Product images, logo and hero are left as clearly-labelled placeholder slots for you to fill in.

---

## What's inside

**Customer storefront** (order in ~3 taps)
- Home, menu (search / sort / category filter), product detail with reviews
- Cart drawer, 3-step checkout, live delivery-charge calculation, coupons
- Order success + live order tracking (real-time status via Socket.IO)
- Login / register, about + contact

**Bakery Control Center** (`/admin`)
- Dashboard: today's revenue (vs yesterday), order counts by status, top sellers, low-stock
- **Real-time NEW ORDER alert with loud sound** (like Swiggy/Zomato)
- **Kitchen Mode**: large-text active-order cards with one-tap status advance
- Orders: filter, search, status dropdown, full order detail
- Deliveries: today's delivery list with map links
- Products: full add / edit / delete, image upload, quick stock +/‑, availability/featured/trending toggles
- Stock management: auto-reduce on order, low-stock email + notification, auto out-of-stock at 0
- Analytics, customers, coupons, banners, reviews (approve/reply)
- Reports (CSV: sales, orders, products, GST, customers), notifications centre
- Expenses, audit log, staff roles (owner/manager/staff), JSON backup

**Delivery pricing** (calculated from the bakery to the customer's pinned location)
- Base **₹40** covers the first **2 km**
- **+₹10 per additional km** beyond 2 km (rounded up)
- Configurable in `.env`; distance uses Google Distance Matrix if you add an API key, otherwise a built-in estimate.

---

## Requirements
- Node.js 18+ (tested on 22)
- MySQL 8+ (uses `JSON_TABLE`)

---

## Setup

```bash
cd backend
npm install
```

Create your environment file from the template:

```bash
cp .env.example .env
```

Then open `.env` and set at minimum:

| Variable | What to set |
|---|---|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Your MySQL connection |
| `JWT_SECRET` | Any long random string |
| `BAKERY_LAT`, `BAKERY_LNG` | **Your real shop coordinates** (get them from Google Maps) |
| `BAKERY_ADDRESS`, `BAKERY_NAME` | Shown to customers |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first owner login (created on first boot) |
| `ADMIN_NOTIFY_EMAIL` | Where new-order emails are sent |
| `SMTP_*` | Your email account (optional — without it, emails are logged to the console) |
| `GOOGLE_MAPS_API_KEY` | Optional, for exact road distances |

> **Important:** the `BAKERY_LAT` / `BAKERY_LNG` in the template are only placeholders. Delivery charges are measured from these coordinates, so set them to your actual bakery location.

Seed sample products and coupons (optional but recommended):

```bash
npm run seed
```

Start the server:

```bash
npm start
```

You'll see:

```
Storefront      http://localhost:5000
Control Center  http://localhost:5000/admin
```

---

## First login
Open `http://localhost:5000/admin` and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`. **Change the password after your first login.**

Staff accounts: have new team members register on the storefront, then set their role under **Control Center → Staff** (owner only).

---

## Filling in your content
The build intentionally ships with blank slots:
- **Products** — add yours under Control Center → Products (or run `npm run seed` for samples). Upload a photo per product; until then a "Photo coming soon" placeholder shows.
- **Logo** — replace the "PB" mark. Add `frontend/images/logo.png` and point the `.logo-mark` to it.
- **Hero image** — add `frontend/images/hero.jpg`; the homepage shows a labelled slot until you do.
- **Prices** — set per product in the admin.

---

## Notes
- All order pricing (item prices, coupons, delivery) is recalculated on the server — client values are never trusted.
- Uploaded images are stored under `backend/uploads/`. Back this folder up along with your database.
- To change the delivery rule, edit the `DELIVERY_*` values in `.env` — no code changes needed.

---

## Project structure
```
backend/    Express API, MySQL schema, Socket.IO, email, delivery engine
frontend/   Customer storefront (static HTML/CSS/JS)
admin/      Bakery Control Center (single-page app)
```

---

## 🔄 Update Log — Bug Fixes & New Features

### Critical bugs fixed (verified against a live MySQL database)
- **Dashboard / search "Illegal mix of collations" error** — fixed the DB connection collation (`utf8mb4_unicode_ci`) and added explicit `COLLATE` on the analytics `JSON_TABLE` joins. Dashboard revenue, order counts, pending/completed counts and top-products now work.
- **"[object Object] is not valid JSON" (Kitchen Mode / order lists / tracking)** — fixed double-parsing of the JSON `items` column with a safe parser.
- **Admin global search** — now works with a live dropdown, Enter key, and a clickable search icon.
- **New-order alarm sound** — rewritten to resume the audio context reliably, play a louder looping ding-dong until dismissed, with an embedded WAV fallback and a 🔊 "test sound" button in the topbar.

### Bakery location
- `BAKERY_LAT` / `BAKERY_LNG` fixed to clean decimals **12.943563, 77.540188** (decoded from Plus Code `WGVR+C3 Bengaluru`). The delivery engine also tolerates values with stray `N/E` suffixes.

### New customer-facing features
- **Floating Location / WhatsApp / Instagram buttons** on every page, animated on scroll.
- **Free delivery** when subtotal ≥ `FREE_DELIVERY_ABOVE` **AND** distance ≤ `FREE_DELIVERY_WITHIN_KM` (both required). Shows "add ₹X more for free delivery" hints + ~30 min ETA.
- **Razorpay** payment option at checkout (`RAZORPAY_PAYMENT_LINK`), with a pay screen on confirmation.
- **Strict validation** — name letters-only, phone exactly 10 digits, email must be `@gmail.com` (enforced on client **and** server).
- **Product cards** now show **Add** + **Buy Now**; Poppins font and richer animations sitewide.
- **Menu** shows active coupon codes (tap to copy).
- **Home** has a trust bar, Instagram-follow 10% discount banner, and a Trusted & Certified partners strip (FSSAI/GST from `.env`).
- **About** rewritten: story, 100% veg / eggless info, worked delivery-pricing examples, embedded clickable map, and contact methods.

### New `.env` keys
`BAKERY_MAPS_URL`, `BAKERY_PLUS_CODE`, `FREE_DELIVERY_WITHIN_KM`, `DEFAULT_DELIVERY_MINUTES`, `RAZORPAY_PAYMENT_LINK`, `RAZORPAY_KEY_ID/SECRET`, `CONTACT_WHATSAPP`, `CONTACT_INSTAGRAM`, `INSTAGRAM_HANDLE`, `INSTAGRAM_FOLLOW_DISCOUNT`, `FSSAI_LICENSE`, `GST_NUMBER`. All changeable without touching code.

---

## 🔄 Update Log — Round 3

### Errors fixed (verified against live MySQL in strict ONLY_FULL_GROUP_BY mode)
- **Orders "Endpoint not found"** — admin was calling `/admin/orders`; corrected to `/orders`. Status + date filters now work.
- **Backup "createObjectURL / Overload resolution failed"** — backup & report downloads now fetch directly, check for errors, and only build the file on success.
- **Reports "not in GROUP BY"** — fixed the customers report and all other GROUP BY queries. All 5 report types + backup return HTTP 200.
- **"Please enter letters only" on valid names** — name validator relaxed (client + server aligned).

### Admin
- **Alarm rings until Accept/Reject** — new-order popup has ✓ Accept / ✕ Reject / View buttons that call the order API and stop the (now much louder, dual-oscillator) alarm.
- **Exact billing** in the order detail: subtotal, discount (+coupon), delivery with explicit FREE label, total paid, payment status.
- **Customer details + location** — Customers page shows latest delivery address, 🗺️ Navigate map link, WhatsApp, and a per-customer order History view.

### Storefront
- **Online-only payment** (Cash on Delivery removed).
- **Mock payment flow** — `PAYMENT_MODE=mock` in `.env`. Order is created as `payment_status=pending`, a secure test-payment modal appears, and only after it succeeds does "Order Placed Successfully" show. Set `PAYMENT_MODE=live` + Razorpay keys later for real payments.
- **Editable quantities in the billing summary** with an "Add more items" link; totals (subtotal, discount with cap, delivery, to-pay) recompute live and match the server exactly.
- **Cursor-follow effects** — a smooth cursor glow/dot site-wide, and the home trust bar reacts to cursor proximity.
- **Font sizes** refined for better hierarchy and mobile scaling.

### Security (payment gateway hardening)
- Stricter rate limit on order placement (30 / 10 min).
- Payment confirmation requires the matching customer phone (ownership check).
- Reduced JSON/body limits to 1 MB, disabled `x-powered-by`, helmet + CORS retained.

### New `.env` keys
`PAYMENT_MODE` (mock|live). All social/delivery/business keys from Round 2 still apply.

---

## 🔄 Update Log — Round 4 (final)

- **Removed the cursor-follow circle.** Hover now gives a clean zoom + glow on trust-bar items, buttons, cards, chips and features.
- **Trust bar enlarged** and restyled; hero section made more compact so the bar stands out.
- **"100% Eggless — Always"** replaces "Eggless options available" everywhere (home, about, features).
- **Register bug fixed** — a bare `name` was resolving to the browser's built-in `window.name`, so `name.value` was always `undefined` and validation failed no matter what you typed. All form fields now use explicit `getElementById` references (register + login).
- **Payment is Razorpay-only** — UPI/netbanking/wallet chips removed from the modal.
- **Payment now gates the order.** The kitchen alarm, admin notification and emails fire **only after payment is confirmed** — unpaid orders never reach the kitchen. `PAYMENT_MODE=mock` in `.env`; switch to `live` + add Razorpay keys when ready.
- **Map location picker** replaces the latitude/longitude inputs. Customers can search a place, tap the map, or drag the marker; the address is reverse-geocoded and auto-fills the address/city/pincode fields. The bakery is shown on the map for reference. "Use My Current Location" is unchanged. Uses Leaflet + OpenStreetMap — **no API key required**.
- **Phone number added** to the About page "Get In Touch" section (tap-to-call + WhatsApp).
- **Typography overhauled** — consistent, professional scale across all headings, body, cards, forms and footer, with proper mobile scaling.
- **"Made by TrionCode Solutions"** credit in the footer. Set your website in `.env` via `DEVELOPER_URL` (currently `#`).

### New `.env` keys
`DEVELOPER_NAME`, `DEVELOPER_URL`

---

## 🔄 Update Log — Round 5

### Fixed
- **Banners uploaded in admin never appeared on the storefront.** Root cause: the homepage had no code to fetch or display them at all. Added a full-width **auto-rotating banner carousel** at the top of the homepage (arrows, dots, 5s autoplay, optional title/subtitle/button overlay). Verified end-to-end: upload → API → image serves → renders.
- **`PAYMENT_MODE` check was case-sensitive** — `Live` wouldn't have matched `live`. Now case-insensitive. (Reset to `mock` as requested.)

### Added / improved
- **Your logo installed** at `frontend/images/logo.png` — optimised from 1.6 MB to 194 KB and given a transparent background so it sits cleanly on the navbar, footer, admin sidebar and browser tab.
- **Bigger navbar** (84 px), **bigger trust bar** (16 px text, more padding), and **bigger feature/partner/value cards**.
- **Better colour + typography** — deeper ink tones, WCAG-friendly secondary text (the grey subtitles are now readable), larger section subtitles, gradient accent headings.
- **Premium animated effects** — flowing gradient borders on hover for cards/features, sheen sweep on buttons, animated underlines on nav links, glow + lift on trust-bar items, floating icons, and scroll-reveal fade-ups. Honours `prefers-reduced-motion`.
- **Admin: delete notifications** — per-item ✕ delete, plus "Clear Read" and "Delete All" bulk actions (new `DELETE /api/admin/notifications/:id` and `DELETE /api/admin/notifications?scope=read|all`).
- **About page contact form now collects the visitor's phone number** (required, validated 10-digit on client *and* server); it appears in the admin notification title.

### Banner tips
Upload from **Admin → Banners**. Best size **1920 × 800 px** (or any wide 21:9–2:1 image).
Images are shown with `object-fit: cover`, so keep the important subject near the centre.

---

## 🔄 Update Log — Round 6

### Fixed
- **Logo not appearing** — the uploaded build was missing the logo loader entirely (the `logo-mark` elements had no IDs and `applyLogo()` didn't exist). Restored; your logo now shows in the navbar, footer, admin sidebar and browser tab.
- **Deliveries "All Time" returned nothing** — the all-time branch fell through to the active-status default. Fixed.

### Hero redesign
- The admin banner now lives **inside the hero on the right (~40%)**, with the headline and buttons on the left (~60%) — no more oversized full-width banner strip.
- On phones the banner moves **above** the text and switches to 16:9 so nothing is cut off.
- If no banner is uploaded, a tidy "BANNER SLOT" placeholder shows instead.

### Lighter colour scheme
Replaced the heavy navy hero with a soft blue→violet→rose gradient, lighter surfaces, softer borders and gentler shadows throughout. Text contrast kept readable.

### Admin: filter everything by date
**Orders, Customers and Deliveries** each now have a date bar with **Today / Yesterday / Last 7 Days / Last 30 Days / All Time** presets plus a **custom From–To range**, and a live summary strip:
- Orders → orders, revenue, active, delivered, cancelled
- Customers → customers, orders, revenue
- Deliveries → deliveries, revenue, delivery fees, average distance

### Mobile-first responsive
Both the storefront and the admin panel were reworked for phones: 2-up product grid with larger tap targets, horizontally scrolling trust bar, full-width cart drawer, single-column checkout, stacked date filters, and horizontally scrollable admin tables.
