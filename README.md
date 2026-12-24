# Lydia Space Hurlbut — website

Static site for oracle readings, Reiki healing and intuitive clarity.
Plain HTML / CSS / JS, no build step, served by GitHub Pages:
<https://buck3y.github.io/lydia-hurlbut/>

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: opening, one session in three parts, client notes, card pull |
| `services.html` | The combined session, single-focus options, how a session goes |
| `draw.html` | Free two-card pull (interactive) + free 20-minute consult booking |
| `pricing.html` | Single sessions and bundles |
| `about.html` | Lydia, credentials, and the deck library |
| `faq.html` | Questions people actually ask |
| `contact.html` | Contact form (composes a real mailto) and details |
| `404.html` | Branded not-found page, `noindex`. Uses full `/lydia-hurlbut/` paths so it works at any depth; change them if the site moves to its own domain |

## The path

Everything points one step ahead, never two:

1. Free two-card pull (`draw.html`): no email, no call, theirs to keep.
   One reading a day. The third card can be saved, face down, for the intro
   call; Lydia gets its number (key in `BOOKING-SETUP.md`). Keep the order of
   `LYDIA_PULL` fixed, and add new cards at the end, or the numbers change.
2. Intro session: 20 minutes by phone, free. Offered after a reading, on
   pricing, and as the default on `contact.html`.
3. Deep Dive: 90 minutes, $275. Cards, intuition and energy healing in
   one session. This is the offer; never sell the three as separate services.
   Single Question ($165), Reiki Healing ($175) and bundles sit beside it.

The free pull is the solid button. Links can preselect a session with
`contact.html?service=intro|deep|oracle|reiki|read-restore|full-circle|season`.

## Structure

- `styles.css` — the whole design system, one file: tokens (light + dark),
  layout, components.
- `aura.js` — the slow light on the paper. Sections pick a colour with
  `data-aura="oracle | clair | reiki | lydia | still | night"`.
- `script.js` — theme, menu, booking form, card pull, deck library.
- `reading.js` — the card pull's reading. It only states things that really
  happened (their words, what they deleted, how long they took, the card they
  went back to, the hour, a returning card); anything it can't know, it asks.
  No predictions, no medical advice. Nothing typed is sent or stored. Someone
  in crisis is shown 988 or the DV hotline before any cards.
- `cards.js` — deck and card data. Card meanings are Lydia's own; keep the
  credits.
- `fonts/` — Inter for everything, Caveat for the few handwritten bits. Both
  SIL OFL, self-hosted.
- `images/logo.svg`, `favicon.svg` — the LH mark: shared stem, wave crossbar.
- `images/ink/` — everything drawn by the pen: the three sketches (cards, eye,
  hands), ruled lines, rings, ticks. Used as CSS masks so the ink follows the
  theme. One pen, one hand: add to this set, don't mix in icon packs.
- `images/cards/` — our own drawings for the pull's 25 cards (`LYDIA_PULL` in
  `cards.js`). Names follow The Angel Guide Oracle; its artwork is not ours to
  copy. To complete the 44, add the missing names, a drawing, and lines.
- `apps-script/Code.gs` + `BOOKING-SETUP.md` — the optional Google
  Calendar booking backend. Until `BOOKING_URL` in `script.js` is set, the
  consult form writes a filled-in email instead.

## Design rules (do not regress)

- Fine stationery: smooth ivory, mounted photographs, letters for forms.
  Texture and ornament never sit behind words (NN/g on legibility).
- One solid button per view. Five type sizes at most. Lines of 50 to 75 characters.
- The headline is still on arrival; the light moves only on scroll.
- Violet is the ink and rose gold is the thread. Neither is a flood.
- Each practice keeps its own faint light: oracle lavender, clairvoyance
  blue, Reiki rose.
- Only list cards that exist, with the titles printed on them.
- Never re-hue the photographs; repeated passes ruined them once already.
- Lydia is intuitive. Never call her psychic.
- Copy is Lydia talking: first person, plain, specific. No slogans, no
  predictive claims, no medical advice.
- Motion has a reason (focus, dealing, turning a card). No scroll-in fades.
  `prefers-reduced-motion` stops all of it and hides nothing.
- Body text 4.5:1, large text 3:1, tap targets 44px, visible focus rings.
- Forms never fake a submission.

## Local preview

Any static server works, e.g. `python3 -m http.server 8014` from this
directory. There is no build step; edits are live on refresh.

## Credits

Deck artwork belongs to its publishers (see the deck library on
`about.html`); card meanings are Lydia's paraphrases, not the
publishers' text. Photography of Lydia used with her permission.