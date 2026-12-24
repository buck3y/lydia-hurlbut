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
const onFelt = document.body.classList.contains("felt");
const felts = document.querySelectorAll(".evening, .footer");

function onScroll() {
  nav.classList.toggle("scrolled", scrollY > 24);
  if (onFelt) return;
  // the links take evening ink while a felt is passing under them
  const line = nav.offsetHeight / 2;
  const over = [...felts].some((s) => {
    const b = s.getBoundingClientRect();
    return b.top <= line && b.bottom >= line;
  });
  nav.classList.toggle("felt", over);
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
  themeColor.content = dark || onFelt ? "#1c1536" : "#f3efe5";
}
syncTheme();
themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("lydia-theme", root.dataset.theme); } catch (e) {}
  syncTheme();
});
if (onFelt) themeToggle.hidden = true; // the pull is always after dark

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
  intro: "Intro session (free, 20 minutes)",
  deep: "Deep Dive (cards, intuition and energy healing)",
  oracle: "Single Question",
  reiki: "Reiki Healing",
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
  if (wanted && params.get("service") !== "intro") document.getElementById("bookTitle").textContent = "Book your session";

  // the intro session is a phone call, so there is nowhere to choose
  const where = form.querySelector("fieldset");
  const isIntro = () => form.elements.service.value === SERVICES.intro;
  const syncWhere = () => (where.hidden = isIntro());
  form.elements.service.addEventListener("change", syncWhere);
  syncWhere();

  const cards = params.get("cards");
  let intention = "";
  try { intention = (cards && sessionStorage.getItem("lydia-intention")) || ""; sessionStorage.removeItem("lydia-intention"); } catch (e) {}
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
      `Where: ${isIntro() ? "By phone" : f.mode.value === "remote" ? "Remote" : "In person"}`,
      "",
      f.message.value.trim(),
    ]);
    note.innerHTML = `Thank you, ${esc(f.name.value.trim().split(" ")[0])}. Your email app should have opened with everything filled in. Press send there and it’s on its way. If nothing opened, write to me at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
  });
})();

/* ---------- The free pull ----------
   Hold the deck, let go when it feels right: the instant of letting go (and how
   you moved while you held it) sets the order of the cards. Then choose two.
   reading.js does the noticing. The cards are LYDIA_PULL in cards.js. */
(function cardPull() {
  const fan = document.getElementById("drawFan");
  if (!fan || !window.LYDIA_PULL || !window.Reading) return;
  const result = document.getElementById("drawResult");
  const says = document.getElementById("drawSays");
  const setup = document.getElementById("pullSetup");
  const care = document.getElementById("drawCare");
  const holdBtn = document.getElementById("drawStart");
  const input = document.getElementById("intentionInput");
  let N, pool, hand, picks, stage, seed, looks, t0, t1, first, second, longest = 0, erased = false, quiet = false;

  // Did they write something and take it back?
  input.addEventListener("input", () => {
    longest = Math.max(longest, input.value.length);
    if (longest >= 4 && input.value.length <= longest * 0.45) { erased = true; longest = input.value.length; }
  });

  const stir = (n) => { seed = Math.imul(seed ^ Math.round(n * 1000), 2654435761) >>> 0; };
  function random() { // mulberry32
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Someone who has just been shown a helpline gets the gentlest cards only
  const GENTLE = ["Angelic Protection", "Compassion", "Holy Love", "Earth and Ground", "Self-Acceptance", "Strength and Guidance"];
  function layOut() {
    // what you've already drawn today is out of the deck, as it would be on a table
    const drawn = window.Reading.today();
    pool = window.LYDIA_PULL.filter((c) => (quiet ? GENTLE.includes(c.title) : !drawn.includes(c.title)));
    if (!quiet && pool.length < 9) pool = window.LYDIA_PULL;
    const small = matchMedia("(max-width: 700px)").matches;
    N = small ? Math.min(9, pool.length) : pool.length;
    fan.style.setProperty("--n", N);
    fan.style.setProperty("--step", (small ? 4 : Math.min(8.4, 66 / (N - 1))) + "deg");
    hand = null; picks = []; stage = "deck"; seed = 1; looks = {};
    fan.className = "fan closed";
    fan.innerHTML = Array.from({ length: N }, (_, i) =>
      `<button type="button" style="--i:${i}" aria-label="Card ${i + 1} of ${N}, face down" disabled><img src="images/card-back.webp" alt="" width="480" height="750" draggable="false" /></button>`).join("");
    says.textContent = "Hold the deck. Let go when it feels right.";
    holdBtn.disabled = false;
  }

  /* -- shuffling -- */
  let heldAt = 0, riffle = 0, asked = false;
  function hold() {
    if (stage !== "deck") return;
    const need = !asked && window.Reading.careFor(input.value);
    if (need) return showCare(need);
    stage = "shuffling";
    heldAt = performance.now();
    stir(Date.now() % 1e7);
    says.textContent = "Keep holding…";
    holdBtn.classList.add("held");
    if (calm()) return;
    const cards = [...fan.children];
    let n = 0;
    const cut = () => {
      const c = cards[n++ % cards.length], side = n % 2 ? 1 : -1;
      c.animate([{ translate: "0 0" }, { translate: `${side * 46}% ${-6 + (n % 3) * 5}%`, rotate: `${side * 7}deg`, offset: 0.45 }, { translate: "0 0" }], { duration: 330, easing: "ease-in-out" });
    };
    cut();
    riffle = setInterval(cut, 95);
  }
  function letGo() {
    if (stage !== "shuffling") return;
    stage = "settling";
    const now = performance.now();
    stir(now); // this is the moment that decides it
    for (const ch of input.value) stir(ch.codePointAt(0));
    setTimeout(() => {
      clearInterval(riffle);
      holdBtn.classList.remove("held");
      holdBtn.disabled = true;
      hand = pool.slice(); // the whole deck is shuffled, then spread
      for (let i = hand.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [hand[i], hand[j]] = [hand[j], hand[i]]; }
      deal();
    }, Math.max(0, (calm() ? 0 : 750) - (now - heldAt)));
  }
  function deal() {
    stage = "choosing";
    fan.classList.remove("closed");
    fan.querySelectorAll("button").forEach((b) => (b.disabled = false));
    says.textContent = "Take two.";
    fan.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
    t0 = performance.now() + (calm() ? 0 : 700);
  }

  holdBtn.addEventListener("pointerdown", (e) => { if (e.button === 0) { try { holdBtn.setPointerCapture(e.pointerId); } catch (err) {} hold(); } });
  holdBtn.addEventListener("pointermove", (e) => { if (stage === "shuffling") stir(e.clientX * 31 + e.clientY + performance.now()); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => holdBtn.addEventListener(t, letGo));
  holdBtn.addEventListener("contextmenu", (e) => e.preventDefault());
  holdBtn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); hold(); } });
  holdBtn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); letGo(); } });
  holdBtn.addEventListener("blur", letGo);
  // switch and voice control send a bare click; Enter in the field submits
  holdBtn.addEventListener("click", (e) => { if (e.detail === 0 && stage === "deck") { hold(); setTimeout(letGo, 900); } });
  document.getElementById("drawForm").addEventListener("submit", (e) => { e.preventDefault(); if (stage === "deck") { hold(); setTimeout(letGo, 900); } });

  function showCare(kind) {
    asked = true;
    care.innerHTML = (kind === "crisis"
      ? `<h2 tabindex="-1">That’s a lot to be holding</h2><p>A card isn’t enough for this. If you’re in the US you can call or text 988 at any hour, for free, and talk to a real person. Anywhere else, <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> will show you who to call.</p><div class="btns"><a class="btn" href="tel:988">Call 988</a><a class="btn btn-line" href="sms:988">Text 988</a></div>`
      : `<h2 tabindex="-1">You deserve to be safe</h2><p>In the US, the National Domestic Violence Hotline is free and open at any hour, and they can help you think it through quietly. If you’re in danger right now, call 911.</p><div class="btns"><a class="btn" href="tel:18007997233">Call 1-800-799-7233</a></div>`) +
      `<button type="button" class="text-btn">Carry on with the cards</button>`;
    care.hidden = false;
    care.querySelector("h2").focus();
    care.querySelector("button").addEventListener("click", () => { quiet = true; care.hidden = true; layOut(); holdBtn.focus(); });
  }

  /* -- choosing: notice which cards they linger on -- */
  let over = null;
  const leave = () => { if (over) { const l = (looks[over.i] ||= { ms: 0, n: 0 }), ms = performance.now() - over.t; l.ms += ms; if (ms > 140) l.n++; over = null; } };
  fan.addEventListener("pointerover", (e) => {
    const b = e.target.closest("button");
    const i = b ? [...fan.children].indexOf(b) : -1;
    if (over && over.i === i) return;
    leave();
    if (b && e.pointerType === "mouse" && stage === "choosing") over = { i, t: performance.now() };
  });
  fan.addEventListener("pointerleave", leave);

  fan.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || btn.disabled || stage !== "choosing") return;
    leave();
    const i = [...fan.children].indexOf(btn), now = performance.now();
    picks.push(i);
    btn.disabled = true;
    btn.classList.add("chosen");
    btn.setAttribute("aria-label", `Card ${i + 1}, chosen`);
    if (picks.length === 1) { t1 = now; first = Math.max(0, now - t0); says.textContent = "And one more."; return; }
    second = now - t1;
    stage = "reading";
    says.textContent = "";
    fan.querySelectorAll("button").forEach((b) => (b.disabled = true));
    const wait = calm() ? 0 : 1;
    setTimeout(() => fan.classList.add("leaving"), wait * 450);
    setTimeout(read, wait * 1000);
  });

  // The third card: the one they nearly took
  function nearly() {
    const rest = Object.entries(looks).map(([i, l]) => ({ i: +i, ...l })).filter((l) => !picks.includes(l.i) && l.ms > 350).sort((x, y) => y.n - x.n || y.ms - x.ms);
    if (rest[0] && rest[0].n >= 2) return { i: rest[0].i, why: "You kept going back to this one." };
    if (rest[0]) return { i: rest[0].i, why: "You stopped on this one, then moved on." };
    const side = [picks[0] + 1, picks[0] - 1].find((i) => i >= 0 && i < N && !picks.includes(i)) ?? [...Array(N).keys()].find((i) => !picks.includes(i));
    return { i: side, why: "This was lying next to the first card you took." };
  }

  const flip = (card) => `<div class="flip"><span class="flip-in"><span class="front face" style="--sym: url(images/cards/${card.sym}.svg); --wash: ${card.light[0]}; --ink-c: ${card.light[2]}"><span class="sym"></span><span class="name">${esc(card.title)}</span></span><img class="back" src="images/card-back.webp" alt="" /></span></div>`;
  const face = (card, place, line) => `
    <article>
      ${flip(card)}
      <p class="place">${place}</p>
      <h2 tabindex="-1">${esc(card.title)}</h2>
      <p>${esc(card.meaning)}</p>
      <p class="life">${esc(line)}</p>
    </article>`;

  function read() {
    const from = picks.map((i) => fan.children[i].getBoundingClientRect());
    const [a, b] = picks.map((i) => hand[i]);
    const titles = [a.title, b.title];
    const intention = quiet ? "" : input.value.trim();
    const told = window.Reading.compose({ text: input.value, erased, titles, quiet, hands: { first, second, picks, total: N } });
    window.Reading.remember(titles, new Date());
    const third = nearly();
    const near = hand[third.i];
    // shared with the booking form, and added to if they save the third card
    const pull = { cards: `${a.title} and ${b.title}`, intention };
    const book = "contact.html?" + new URLSearchParams({ service: "deep", cards: pull.cards });

    result.innerHTML = `
      <div class="reading-cards">${face(a, "Where you are", told.says[0])}${face(b, "Where this could go", told.says[1])}</div>
      <div class="told">${told.lines.map((l) => `<p>${esc(l)}</p>`).join("")}<p class="asks">${esc(told.ask)}</p></div>
      <div class="nearly">
        <p>${quiet ? "There’s one more here if you’d like it." : third.why}</p>
        <button type="button" class="turn" id="turnThird" aria-label="Turn over the third card">${flip(near).replace(/<div/, "<span").replace(/<\/div>/, "</span>")}</button>
        ${quiet ? "" : `<div class="save"><p>Turn it over now, or leave it closed and we’ll open it together on a free intro call.</p>
        <div class="btns"><button type="button" class="btn btn-line" id="turnNow">Turn it over</button><button type="button" class="btn" id="saveThird">Save it for our call</button></div></div>`}
        <p class="saved" id="savedNote" tabindex="-1" hidden></p>
        <div class="nearly-says" hidden><h2 tabindex="-1">${esc(near.title)}</h2><p class="life">${esc(told.about(near.title))}</p></div>
      </div>
      <div class="keep">
        <h2>This one is yours to keep</h2>
        <p>Sit with it for a day if you like. There’s nothing you need to do next, and the deck will be ready again tomorrow.</p>
        <div class="btns">
          <button type="button" class="btn btn-line" id="copyReading">Copy this reading</button>
          <button type="button" class="text-btn" id="drawAgain">Draw for someone else</button>
        </div>
        <p class="status" id="copyNote" role="status" aria-live="polite"></p>
        <details class="how"><summary>How did it know that?</summary><p>It paid attention. The cards are shuffled by the moment you let go, and what you’ve drawn today stays out of the deck until tomorrow. The reading is put together from your words, how you chose, and the time where you are. It all happens on your own device, so nothing you typed is sent or saved unless you choose to book. The page only remembers which cards you drew, in case one comes back.</p></details>
      </div>
      <div class="when-ready">
        <h2>If you’d like to talk about it</h2>
        <p id="readyNote">An intro session is 20 minutes by phone, and it’s free. I’ll have your two cards in front of me.</p>
        <button type="button" class="btn" id="openConsult" aria-expanded="false" aria-controls="consult">Book an intro session</button>
      </div>
      <div class="letter consult" id="consult" hidden>
        <span class="letter-seal" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#lh"/></svg></span>
        <h2 tabindex="-1">Your intro session</h2>
        <p>Tell me how to reach you and when suits you. If you already know you’d like the full 90 minutes, you can <a href="${esc(book)}">book a Deep Dive</a> instead.</p>
        <form id="consultForm" class="fields" novalidate>
          <div class="two">
            <div class="field"><label for="cName">Name</label><input id="cName" type="text" name="name" required autocomplete="name" /></div>
            <div class="field"><label for="cEmail">Email</label><input id="cEmail" type="email" name="email" required autocomplete="email" /></div>
          </div>
          <div class="field"><label for="cWhen">A time that would suit you</label><input id="cWhen" type="datetime-local" name="when" required /></div>
          <button type="submit" class="btn">Ask for this time</button>
          <p class="hint">I’ll reply with two or three times. Nothing is booked until you confirm.</p>
          <p class="status" role="status" aria-live="polite"></p>
        </form>
      </div>
`;
    setup.hidden = fan.hidden = says.hidden = true;
    result.hidden = false;
    scrollTo({ top: 0, behavior: "instant" });

    const flips = [...result.querySelectorAll(".reading-cards .flip")];
    const lit = result.querySelector(".reading-cards");
    const room = (...c) => window.Aura && window.Aura.set(c, lit);
    const [la, lb] = [a.light, b.light];
    const both = [dim(la[0], 0.52), dim(la[1], 0.4), dim(lb[1], 0.6), "#1f1840"];
    if (calm()) room(...both);
    else {
      flips.forEach((el, n) => turnOver(el, from[n], n));
      setTimeout(() => room(dim(la[0], 0.45), dim(la[1], 0.35), dim(la[2], 0.4), "#1f1840"), 900);
      setTimeout(() => room(...both), 2400);
      unfold(result.querySelector(".told"));
    }
    result.querySelector("h2").focus({ preventScroll: true });

    const turn = document.getElementById("turnThird");
    const save = result.querySelector(".save");
    if (save) {
      document.getElementById("turnNow").addEventListener("click", () => turn.click());
      document.getElementById("saveThird").addEventListener("click", () => {
        // Lydia gets the number and looks it up. The name never appears on screen.
        const no = window.LYDIA_PULL.indexOf(near) + 1;
        pull.cards += `, plus card number ${no}, still face down`;
        window.Reading.seal(no);
        result.querySelectorAll('a[href^="contact.html"]').forEach((l) => { const u = new URL(l.href); u.searchParams.set("cards", pull.cards); l.href = u; });
        save.hidden = true;
        turn.disabled = true;
        turn.setAttribute("aria-label", `Card number ${no}, saved face down`);
        const note = document.getElementById("savedNote");
        note.textContent = `Saved. It’s card number ${no}, so I’ll know which one it is. No peeking.`;
        note.hidden = false;
        document.getElementById("readyNote").textContent = "An intro session is 20 minutes by phone, and it’s free. I’ll have your cards in front of me, and we’ll open the last one together.";
        note.focus({ preventScroll: true });
      });
    }
    turn.addEventListener("click", () => {
      if (save) save.hidden = true;
      const words = result.querySelector(".nearly-says");
      turn.disabled = true;
      turn.classList.add("turned");
      setTimeout(() => {
        words.hidden = false;
        if (!calm()) words.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
        words.querySelector("h2").focus({ preventScroll: true });
        room(dim(near.light[0], 0.5), dim(near.light[1], 0.4), dim(lb[1], 0.6), "#1f1840");
      }, calm() ? 0 : 900);
    });

    document.getElementById("drawAgain").addEventListener("click", again);
    // What they wrote travels in this tab only, never in a web address, and only
    // if they choose to go and book.
    result.querySelectorAll('a[href^="contact.html"]').forEach((l) => l.addEventListener("click", () => {
      try { sessionStorage.setItem("lydia-intention", intention); } catch (e) {}
    }));
    wireConsult(pull);
    document.getElementById("openConsult").addEventListener("click", (e) => {
      const box = document.getElementById("consult");
      box.hidden = false;
      e.currentTarget.setAttribute("aria-expanded", "true");
      e.currentTarget.hidden = true;
      box.querySelector("h2").focus({ preventScroll: true });
      box.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
    });
    document.getElementById("copyReading").addEventListener("click", async () => {
      const note = document.getElementById("copyNote");
      const text = [intention && `I asked about: ${intention}`, ...[a, b].map((c, n) => `${c.title}\n${c.meaning}\n${told.says[n]}`), told.lines.join("\n"), told.ask, "From Lydia Hurlbut’s free card pull"].filter(Boolean).join("\n\n");
      try { await navigator.clipboard.writeText(text); note.textContent = "Copied. Paste it anywhere you keep notes."; }
      catch (err) { note.textContent = "Your browser wouldn’t let me copy that. You can select the text and copy it instead."; }
    });
  }

  // What it noticed arrives a line at a time, once you've scrolled to it
  function unfold(box) {
    const lines = [...box.children];
    lines.forEach((p) => p.classList.add("waiting"));
    new IntersectionObserver((seen, io) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      io.disconnect();
      lines.forEach((p, i) => setTimeout(() => p.classList.remove("waiting"), 350 + i * 1300));
    }, { threshold: 0, rootMargin: "0px 0px -18% 0px" }).observe(box);
  }

  // hold a card's colour back toward the felt, so the words stay easy to read
  function dim(hex, k) {
    const felt = [31, 24, 64];
    return "#" + felt.map((v, i) => Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * (1 - k) + v * k).toString(16).padStart(2, "0")).join("");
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

  // One reading a day. Coming back shows today's cards, not a fresh deck.
  function returning(today) {
    const [a, b] = today.t.map((t) => window.LYDIA_PULL.find((c) => c.title === t));
    if (!a || !b) return false;
    const cards = `${a.title} and ${b.title}` + (today.s ? `, plus card number ${today.s}, still face down` : "");
    const card = (c) => `<article>${flip(c)}<h2>${esc(c.title)}</h2><p>${esc(c.meaning)}</p></article>`;
    result.innerHTML = `
      <h1>Today’s cards</h1>
      <p class="lead">You’ve had your reading for today. The deck will be ready again tomorrow.</p>
      <div class="reading-cards">${card(a)}${card(b)}</div>
      ${today.s ? `<p class="saved">Card number ${today.s} is still face down. We’ll open it together on your intro call.</p>` : ""}
      <div class="btns">
        <a class="btn" href="contact.html?${esc(new URLSearchParams({ service: "intro", cards }))}">Book a free intro session</a>
        <button type="button" class="text-btn" id="drawAgain">Draw for someone else</button>
      </div>`;
    setup.hidden = fan.hidden = says.hidden = true;
    result.hidden = false;
    result.classList.add("again-today");
    if (window.Aura) window.Aura.set([dim(a.light[0], 0.52), dim(a.light[1], 0.4), dim(b.light[1], 0.6), "#1f1840"], result.querySelector(".reading-cards"));
    document.getElementById("drawAgain").addEventListener("click", again);
    return true;
  }

  function again() {
    input.value = "";
    erased = asked = quiet = false;
    longest = 0;
    result.classList.remove("again-today");
    result.hidden = true;
    result.innerHTML = "";
    setup.hidden = fan.hidden = says.hidden = false;
    if (window.Aura) window.Aura.clear();
    layOut();
    scrollTo({ top: 0, behavior: "instant" });
    holdBtn.focus({ preventScroll: true });
  }

  layOut();
  const last = window.Reading.latest();
  if (last) returning(last);
})();

/* ---------- Intro session ----------
   Lydia deploys apps-script/Code.gs under her own Google account and pastes
   the /exec URL here. Until then the form writes an email instead, with
   everything the visitor typed already in it. */
const BOOKING_URL = "";

function wireConsult(pull) {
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
    const { cards, intention } = pull;
    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const local = new Date(f.when.value).toLocaleString([], { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const letter = mailto("Intro session", [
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
      status.textContent = `You’re penciled in for ${local}. I’ll confirm by email.`;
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
  const decks = window.LYDIA_CARDS.slice().sort((a, b) => b.cards.length - a.cards.length);

  lib.innerHTML = decks.map((deck) => {
    const faces = deck.cards.some((c) => c.art);
    const by = [deck.author, deck.artist && `artwork by ${deck.artist}`, `${deck.count} cards`].filter(Boolean).join(", ");
    return `
    <article class="deck${deck.cards.length ? "" : " small"}" data-deck="${deck.id}">
      <div class="deck-head">
        <img class="deck-cover" src="${deck.art}" alt="" width="96" height="138" loading="lazy" />
        <div>
          <h3>${esc(deck.name)}</h3>
          <p class="deck-by">${esc(deck.by || by)}</p>
          <p class="deck-blurb">${esc(deck.blurb)}</p>
        </div>
        <a class="btn btn-line" href="${esc(deck.buy)}" target="_blank" rel="noopener">Get the deck</a>
      </div>
      ${!deck.cards.length ? "" : `<div class="${faces ? "faces" : "titles"}">
        ${deck.cards.map((c, i) => `<button type="button" data-card="${i}" aria-expanded="false"${faces ? ` aria-label="${esc(c.title)}"` : ""}>${faces ? `<img src="${c.art}" alt="" width="350" height="500" loading="lazy" />` : esc(c.title)}</button>`).join("")}
      </div>
      
      <div class="opened" hidden></div>`}
      ${deck.by ? "" : `<p class="deck-credit">${esc(deck.credit)}</p>`}
    </article>`;
  }).join("");

  const close = (article, refocus) => {
    const box = article.querySelector(".opened");
    if (!box) return; // a deck with no cards listed
    const open = article.querySelector('[aria-expanded="true"]');
    box.hidden = true;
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
        <div class="btns">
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
