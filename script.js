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

// Per-page active nav: the site is multi-page, so "current" is the file we're on
(function activeNav() {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (/^[a-z-]+\.html$/.test(href) && href === page) {
      a.classList.add("is-active");
      a.setAttribute("aria-current", "page");
    }
  });
})();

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

if (form) {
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
}

// Pre-fill from the free card pull: draw.html hands over via query params
(function prefillFromPull() {
  if (!form) return;
  const p = new URLSearchParams(location.search);
  const cards = p.get("cards");
  const intention = p.get("intention");
  if (!cards && !intention) return;
  const services = {
    oracle: "Oracle Card Reading",
    deep: "Deep Dive Session (combo)",
    reiki: "Reiki Energy Healing",
  };
  const svc = services[p.get("service")];
  const select = document.getElementById("service");
  if (svc && select) select.value = svc;
  const msg = document.getElementById("message");
  if (msg) {
    msg.value =
      `From the free card pull I drew ${cards || "my two cards"}` +
      (intention ? ` while holding the intention “${intention}”` : "") +
      `. I’d like to talk about what they mean for me.`;
  }
})();

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// ---- In-page navigation: eased, interruptible smooth scroll ----
// Native smooth-scroll feels abrupt when you quick-click through the nav:
// it can't re-target mid-flight. This eases with cubic in-out and
// re-targets cleanly if another link is clicked while moving.
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let scrollRaf = null;

function smoothScrollTo(targetY) {
  if (scrollRaf) cancelAnimationFrame(scrollRaf);
  if (REDUCED_MOTION) {
    window.scrollTo(0, targetY);
    return;
  }
  const startY = window.scrollY;
  const dist = targetY - startY;
  const dur = Math.min(900, Math.max(420, Math.abs(dist) * 0.55));
  const t0 = performance.now();
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    window.scrollTo(0, startY + dist * ease(p));
    if (p < 1) scrollRaf = requestAnimationFrame(step);
    else scrollRaf = null;
  };
  scrollRaf = requestAnimationFrame(step);
}

document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const href = link.getAttribute("href");
  const id = href.slice(1);
  // #top (the LYDIA brand) always returns to the very top
  const target = id === "top" ? null : document.getElementById(id);
  if (id !== "top" && !target) return;
  e.preventDefault();
  const y = id === "top" ? 0 : target.getBoundingClientRect().top + window.scrollY - 84;
  smoothScrollTo(y);
  history.replaceState(null, "", href);
});

// ---- Testimonial stack (home page) ----
// Review cards sit in a dealt stack; the top one flies off to the side as
// the next rises. Auto-cycles, pauses on hover/focus, dots jump anywhere.
(function testimonialStack() {
  const stack = document.getElementById("tStack");
  if (!stack) return;
  const cards = Array.from(stack.children);
  const dotsBox = document.getElementById("tDots");
  const prevBtn = document.getElementById("tPrev");
  const nextBtn = document.getElementById("tNext");
  const n = cards.length;
  let current = 0;
  let timer = null;

  const dots = cards.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "t-dot";
    b.setAttribute("aria-label", `Show testimonial ${i + 1} of ${n}`);
    b.addEventListener("click", () => {
      go(i);
      restart();
    });
    dotsBox.appendChild(b);
    return b;
  });

  function place() {
    cards.forEach((card, i) => {
      const pos = (i - current + n) % n;
      card.style.zIndex = String(n - pos);
      card.style.transform = `translateY(${pos * 16}px) scale(${(1 - pos * 0.05).toFixed(2)}) rotate(${pos % 2 ? 0.8 : -0.8}deg)`;
      card.style.opacity = pos === 0 ? "1" : pos === 1 ? "0.55" : "0";
      card.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === current));
  }

  function go(next) {
    next = ((next % n) + n) % n;
    if (next === current) return;
    const outgoing = cards[current];
    current = next;
    if (!REDUCED_MOTION) {
      const flight = outgoing.animate(
        [
          { transform: "translateY(0px) scale(1) rotate(0deg)", opacity: 1 },
          { transform: "translate(-46vw, 8vh) rotate(-9deg) scale(0.9)", opacity: 0 },
        ],
        { duration: 430, easing: "cubic-bezier(0.4, 0.1, 0.6, 1)", fill: "forwards" }
      );
      // release the card to its invisible back slot once the fly-off lands,
      // but only if this flight finished (a newer one may have taken over)
      setTimeout(() => {
        if (flight.playState === "finished") flight.cancel();
      }, 470);
    }
    place();
  }

  function restart() {
    if (timer) clearInterval(timer);
    if (REDUCED_MOTION) return;
    timer = setInterval(() => go(current + 1), 6500);
  }

  prevBtn.addEventListener("click", () => {
    go(current - 1);
    restart();
  });
  nextBtn.addEventListener("click", () => {
    go(current + 1);
    restart();
  });
  const pause = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };
  [stack, prevBtn, nextBtn].forEach((el) => {
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", restart);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", restart);
  });

  place();
  restart();
})();

// ---- Card pull ----
// Data lives in cards.js (window.LYDIA_CARDS). The fan is dealt at random;
// the visitor chooses two face-down cards; the reading ties back to their
// intention and hands off to the booking form.
const drawFan = document.getElementById("drawFan");
const drawResult = document.getElementById("drawResult");
const drawStartBtn = document.getElementById("drawStart");
const intentionInput = document.getElementById("intentionInput");
const drawSweep = document.getElementById("drawSweep");

// The pull deals from The Angel Guide Oracle — the deck whose
// card faces & titles are shown with the rights-holder's permission.
// Guarded: cards.js only loads on draw.html.
const PULL_DECK =
  (window.LYDIA_CARDS || []).find((deck) => deck.id === "angels") ||
  { cards: [] };
const allCards = PULL_DECK.cards.map((card) => ({ ...card, deck: PULL_DECK }));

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
          <img src="${card.art}" alt="" aria-hidden="true" />
          <span class="mini-deck">${card.deck.name}</span>
        </span>
      </span>`;
    btn.addEventListener("click", () => pickCard(i, btn));
    drawFan.appendChild(btn);
  });
  drawFan.hidden = false;
  drawResult.hidden = true;
  drawResult.innerHTML = "";

  // cinematic entrance: swarm in, shuffle, then spread into the fan
  const cards = Array.from(drawFan.children);
  drawFan.classList.add("dealing");
  drawFan.setAttribute("aria-busy", "true");
  playShuffle(cards);
  const settle = REDUCED_MOTION ? 0 : 2750;
  setTimeout(() => {
    drawFan.classList.remove("dealing");
    drawFan.setAttribute("aria-busy", "false");
  }, settle);
}

// The magician's entrance: a swarm of face-down cards converges on a pile,
// riffles and cuts itself, then spreads into the six-card fan while the
// surplus swarm fades away. Pure WAAPI keyframes, staggered per card.
function playShuffle(cards) {
  if (REDUCED_MOTION || !drawSweep || !cards.length) return;
  const layer = drawSweep;
  layer.innerHTML = "";
  const lr = layer.getBoundingClientRect();
  const stage = drawFan.getBoundingClientRect();
  const px = stage.left + stage.width / 2 - lr.left;
  const py = stage.top + stage.height / 2 - lr.top - 12;

  const N = 16;
  const spans = [];
  for (let i = 0; i < N; i++) {
    const el = document.createElement("span");
    el.className = "sweep-card";
    layer.appendChild(el);
    spans.push(el);

    // land spot in the pile: a slightly messy stack
    const jx = (Math.random() - 0.5) * 26;
    const jy = (Math.random() - 0.5) * 16;
    const jr = (Math.random() - 0.5) * 14;
    const tx = px - 56 + jx;
    const ty = py - 89 + jy;

    // off-screen origin on a ring around the pile, curved approach
    const angle = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const radius = Math.max(window.innerWidth, window.innerHeight) * 1.05;
    const sx = px + Math.cos(angle) * radius - 56;
    const sy = py + Math.sin(angle) * radius - 89;
    const mx = (sx + tx) / 2 + Math.cos(angle + Math.PI / 2) * 90;
    const my = (sy + ty) / 2 + Math.sin(angle + Math.PI / 2) * 90;
    const spin = Math.random() * 140 - 70;

    el.animate(
      [
        { transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${spin.toFixed(1)}deg) scale(0.55)`, opacity: 0, offset: 0 },
        { transform: `translate(${mx.toFixed(1)}px, ${my.toFixed(1)}px) rotate(${(spin / 2).toFixed(1)}deg) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${jr.toFixed(1)}deg) scale(1)`, opacity: 1, offset: 1 },
      ],
      {
        duration: 620,
        delay: i * 42,
        easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
        fill: "forwards",
      }
    );

    // riffle + cut + bridge hop, twice. Left/right halves move opposite.
    const s = i < N / 2 ? -1 : 1;
    const pile = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${jr.toFixed(1)}deg)`;
    el.animate(
      [
        { transform: pile, offset: 0 },
        { transform: `translate(${tx + s * 46}px, ${ty - 8}px) rotate(${jr + s * 5}deg)`, offset: 0.12 },
        { transform: `translate(${tx - s * 8}px, ${ty - 18}px) rotate(${jr - s}deg)`, offset: 0.26 },
        { transform: `translate(${tx + s * 46}px, ${ty - 8}px) rotate(${jr + s * 5}deg)`, offset: 0.4 },
        { transform: pile, offset: 0.5 },
        { transform: `translate(${tx - s * 46}px, ${ty + 6}px) rotate(${jr - s * 5}deg)`, offset: 0.62 },
        { transform: `translate(${tx + s * 8}px, ${ty - 14}px) rotate(${jr + s}deg)`, offset: 0.76 },
        { transform: `translate(${tx - s * 46}px, ${ty + 6}px) rotate(${jr - s * 5}deg)`, offset: 0.9 },
        { transform: pile, offset: 1 },
      ],
      {
        duration: 1050,
        delay: 720,
        easing: "ease-in-out",
        fill: "forwards",
      }
    );
  }

  // spread: the six real cards flip up out of the pile into the fan
  setTimeout(() => {
    drawFan.classList.remove("dealing");
    drawFan.setAttribute("aria-busy", "false");
    cards.forEach((btn, i) => {
      const r = btn.getBoundingClientRect();
      const ddx = px - 58 - r.left;
      const ddy = py - 89 - r.top;
      const jr = (Math.random() - 0.5) * 10;
      btn.animate(
        [
          { transform: `translate(${ddx.toFixed(1)}px, ${ddy.toFixed(1)}px) rotate(${jr.toFixed(1)}deg) scale(0.7)`, opacity: 0, offset: 0 },
          { transform: `translate(${(ddx * 0.45).toFixed(1)}px, ${(ddy * 0.45).toFixed(1)}px) rotate(${(jr / 2).toFixed(1)}deg) scale(0.92)`, opacity: 1, offset: 0.55 },
          { transform: "translate(0px, 0px) rotate(0deg) scale(1)", opacity: 1, offset: 1 },
        ],
        {
          duration: 520,
          delay: i * 70,
          easing: "cubic-bezier(0.25, 0.8, 0.3, 1)",
          fill: "backwards",
        }
      );
    });
    // surplus swarm fades as the fan takes over
    spans.forEach((el, i) => {
      el.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 320, delay: i * 10, fill: "forwards" }
      );
    });
  }, 1800);

  setTimeout(() => {
    layer.innerHTML = "";
  }, 2600);
}

// Two picks: the rest sweep away, your two glide to the middle and turn
function resolveSequence() {
  const btns = Array.from(drawFan.querySelectorAll(".draw-card"));
  if (REDUCED_MOTION) {
    btns.forEach((b, i) => {
      if (picks.includes(i)) b.classList.add("flipped");
    });
    setTimeout(showReading, 120);
    return;
  }
  const stage = drawFan.getBoundingClientRect();
  const cx = stage.left + stage.width / 2;
  btns.forEach((b, i) => {
    if (picks.includes(i)) return;
    const dir = i % 2 === 0 ? -1 : 1;
    b.animate(
      [
        { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
        { transform: `translate(${(dir * (40 + Math.random() * 50)).toFixed(0)}vw, ${(-14 - Math.random() * 18).toFixed(0)}vh) rotate(${(dir * (25 + Math.random() * 25)).toFixed(0)}deg) scale(0.9)`, opacity: 0 },
      ],
      { duration: 520, delay: 60 + i * 50, easing: "cubic-bezier(0.4, 0.05, 0.6, 1)", fill: "forwards" }
    );
  });
  picks.forEach((pi, k) => {
    const b = btns[pi];
    const r = b.getBoundingClientRect();
    // two slots side by side at the middle, not one shared point
    const slot = cx + (k === 0 ? -78 : 78);
    const dx = slot - (r.left + r.width / 2);
    b.animate(
      [
        { transform: "translate(0px, 0px) scale(1)" },
        { transform: `translate(${dx.toFixed(1)}px, -10px) scale(1.16) rotate(${k === 0 ? -2.5 : 2.5}deg)` },
      ],
      { duration: 460, delay: 140, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)", fill: "forwards" }
    );
    setTimeout(() => b.classList.add("flipped"), 640 + k * 340);
  });
  setTimeout(showReading, 640 + 340 + 750);
}

function pickCard(i, btn) {
  if (picks.includes(i) || picks.length >= 2) return;
  picks.push(i);
  // stay face-down with a gold ring until the resolve sequence turns them
  btn.classList.add("chosen");
  btn.disabled = true;
  if (picks.length === 2) {
    drawFan.querySelectorAll(".draw-card").forEach((b) => (b.disabled = true));
    resolveSequence();
  }
}

function tieText(a, b, intention) {
  const opening = intention
    ? `You came in carrying “${intention}” — and the cards came up ${a.title} and ${b.title}. `
    : `The cards came up ${a.title} and ${b.title}, and they rhyme. `;
  return `${opening}Both point at the same turning point in your story: ${a.title} names what you&rsquo;re carrying, and ${b.title} shows what waits on the other side of it. This draw is a mirror, not a verdict — and however it lands, you are not walking through it alone. A session is where we read it together, in your own words.`;
}

function readCardHtml(card) {
  return `
    <article class="draw-read" data-deck="${card.deck.id}">
      ${card.art ? `<img class="draw-read-art" src="${card.art}" alt="Card face: ${card.title}" />` : ""}
      <span class="deck-chip">${card.deck.name} · ${card.deck.author}</span>
      <h3 tabindex="-1">${card.title}</h3>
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
      <a href="contact.html" class="btn btn-primary" id="drawToBooking">Bring these into a session</a>
      <button type="button" class="draw-again" id="drawAgain">Shuffle &amp; draw again</button>
    </div>`;
  drawResult.hidden = false;
  // Move focus to the first card heading so keyboard/screen-reader users
  // land on the reading (tabindex="-1" is set in the readCardHtml template).
  const firstHeading = drawResult.querySelector(".draw-read h3");
  if (firstHeading) firstHeading.focus({ preventScroll: true });
  drawResult.scrollIntoView({ behavior: "smooth", block: "nearest" });

  // Hand the two cards over to the booking page via query params
  document.getElementById("drawToBooking").addEventListener("click", (e) => {
    e.preventDefault();
    const params = new URLSearchParams({
      service: "oracle",
      cards: `${a.title} (${a.deck.name}) and ${b.title} (${b.deck.name})`,
      intention: intention,
    });
    location.href = "contact.html?" + params.toString();
  });
  document.getElementById("drawAgain").addEventListener("click", dealHand);
}

if (drawStartBtn) {
  drawStartBtn.addEventListener("click", () => {
    dealHand();
    drawFan.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* ---------- Deck library ---------- */
(function renderDeckLibrary() {
  const lib = document.getElementById("deckLibrary");
  if (!lib || !window.LYDIA_CARDS) return;
  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  lib.innerHTML = LYDIA_CARDS.map((deck) => {
    const meta = [
      deck.author,
      deck.artist && `artwork by ${deck.artist}`,
      deck.publisher && deck.publisher !== deck.author && deck.publisher,
      deck.year,
      `${deck.count} cards`,
    ]
      .filter(Boolean)
      .join(" · ");
    const art = deck.art || "images/oracle-card-back.webp";
    return `
    <article class="deck-panel reveal" data-deck="${deck.id}">
      <div class="deck-head">
        <img class="deck-art" src="${art}" alt="${esc(deck.name)} — deck cover" loading="lazy" />
        <div class="deck-meta">
          <h3>${esc(deck.name)}</h3>
          <p class="deck-by">${esc(meta)}</p>
          <p class="deck-blurb">${esc(deck.blurb)}</p>
          <a class="btn btn-ghost" href="${deck.buy}" target="_blank" rel="noopener">Get the real deck</a>
        </div>
      </div>
      <div class="deck-cards">
        ${deck.cards
          .map(
            (c, i) => `
          <button class="deck-card" type="button" data-deck="${deck.id}" data-card="${i}">
            ${c.art ? `<img src="${c.art}" alt="" loading="lazy" />` : ""}
            <span>${esc(c.title)}</span>
          </button>`
          )
          .join("")}
      </div>
      <div class="deck-break" id="break-${deck.id}" hidden aria-live="polite"></div>
      <p class="deck-credit">${esc(deck.credit)} · Card meanings on this site are Lydia&rsquo;s own readings, paraphrased in the spirit of the deck.</p>
    </article>`;
  }).join("");

  // Panels are injected after the page's reveal observer ran — observe them too
  lib.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  lib.addEventListener("click", (e) => {
    const closeBtn = e.target.closest(".deck-break-close");
    if (closeBtn) {
      closeBtn.closest(".deck-break").hidden = true;
      const panel = closeBtn.closest(".deck-panel");
      panel.querySelectorAll(".deck-card.sel").forEach((b) => b.classList.remove("sel"));
      return;
    }
    const btn = e.target.closest(".deck-card");
    if (!btn) return;
    const deck = LYDIA_CARDS.find((d) => d.id === btn.dataset.deck);
    const card = deck.cards[Number(btn.dataset.card)];
    const panel = btn.closest(".deck-panel");
    const box = panel.querySelector(".deck-break");
    panel.querySelectorAll(".deck-card").forEach((b) =>
      b.classList.toggle("sel", b === btn)
    );
    box.innerHTML = `
      <div class="deck-break-grid">
        <img class="deck-break-art" src="${card.art || "images/oracle-card-back.webp"}" alt="${card.art ? "Card face: " + esc(card.title) : ""}" />
        <div class="deck-break-text">
          <p class="deck-break-deck">${esc(deck.name)}</p>
          <h4>${esc(card.title)}</h4>
          <p class="deck-break-meaning">${esc(card.meaning)}</p>
          <p class="deck-break-life"><span>where this meets you</span>${esc(card.life)}</p>
          <div class="draw-actions">
            <a class="btn btn-invert" href="contact.html">Bring this card into a session</a>
            <button class="btn btn-ghost deck-break-close" type="button">Close</button>
          </div>
        </div>
      </div>`;
    box.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
})();

// Escape closes any open card-breakdown panel (same cleanup as its Close button)
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  document.querySelectorAll(".deck-break:not([hidden])").forEach((box) => {
    box.hidden = true;
    const panel = box.closest(".deck-panel");
    if (panel) {
      panel
        .querySelectorAll(".deck-card.sel")
        .forEach((b) => b.classList.remove("sel"));
    }
  });
});