# Lydia Hurlbut — website

Lydia's site for intuitive readings and Reiki. Plain HTML / CSS / JS, no build
step, served by GitHub Pages: <https://buck3y.github.io/lydia-hurlbut/>

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Who she is, what a session is, prices, her story, client notes |
| `services.html` | What a reading and Reiki are, each service with its price, questions |
| `about.html` | Her path from nursing to Reiki, interviews, the decks she uses |
| `contact.html` | Booking form (writes a filled-in email) |
| `cards.html` | Free two-card pull |
| `404.html` | Not found. Uses full `/lydia-hurlbut/` paths; change them if the site moves to its own domain |
| `pricing.html`, `faq.html`, `draw.html` | Forward old links to their new pages |

Links can preselect a session:
`contact.html?service=intro|deep|oracle|reiki|read-restore|full-circle|season`.

## Files

- `site.css`: everything visual, light and dark.
- `site.js`: booking form and the dark mode button.
- `pull.js`, `cards.js` (`LYDIA_PULL`), `reading.js`: the card pull.
- `fonts/Inter.woff2`: SIL OFL, self-hosted.
- `images/ink/`, `images/cards/`: our own drawings, used as CSS masks so they
  follow the theme.
- `apps-script/Code.gs`, `BOOKING-SETUP.md`: optional Google Calendar booking.
  Not connected to the form yet.

After editing `site.css` or a script, raise the `?v=` number in the pages.

`styles.css`, `script.js`, `aura.js`, `css/` and some images belong to the
earlier design. No page uses them.

## Rules

- Simple. If it doesn't help someone decide or book, leave it out.
- One solid button per section. "Book a free intro call" is the main action.
- Lydia talking: first person, plain, specific. No slogans, no predictions, no
  medical advice. She is intuitive; never call her psychic.
- Name services for what they are ("Card reading"), with the older name beside
  it. Say what it is, who it is good for, and what it costs.
- Say only what is true of her. She has coached since 2008 and learned Reiki in
  2020. She is a former nurse.
- Dark mode follows the device until someone uses the button.
- Text contrast 4.5:1, tap targets 44px, visible focus rings, works by keyboard.
- Forms never fake a submission.

## Local preview

`python3 -m http.server 8014` from this directory.

## Credits

Card names follow The Angel Guide Oracle by Kyle Gray. The drawings and card
meanings were written for this site and are drafts for Lydia to edit.
Photographs of Lydia used with her permission.
