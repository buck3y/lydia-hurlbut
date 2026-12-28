# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Website for Lydia Hurlbut's intuitive card readings and Reiki, in Thousand Oaks and remote. Plain HTML, CSS and JS with no build step, dependencies, linter or test suite. `README.md` lists the pages and files and holds the writing rules; read it before changing copy.

## Commands

```bash
# Preview at http://127.0.0.1:8014/
python3 -m http.server 8014 --bind 127.0.0.1

# Preview 404.html, whose paths all start with /lydia-hurlbut/ (needs the folder to have that name)
python3 -m http.server 8014 --bind 127.0.0.1 -d ..    # then open /lydia-hurlbut/404.html

# After editing site.css or any script, raise the cache number on every page
grep -ho '?v=[0-9]*' *.html | sort | uniq -c          # should show one number
sed -i 's/?v=OLD/?v=NEW/g' *.html
```

**Deploying:** GitHub Pages serves the root of `main`, so a push to `main` is live in about a minute at <https://buck3y.github.io/lydia-hurlbut/>. Show large visual changes locally before pushing them.

The repository is public and Pages publishes everything in it, including the Markdown files. Keep private notes about Lydia or her clients out of it.

## Things that have to change together

There are no templates, so shared content is repeated by hand.

- **Header, contact bar and footer** are identical in `index`, `services`, `about`, `contact`, `cards` and `404`, apart from `aria-current` and the absolute paths in `404.html`. Edit all six. The hours, phone number and email are in there too.
- **Theme script:** each page's `<head>` has an inline script that sets `data-theme` before first paint. `site.js` runs the button. Both use `localStorage["lydia-theme"]` and otherwise follow the device.
- **Services and prices** appear in:
  - `SERVICES` in `site.js`
  - the `<option>` text in `contact.html`, which must match `SERVICES` character for character or `?service=` links silently stop preselecting
  - the list in `index.html`, plus `priceRange` in its JSON-LD
  - `services.html`
- **Email address:** also `EMAIL` in `site.js`.
- **Pages:** adding one means updating `sitemap.xml`. `pricing.html`, `faq.html` and `draw.html` only forward old links.
- **Own domain:** moving to one means changing the `/lydia-hurlbut/` paths in `404.html`, the canonical and `og:` URLs on every page, the JSON-LD, `sitemap.xml` and `robots.txt`.

## How the parts connect

**Booking.** `contact.html` has no backend. On submit, `site.js` opens a filled-in `mailto:` and tells the visitor they still need to press send. The form must never claim something was sent. Choosing the intro call hides the in-person/remote choice, because it is a phone call.

`apps-script/Code.gs` is an optional Google Calendar endpoint that is not connected. It needs a `datetime`, which the current form doesn't ask for, so connecting it means adding a date and time field and posting from `site.js`. Its header comment still says to put the URL in `script.js`; that is the old design's file.

**Card pull.** `cards.html` loads `cards.js`, then `reading.js`, then `pull.js`. `pull.js` shuffles `LYDIA_PULL` (25 cards), deals seven, and passes the two chosen titles to `Reading.compose()`. The result links to `contact.html?service=intro&cards=…`, which fills in the message.

`reading.js` was written for an earlier version that asked the visitor a question. The live page passes no text, so only the `open` lines in `SAYS` are shown. The other themes, `careFor` and the stored history are used only by the old `script.js`. If a question box ever comes back, `careFor` (which spots someone in crisis) has to come back with it.

To add a card:
1. Add it to `LYDIA_PULL`, with a `sym` that matches a drawing at `images/cards/<sym>.svg`.
2. In `reading.js`, give its title a letter in `KEY`, add that letter to a group in `KIND`, and write a line for it in every theme in `SAYS`.

**Styling.** Everything is in `site.css`, driven by custom properties on `:root` with dark values under `:root[data-theme="dark"]`. The drawings in `images/ink/` and `images/cards/` are SVGs used as CSS masks (`--i:url(…)`), so they take their colour from CSS, not from the file.

**Old design.** No page loads `styles.css`, `script.js`, `aura.js`, `css/polish-*.css`, or a number of the images. Don't edit them expecting a change, and ask before deleting them.

## Content rules

- Lydia is **intuitive**. Never call her psychic or clairvoyant. Her surname is spelled Hurlbut.
- The site speaks as Lydia: first person, plain and specific. No predictions, no medical advice.
- State only what is confirmed. She is a former nurse, has coached since 2008 and learned Reiki in 2020. Don't add credentials, years of experience or personal history that she hasn't approved.
- Name a service for what it is, with any older name beside it, and say who it is good for and what it costs.
- Don't copy artwork from published oracle decks. The card names follow Kyle Gray's *The Angel Guide Oracle*; the drawings and meanings are the site's own.

## Design direction

Simple and straight to the point: if something doesn't help a person decide or book, leave it out. "Book a free intro call" is the main action, with one solid button per section.

These were tried and turned down, so don't bring them back: purple gradients and auras, paper texture, decorative display fonts, heavy black headings, a numbered 1-2-3 path on the home page, and theatrical card-pull concepts. Inter in soft plum at medium weight was chosen on purpose.

## Checking a change

Look at all five main pages at 360, 390, 768 and 1440px, in light and dark. The bar is 4.5:1 text contrast, 44px tap targets, no sideways scrolling, one `h1` per page, visible focus, and everything usable by keyboard, including the card pull. Then follow every "Book" link and confirm it preselects the right service.
