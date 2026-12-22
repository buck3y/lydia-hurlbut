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

// Escape closes the mobile menu and hands focus back to the toggle
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !links.classList.contains("open")) return;
  links.classList.remove("open");
  toggle.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.focus();
});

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
      if (REDUCED_MOTION) {
        // no count-up for reduced motion: the number is just there
        el.textContent = target.toLocaleString();
        countIo.unobserve(el);
        return;
      }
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

// Booking form. No backend yet: submitting composes the request as an email
// to Lydia rather than pretending it landed somewhere. Swap for a real
// endpoint (the consult booking in apps-script/ is the pattern) when ready.
const form = document.getElementById("bookingForm");
const note = document.getElementById("formNote");

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      // the browser bubble points at the field; the slip names the gap so
      // the state is announced, not just flagged
      form.reportValidity();
      note.textContent =
        "Almost — the fields Lydia needs in order to reply are marked by your browser above.";
      return;
    }

    const name = form.name.value.trim().split(" ")[0] || "friend";
    const service = form.service ? form.service.value : "";
    const mode = form.querySelector('input[name="mode"]:checked');
    const subject = `Session request${service ? " — " + service : ""}`;
    const body = [
      `Name: ${form.name.value.trim()}`,
      `Email: ${form.email.value.trim()}`,
      `Service: ${service || "not sure yet"}`,
      `Mode: ${mode ? mode.value === "remote" ? "Remote" : "In person" : "—"}`,
      "",
      form.message ? form.message.value.trim() : "",
    ].join("\n");
    window.location.href =
      "mailto:lydiahurlbut@gmail.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    note.innerHTML = `Thank you, ${esc(name)}. Your email client should have opened with the request addressed to Lydia — if it didn't, write to her directly at <a href="mailto:lydiahurlbut@gmail.com">lydiahurlbut@gmail.com</a>.`;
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
  // Show what was drawn above the form too, so a skimmer never has to
  // open the textarea to see that the cards came with them.
  const formEl = document.getElementById("bookingForm");
  if (formEl && cards) {
    const xe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const echo = document.createElement("p");
    echo.className = "pull-echo";
    echo.innerHTML =
      `You drew ${xe(cards)}` +
      (intention ? ` while holding &ldquo;${xe(intention)}&rdquo;` : "") +
      ` &mdash; Lydia can see them below.`;
    formEl.parentNode.insertBefore(echo, formEl);
  }
})();

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// ---- In-page navigation: eased, interruptible smooth scroll ----
// Native smooth-scroll feels abrupt when you quick-click through the nav:
// it can't re-target mid-flight. This eases with cubic in-out and
// re-targets cleanly if another link is clicked while moving.
// Live, not a load-time snapshot: flipping the OS setting mid-session
// takes effect on the next interaction.
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
let REDUCED_MOTION = motionQuery.matches;
motionQuery.addEventListener("change", (e) => {
  REDUCED_MOTION = e.matches;
});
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
  const pauseBtn = document.getElementById("tPause");
  const n = cards.length;
  let current = 0;
  let timer = null;
  let userPaused = false;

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
    dots.forEach((d, i) => {
      d.classList.toggle("on", i === current);
      d.setAttribute("aria-current", i === current ? "true" : "false");
    });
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
    if (REDUCED_MOTION || userPaused) return;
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

  // Keyboard: arrows flip the stack while focus is on the stack or its controls
  ;[stack, dotsBox, prevBtn, nextBtn].forEach((el) =>
    el.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      go(e.key === "ArrowRight" ? current + 1 : current - 1);
      restart();
    })
  );
  const pause = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  // WCAG 2.2.2 Pause, Stop, Hide: auto-advancing content needs a pause
  // control reachable by mouse and keyboard, not just focus-in.
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      pauseBtn.setAttribute("aria-pressed", String(userPaused));
      pauseBtn.textContent = userPaused ? "Play" : "Pause";
      if (userPaused) pause();
      else restart();
    });
  }
  // Keyboard users get the same pause: focus inside the stack or its
  // controls stops the auto-advance, focus leaving resumes it
  document.addEventListener("focusin", (e) => {
    const inside =
      stack.contains(e.target) ||
      dotsBox.contains(e.target) ||
      e.target === prevBtn ||
      e.target === nextBtn ||
      e.target === pauseBtn;
    if (inside) pause();
    else restart();
  });

  [stack, prevBtn, nextBtn, pauseBtn].filter(Boolean).forEach((el) => {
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
  playSwoop(cards);
  const settle = REDUCED_MOTION ? 0 : 1400;
  setTimeout(() => {
    drawFan.classList.remove("dealing");
    drawFan.setAttribute("aria-busy", "false");
  }, settle);
}

// The entrance: cards fly in horizontally from the left, in order.
// Super simple — a straight slide with a stagger and a whisper of overshoot.
function playSwoop(cards) {
  if (REDUCED_MOTION || !cards.length) return;
  cards.forEach((btn, i) => {
    btn.animate(
      [
        { transform: "translate(-120vw, 0px) rotate(0deg) scale(1)", offset: 0 },
        { transform: "translate(1.5vw, 0px) rotate(0deg) scale(1)", offset: 0.82 },
        { transform: "translate(0px, 0px) rotate(0deg) scale(1)", offset: 1 },
      ],
      {
        duration: 560,
        delay: i * 120,
        easing: "cubic-bezier(0.25, 0.8, 0.3, 1)",
        fill: "backwards",
      }
    );
  });
}

function pickCard(i, btn) {
  if (picks.includes(i) || picks.length >= 2) return;
  picks.push(i);
  btn.classList.add("flipped");
  btn.disabled = true;
  if (picks.length === 2) {
    drawFan.querySelectorAll(".draw-card").forEach((b) => (b.disabled = true));
    setTimeout(showReading, 550);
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
      <span class="deck-chip">${card.deck.name}, ${card.deck.author}</span>
      <h3 tabindex="-1">${card.title}</h3>
      <p>${card.meaning}</p>
      <p class="life">${card.life}</p>
    </article>`;
}

function showReading() {
  const [a, b] = picks.map((i) => hand[i]);
  const intention = intentionInput.value.trim();
  drawResult.innerHTML = `
    <p class="draw-step">Step 1 of 2 &mdash; your cards</p>
    ${readCardHtml(a)}
    ${readCardHtml(b)}
    <p class="draw-tie">${tieText(a, b, intention)}</p>
    <div class="draw-booking" id="drawBooking">
      <p class="draw-step">Step 2 of 2 &mdash; the free call</p>
      <h3>Keep this going — a free 20-minute call</h3>
      <p>Before you commit to a full session, sit with me for twenty minutes.
      We talk about what came up in the pull and see if we&rsquo;re a good fit.
      No card, no charge, no obligation.</p>
      <form id="consultForm" novalidate>
        <label>Name <input type="text" name="name" required autocomplete="name" /></label>
        <label>Email <input type="email" name="email" required autocomplete="email" /></label>
        <label>Preferred time <input type="datetime-local" name="when" required /></label>
        <input type="hidden" name="cards" value="${a.title} (${a.deck.name}) and ${b.title} (${b.deck.name})" />
        <input type="hidden" name="intention" value="${intention.replace(/"/g, '&quot;')}" />
        <button type="submit" class="btn btn-primary">Request my free consult</button>
        <p class="book-hint">After you submit, I&rsquo;ll reply with two or three times &mdash; nothing is booked until you confirm.</p>
        <p class="book-status" role="status" aria-live="polite"></p>
      </form>
    </div>
    <div class="draw-actions">
      <a href="contact.html" class="btn btn-ghost" id="drawToBooking">Bring these into a session</a>
      <button type="button" class="draw-again" id="drawAgain">Shuffle &amp; draw again</button>
    </div>`;
  drawResult.hidden = false;
  // Move focus to the first card heading so keyboard/screen-reader users
  // land on the reading (tabindex="-1" is set in the readCardHtml template).
  const firstHeading = drawResult.querySelector(".draw-read h3");
  if (firstHeading) firstHeading.focus({ preventScroll: true });
  drawResult.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "nearest" });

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
  wireConsultForm(a, b);
}

/* ---------- Free consult booking ---------- */
/* Lydia deploys apps-script/Code.gs under her own Google account and pastes
   the /exec URL below. Until then the form falls back to email. */
const BOOKING_URL = "";

function wireConsultForm(a, b) {
  const form = document.getElementById("consultForm");
  if (!form) return;
  const when = form.elements.when;
  const min = new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  when.min = `${min.getFullYear()}-${pad(min.getMonth() + 1)}-${pad(min.getDate())}T${pad(min.getHours())}:${pad(min.getMinutes())}`;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = form.querySelector(".book-status");
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !when.value) {
      status.textContent = "Please add your name, a valid email, and a preferred time \u2014 that's all I need.";
      return;
    }
    const payload = {
      name, email,
      datetime: new Date(when.value).toISOString(),
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      cards: form.elements.cards.value,
      intention: form.elements.intention.value,
    };
    status.textContent = "Sending…";
    if (!BOOKING_URL) {
      status.innerHTML =
        'Online booking isn&rsquo;t switched on yet. Email Lydia directly and she&rsquo;ll hold the slot: <a href="mailto:lydiahurlbut@gmail.com?subject=Free%2020-minute%20consult">lydiahurlbut@gmail.com</a>.';
      return;
    }
    try {
      const res = await fetch(BOOKING_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "failed");
      const local = new Date(when.value).toLocaleString([], {
        weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
      });
      status.innerHTML =
        `You&rsquo;re pencilled in for <strong>${local}</strong>. Lydia will confirm by email.`;
      form.querySelectorAll("input, button").forEach((el) => (el.disabled = true));
    } catch (err) {
      status.innerHTML =
        'Something went wrong sending that. Email Lydia and she&rsquo;ll hold the slot: <a href="mailto:lydiahurlbut@gmail.com?subject=Free%2020-minute%20consult">lydiahurlbut@gmail.com</a>.';
    }
  });
}

if (drawStartBtn) {
  drawStartBtn.addEventListener("click", () => {
    dealHand();
    drawFan.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "center" });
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
      .join(", ");
    const art = deck.art || "images/oracle-card-back.webp";
    const creditSep = deck.credit.trim().endsWith(".") ? " " : ". ";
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
      <p class="deck-credit">${esc(deck.credit)}${creditSep}Card meanings on this site are Lydia&rsquo;s own readings, paraphrased in the spirit of the deck.</p>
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
    box.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "nearest" });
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
// The stat band counts up once when it first enters the view. Reduced
// motion keeps the printed figures with no animation at all.
(() => {
  const vals = document.querySelectorAll(".number-val");
  if (!vals.length || REDUCED_MOTION) return;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      const el = entry.target;
      const target = parseInt(el.textContent, 10);
      if (Number.isNaN(target)) continue;
      const start = performance.now();
      const dur = 900;
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }, { threshold: 0.6 });
  vals.forEach((v) => io.observe(v));
})();
