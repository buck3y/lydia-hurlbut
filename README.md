# Lydia Space Hurlbut — website

Static site for oracle readings, Reiki healing and intuitive clarity.
Plain HTML / CSS / JS, no build step, served by GitHub Pages:
<https://buck3y.github.io/lydia-hurlbut/>

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: hero, statement, services teaser, testimonial stack |
| `services.html` | The three readings and what a session looks like |
| `draw.html` | Free two-card pull (interactive) + free 20-minute consult booking |
| `pricing.html` | Single sessions and bundles |
| `about.html` | Lydia, credentials, and the deck library |
| `faq.html` | Questions people actually ask |
| `contact.html` | Contact form (composes a real mailto) and details |
| `404.html` | Branded not-found page, `noindex` |

## Structure

- `styles.css` — the whole design system: tokens (light + dark), layout,
  components. Type is Fraunces (display) + Hanken Grotesk (body).
- `script.js` — theme toggle, mobile nav, scroll reveals, card pull,
  consult form, testimonial stack, keyboard support.
- `cards.js` — deck and card data (names, blurbs, attribution). Card
  meanings are Lydia's paraphrases; keep the disclaimer line.
- `images/` — WebP photography, card backs and deck covers.
- `apps-script/Code.gs` + `BOOKING-SETUP.md` — the optional Google
  Calendar booking backend. Until Lydia deploys it, `BOOKING_URL` in
  `script.js` stays empty and the consult form falls back to mailto.

## Design rules (do not regress)

- One teal family + oat paper + quiet olive. No orange, brass, gold,
  purple, blue or pink in any token, literal or image.
- No tracked ALL-CAPS kickers, no middle-dot meta strings, no `→`
  appended to links, no colored single word inside a headline, no
  fade-slide-up on every section, no hover lift on every card.
- Animations are simple; `prefers-reduced-motion` degrades motion,
  never hides content.
- Body text 4.5:1, large text 3:1, tap targets 44px, visible focus rings.
- One primary CTA per page; whitespace isolates it.
- Forms never fake a submission. The contact form composes a mailto;
  the consult form falls back to mailto until `BOOKING_URL` is live.
- Copy stays trauma-informed: no predictive claims, no medical advice.

## Local preview

Any static server works, e.g. `python3 -m http.server 8014` from this
directory. There is no build step; edits are live on refresh.

## Credits

Deck artwork belongs to its publishers (see the deck library on
`about.html`); card meanings are Lydia's paraphrases, not the
publishers' text. Paper texture from GraphicBurger's natural paper
textures pack. Photography of Lydia used with her permission.