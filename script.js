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
  note.textContent = `Thank you, ${name} ✦ Your request has been noted — Lydia will reply within 24–48 hours.`;
  form.reset();
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();