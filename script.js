// Lydia Hurlbut — site interactions
// Flag JS-enabled so reveal animations only hide content when JS can restore it
document.documentElement.classList.add("js");

// Sticky nav shadow on scroll
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile menu toggle
const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
});

// Close mobile menu when a link is clicked
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Lumina Quartz light/dark theme toggle (initial theme is applied in <head>)
const themeToggle = document.getElementById("themeToggle");
const syncThemeLabel = () => {
  const dark = document.documentElement.dataset.theme === "dark";
  themeToggle.setAttribute(
    "aria-label",
    dark ? "Switch to light theme" : "Switch to dark theme"
  );
};
syncThemeLabel();
themeToggle.addEventListener("click", () => {
  const next =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("lydia-theme", next); } catch (e) {}
  syncThemeLabel();
});

// Reveal-on-scroll animations
const revealables = document.querySelectorAll(".reveal");
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealables.forEach((el) => io.observe(el));

// Animated counters in hero stats
const counters = document.querySelectorAll(".stat-num[data-count]");
const countIo = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(Math.max((now - start) / duration, 0), 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIo.unobserve(el);
    });
  },
  { threshold: 0.6 }
);
counters.forEach((el) => countIo.observe(el));

// Booking form — demo handler.
// TODO: wire to a real backend (e.g. formspree.io) — see comment in index.html.
const form = document.getElementById("bookingForm");
const note = document.getElementById("formNote");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const name = form.name.value.trim().split(" ")[0] || "friend";
  note.textContent = `Thank you, ${name}. Your request has been noted — Lydia will reply within 24–48 hours.`;
  form.reset();
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// LYDIA brand always returns to the top (the fixed nav can't anchor-scroll)
document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// ---- Card pull ----
// Data lives in cards.js (window.LYDIA_CARDS). The fan is dealt at random;
// the visitor chooses two face-down cards; the reading ties back to their
// intention and hands off to the booking form.
const drawFan = document.getElementById("drawFan");
const drawResult = document.getElementById("drawResult");
const drawStartBtn = document.getElementById("drawStart");
const intentionInput = document.getElementById("intentionInput");

const allCards = window.LYDIA_CARDS.flatMap((deck) =>
  deck.cards.map((card) => ({ ...card, deck }))
);

let hand = [];
let picks = [];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function dealHand() {
  hand = shuffle(allCards).slice(0, 6);
  picks = [];
  drawFan.innerHTML = "";
  hand.forEach((card, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "draw-card";
    btn.dataset.deck = card.deck.id;
    btn.setAttribute(
      "aria-label",
      `Face-down card ${i + 1} — choose this card`
    );
    btn.innerHTML = `
      <span class="draw-card-inner">
        <span class="draw-face draw-face-back">
          <img src="images/oracle-card-back.webp" alt="" aria-hidden="true" />
        </span>
        <span class="draw-face draw-face-front">
          <span class="mini-deck">${card.deck.name}</span>
          <span class="mini-title">${card.title}</span>
        </span>
      </span>`;
    btn.addEventListener("click", () => pickCard(i, btn));
    drawFan.appendChild(btn);
  });
  drawFan.hidden = false;
  drawResult.hidden = true;
  drawResult.innerHTML = "";
}

function pickCard(i, btn) {
  if (picks.includes(i) || picks.length >= 2) return;
  picks.push(i);
  btn.classList.add("flipped");
  btn.disabled = true;
  if (picks.length === 2) {
    drawFan.querySelectorAll(".draw-card").forEach((b) => (b.disabled = true));
    setTimeout(showReading, 700);
  }
}

function tieText(a, b, intention) {
  const opening = intention
    ? `You came in carrying “${intention}” — and the cards came up ${a.title} and ${b.title}. `
    : `The cards came up ${a.title} and ${b.title}, and they rhyme. `;
  return `${opening}Both point at the same turning point in your story: ${a.title} names what you're carrying, and ${b.title} shows what waits on the other side of it. This draw is a mirror, not a verdict — and however it lands, you are not walking through it alone. A session is where we read it together, in your own words.`;
}

function readCardHtml(card) {
  return `
    <article class="draw-read" data-deck="${card.deck.id}">
      <span class="deck-chip">${card.deck.name} · ${card.deck.author}</span>
      <h3>${card.title}</h3>
      <p>${card.meaning}</p>
      <p class="life">${card.life}</p>
    </article>`;
}

function showReading() {
  const [a, b] = picks.map((i) => hand[i]);
  const intention = intentionInput.value.trim();
  drawResult.innerHTML = `
    ${readCardHtml(a)}
    ${readCardHtml(b)}
    <p class="draw-tie">${tieText(a, b, intention)}</p>
    <div class="draw-actions">
      <a href="#contact" class="btn btn-primary" id="drawToBooking">Bring these into a session</a>
      <button type="button" class="draw-again" id="drawAgain">Shuffle &amp; draw again</button>
    </div>`;
  drawResult.hidden = false;
  drawResult.scrollIntoView({ behavior: "smooth", block: "nearest" });

  document.getElementById("drawToBooking").addEventListener("click", () => {
    const msg = document.getElementById("message");
    msg.value =
      `I drew ${a.title} (${a.deck.name}) and ${b.title} (${b.deck.name}) in the card pull` +
      (intention ? ` while setting the intention “${intention}”` : "") +
      `. I'd like to talk about what they mean for me.`;
  });
  document.getElementById("drawAgain").addEventListener("click", dealHand);
}

drawStartBtn.addEventListener("click", () => {
  dealHand();
  drawFan.scrollIntoView({ behavior: "smooth", block: "center" });
});