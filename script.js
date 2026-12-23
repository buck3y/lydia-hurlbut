// Lydia Hurlbut: site interactions. Plain JS, no build step.

const EMAIL = "lydiahurlbut@gmail.com";
const root = document.documentElement;
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
const calm = () => motionQuery.matches;

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

const mailto = (subject, lines) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Header ---------- */
const nav = document.querySelector(".nav");
const alwaysNight = document.body.classList.contains("night");
const nightScenes = document.querySelectorAll(".dusk, .night-scene, .footer");

function onScroll() {
  nav.classList.toggle("scrolled", scrollY > 24);
  if (alwaysNight) return;
  // the links take night ink while a night scene is passing under them
  const line = nav.offsetHeight / 2;
  const over = [...nightScenes].some((s) => {
    const b = s.getBoundingClientRect();
    // dusk only counts once it is dark enough to need it
    const top = s.classList.contains("dusk") ? b.top + b.height * 0.42 : b.top;
    return top <= line && b.bottom >= line;
  });
  nav.classList.toggle("night", over);
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");
function setMenu(open) {
  links.classList.toggle("open", open);
  root.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
}
toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
links.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !links.classList.contains("open")) return;
  setMenu(false);
  toggle.focus();
});

/* ---------- Theme ---------- */
const themeToggle = document.getElementById("themeToggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
function syncTheme() {
  const dark = root.dataset.theme === "dark";
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  themeColor.content = dark || alwaysNight ? "#170b30" : "#e5d3ff";
}
syncTheme();
themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("lydia-theme", root.dataset.theme); } catch (e) {}
  syncTheme();
});
if (alwaysNight) themeToggle.hidden = true; // the pull is always after dark

/* ---------- The fan on the home page opens when you reach it ---------- */
document.querySelectorAll("[data-fan]").forEach((fan) => {
  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    fan.classList.remove("closed");
    io.disconnect();
  }, { threshold: 0.45 }).observe(fan);
});

/* ---------- Booking form ----------
   No backend: submitting writes the request as an email to Lydia, and says so.
   Links can choose the session: contact.html?service=reiki */
const SERVICES = {
  oracle: "Oracle Card Reading",
  clairvoyance: "Spiritual Clairvoyance",
  reiki: "Reiki Energy Healing",
  deep: "Deep Dive Session (combo)",
  "read-restore": "Read & Restore bundle",
  "full-circle": "The Full Circle bundle",
  season: "Held Through the Season bundle",
};

(function bookingForm() {
  const form = document.getElementById("bookingForm");
  if (!form) return;
  const note = document.getElementById("formNote");
  const params = new URLSearchParams(location.search);

  const wanted = SERVICES[params.get("service")];
  if (wanted) form.elements.service.value = wanted;

  const cards = params.get("cards");
  const intention = params.get("intention");
  if (cards) {
    form.elements.message.value =
      `From the free card pull I drew ${cards}` +
      (intention ? ` while holding the intention “${intention}”` : "") +
      ". I’d like to talk about what they mean for me.";
    const echo = document.createElement("p");
    echo.className = "pull-echo";
    echo.textContent = `You drew ${cards}${intention ? ` while holding “${intention}”` : ""}. I’ve added them to your message.`;
    form.prepend(echo);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      note.textContent = "Almost. I need your name, a valid email, and what you’d like to book.";
      form.reportValidity();
      return;
    }
    const f = form.elements;
    location.href = mailto(`Session request: ${f.service.value}`, [
      `Name: ${f.name.value.trim()}`,
      `Email: ${f.email.value.trim()}`,
      `Session: ${f.service.value}`,
      `Where: ${f.mode.value === "remote" ? "Remote" : "In person"}`,
      "",
      f.message.value.trim(),
    ]);
    note.innerHTML = `Thank you, ${esc(f.name.value.trim().split(" ")[0])}. Your email app should have opened with everything filled in. Press send there and it’s on its way. If nothing opened, write to me at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
  });
})();

/* ---------- The free pull ----------
   Card data lives in cards.js. The pull deals The Angel Guide Oracle, whose
   faces are shown with the rights-holder's permission. Each card carries its
   own light, and the room takes on the colours of the two you choose. */
(function cardPull() {
  const fan = document.getElementById("drawFan");
  if (!fan || !window.LYDIA_CARDS) return;
  const deck = window.LYDIA_CARDS.find((d) => d.id === "angels");
  const result = document.getElementById("drawResult");
  const says = document.getElementById("drawSays");
  const setup = document.getElementById("pullSetup");
  const form = document.getElementById("drawForm");
  const input = document.getElementById("intentionInput");
  let hand = [];
  let picks = [];
  let dealt = false;

  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function layOut() {
    hand = shuffle(deck.cards);
    picks = [];
    dealt = false;
    fan.className = "fan closed";
    fan.innerHTML = hand
      .map((_, i) => `<button type="button" style="--i:${i}" aria-label="Card ${i + 1} of ${hand.length}, face down" disabled><img src="images/card-back.webp" alt="" width="480" height="750" /></button>`)
      .join("");
    says.textContent = "";
  }

  function deal() {
    if (dealt) return;
    dealt = true;
    fan.classList.remove("closed");
    fan.querySelectorAll("button").forEach((b) => (b.disabled = false));
    says.textContent = "Choose two. Don’t think too hard about it.";
    fan.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
  }

  fan.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || btn.disabled || picks.length === 2) return;
    const i = [...fan.children].indexOf(btn);
    picks.push(i);
    btn.disabled = true;
    btn.classList.add("chosen");
    btn.setAttribute("aria-label", `Card ${i + 1}, chosen`);
    if (picks.length === 1) {
      says.textContent = "And one more.";
      return;
    }
    says.textContent = "";
    fan.querySelectorAll("button").forEach((b) => (b.disabled = true));
    const wait = calm() ? 0 : 650;
    setTimeout(() => fan.classList.add("leaving"), wait * 0.4);
    setTimeout(read, wait + 250);
  });

  const cardHtml = (card, n) => `
    <article>
      <div class="flip"><span class="flip-in" data-n="${n}">
        <img class="front" src="${card.art}" alt="${esc(card.title)}" />
        <img class="back" src="images/card-back.webp" alt="" />
      </span></div>
      <h2 tabindex="-1">${esc(card.title)}</h2>
      <p>${esc(card.meaning)}</p>
      <p class="life">${esc(card.life)}</p>
    </article>`;

  function read() {
    const from = [...fan.querySelectorAll(".chosen")]
      .sort((a, b) => picks.indexOf([...fan.children].indexOf(a)) - picks.indexOf([...fan.children].indexOf(b)))
      .map((b) => b.getBoundingClientRect());
    const [a, b] = picks.map((i) => hand[i]);
    const intention = input.value.trim();
    const cards = `${a.title} and ${b.title}`;
    const book = "contact.html?" + new URLSearchParams({ service: "oracle", cards, intention });

    result.innerHTML = `
      <div class="reading-cards">${cardHtml(a, 0)}${cardHtml(b, 1)}</div>
      <p class="tie">${intention ? `You came in carrying “${esc(intention)}”, and the cards came up` : "The cards came up"} ${esc(a.title)} and ${esc(b.title)}. The first names what you’re carrying. The second shows what waits on the other side of it. This is a mirror, not a verdict, and however it lands, you are not walking through it alone.</p>
      <div class="letter paper consult">
        <h2>Keep this going, free, for 20 minutes</h2>
        <p>Before you commit to a full session, sit with me for a call. We talk about what came up in the pull and see if we’re a good fit. No card, no charge, no obligation.</p>
        <form id="consultForm" class="fields" novalidate>
          <div class="two">
            <div class="field"><label for="cName">Name</label><input id="cName" type="text" name="name" required autocomplete="name" /></div>
            <div class="field"><label for="cEmail">Email</label><input id="cEmail" type="email" name="email" required autocomplete="email" /></div>
          </div>
          <div class="field"><label for="cWhen">A time that would suit you</label><input id="cWhen" type="datetime-local" name="when" required /></div>
          <button type="submit" class="btn">Ask for my free call</button>
          <p class="hint">I’ll reply with two or three times. Nothing is booked until you confirm.</p>
          <p class="status" role="status" aria-live="polite"></p>
        </form>
      </div>
      <div class="btn-row">
        <a class="btn btn-line" href="${esc(book)}">Bring these into a full session</a>
        <button type="button" class="text-btn" id="drawAgain">Shuffle and draw again</button>
      </div>`;
    setup.hidden = true;
    fan.hidden = true;
    says.hidden = true;
    result.hidden = false;
    scrollTo({ top: 0, behavior: "instant" });

    const flips = [...result.querySelectorAll(".flip")];
    if (window.Aura) window.Aura.set([a.light[0], a.light[1], b.light[1], b.light[3]], result.querySelector(".reading-cards"));
    if (!calm()) flips.forEach((el, n) => turnOver(el, from[n], n));
    result.querySelector("h2").focus({ preventScroll: true });

    document.getElementById("drawAgain").addEventListener("click", again);
    wireConsult({ cards, intention });
  }

  // Each chosen card travels from its place in the fan, then turns over.
  function turnOver(el, from, n) {
    const to = el.getBoundingClientRect();
    if (from) {
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = Math.min(from.top + from.height / 2, innerHeight) - (to.top + to.height / 2);
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: "none" }],
        { duration: 950, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }
      );
    }
    el.firstElementChild.animate(
      [{ transform: "rotateY(180deg)" }, { transform: "rotateY(0deg)" }],
      { duration: 1100, delay: 700 + n * 450, easing: "cubic-bezier(0.45, 0, 0.15, 1)", fill: "backwards" }
    );
    [...el.parentElement.children].slice(1).forEach((t) =>
      t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 1500 + n * 450, fill: "backwards" })
    );
  }

  function again() {
    result.hidden = true;
    result.innerHTML = "";
    setup.hidden = fan.hidden = says.hidden = false;
    if (window.Aura) window.Aura.clear();
    layOut();
    scrollTo({ top: 0, behavior: "instant" });
    setTimeout(deal, calm() ? 0 : 350);
    fan.querySelector("button").focus({ preventScroll: true });
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); deal(); });
  layOut();
})();

/* ---------- Free consult ----------
   Lydia deploys apps-script/Code.gs under her own Google account and pastes
   the /exec URL here. Until then the form writes an email instead, with
   everything the visitor typed already in it. */
const BOOKING_URL = "";

function wireConsult({ cards, intention }) {
  const form = document.getElementById("consultForm");
  const status = form.querySelector(".status");
  const f = form.elements;
  const soon = new Date(Date.now() + 3600e3);
  f.when.min = new Date(soon - soon.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = "Please add your name, a valid email, and a time that would suit you. That’s all I need.";
      form.reportValidity();
      return;
    }
    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const local = new Date(f.when.value).toLocaleString([], { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const letter = mailto("Free 20-minute consult", [
      `Name: ${name}`, `Email: ${email}`, `A time that suits me: ${local} (${tz})`,
      `Cards: ${cards}`, intention ? `Intention: ${intention}` : "",
    ]);

    if (!BOOKING_URL) {
      location.href = letter;
      status.innerHTML = `Thank you, ${esc(name.split(" ")[0])}. Your email app should have opened with everything filled in. Press send there and it’s on its way. If nothing opened, write to me at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
      return;
    }
    status.textContent = "Sending…";
    try {
      const res = await fetch(BOOKING_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name, email, datetime: new Date(f.when.value).toISOString(), tz, cards, intention }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "failed");
      status.textContent = `You’re pencilled in for ${local}. I’ll confirm by email.`;
      [...f].forEach((el) => (el.disabled = true));
    } catch (err) {
      status.innerHTML = `That didn’t send. <a href="${esc(letter)}">Email it to me instead</a> and I’ll hold the time.`;
    }
  });
}

/* ---------- Deck library (about) ---------- */
(function deckLibrary() {
  const lib = document.getElementById("deckLibrary");
  if (!lib || !window.LYDIA_CARDS) return;
  // the deck whose faces we can show goes first
  const decks = window.LYDIA_CARDS.slice().sort((a, b) => Number(!!b.cards[0].art) - Number(!!a.cards[0].art));

  lib.innerHTML = decks.map((deck) => {
    const faces = !!deck.cards[0].art;
    const by = [deck.author, deck.artist && `artwork by ${deck.artist}`, `${deck.count} cards`].filter(Boolean).join(", ");
    return `
    <article class="deck" data-deck="${deck.id}">
      <div class="deck-head">
        <img class="deck-cover" src="${deck.art}" alt="" width="96" height="138" loading="lazy" />
        <div>
          <h3>${esc(deck.name)}</h3>
          <p class="deck-by">${esc(by)}</p>
          <p class="deck-blurb">${esc(deck.blurb)}</p>
        </div>
        <a class="btn btn-line" href="${esc(deck.buy)}" target="_blank" rel="noopener">Get the deck</a>
      </div>
      <div class="${faces ? "faces" : "titles"}">
        ${deck.cards.map((c, i) => `<button type="button" data-card="${i}" aria-expanded="false"${faces ? ` aria-label="${esc(c.title)}"` : ""}>${faces ? `<img src="${c.art}" alt="" width="350" height="500" loading="lazy" />` : esc(c.title)}</button>`).join("")}
      </div>
      <div class="opened" hidden></div>
      <p class="deck-credit">${esc(deck.credit)}</p>
    </article>`;
  }).join("");

  const close = (article, refocus) => {
    const open = article.querySelector('[aria-expanded="true"]');
    article.querySelector(".opened").hidden = true;
    if (!open) return;
    open.setAttribute("aria-expanded", "false");
    if (refocus) open.focus();
  };

  lib.addEventListener("click", (e) => {
    const article = e.target.closest(".deck");
    if (e.target.closest("[data-close]")) return close(article, true);
    const btn = e.target.closest("[data-card]");
    if (!btn) return;
    if (btn.getAttribute("aria-expanded") === "true") return close(article, false);
    close(article, false);
    const deck = decks.find((d) => d.id === article.dataset.deck);
    const card = deck.cards[Number(btn.dataset.card)];
    const box = article.querySelector(".opened");
    btn.setAttribute("aria-expanded", "true");
    box.innerHTML = `
      ${card.art ? `<img src="${card.art}" alt="" width="350" height="500" />` : ""}
      <div>
        <h3 tabindex="-1">${esc(card.title)}</h3>
        <p>${esc(card.meaning)}</p>
        <p class="life">${esc(card.life)}</p>
        <div class="btn-row">
          <a class="btn" href="contact.html?${esc(new URLSearchParams({ service: "oracle", cards: card.title }))}">Bring this card into a session</a>
          <button class="text-btn" type="button" data-close>Close</button>
        </div>
      </div>`;
    box.hidden = false;
    box.querySelector("h3").focus({ preventScroll: true });
    box.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    lib.querySelectorAll(".deck").forEach((a) => close(a, a.contains(document.activeElement)));
  });
})();
