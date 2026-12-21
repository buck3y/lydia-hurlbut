# Lydia Hurlbut — Website

Professional single-page site for oracle card readings, spiritual clairvoyance, and Reiki energy healing.
Built on the **Lumina Quartz** design system (Google Stitch export, kept in `stitch-export/`):
milky quartz surfaces, deep amethyst, rose gold accents — Crimson Pro + Commissioner type,
light/dark themes that follow the OS with a manual toggle.

## Files

| File | Purpose |
|---|---|
| `index.html` | All page content & structure |
| `styles.css` | Theme, layout, animations |
| `script.js` | Nav, scroll reveals, counters, form handling |

No build step, no dependencies. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Sections

Hero → marquee → About → Services → How It Works → Pricing → Testimonials → FAQ → Contact/booking → Footer

## Before going live — fill in the placeholders

Search `index.html` for these and replace with real info:

1. **Contact details** — email, phone, city, hours (in the `#contact` section, marked with `TODO`)
2. **Social links** — Instagram / Facebook / YouTube `href="#"` placeholders
3. **Pricing** — $60 / $120 / $90 are example prices
4. **Testimonials** — replace sample quotes with real client words (with permission)
5. **Stats** — "15+ years", "2,400+ readings" in the hero are placeholders
6. **Photo** — the About section uses a styled placeholder; swap the
   `.portrait-placeholder` div for `<img src="lydia.jpg" alt="Lydia Hurlbut" />`
7. **Booking form** — currently shows a demo confirmation. To receive real
   submissions without a backend, use a form service (e.g. formspree.io) and set
   the form's `action` (see the comment inside the `<form>` tag in `index.html`)

## Deploy options

Any static host works: GitHub Pages, Netlify, Vercel, Cloudflare Pages, or plain
shared hosting — just upload the three files.

## Accessibility & robustness notes

- Scroll-reveal animations only hide content when JavaScript is on
  (`.js` class on `<html>`), so no-JS visitors and search crawlers see everything.
- `prefers-reduced-motion` disables animations.
- Semantic landmarks, labeled form fields, aria-live form status.