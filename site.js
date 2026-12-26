const EMAIL = "lydiahurlbut@gmail.com";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mailto = (subject, lines) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Booking form ----------
   No backend: submitting writes the request as an email to Lydia, and says so.
   Links can choose the session: contact.html?service=reiki */
const SERVICES = {
  "intro": "Free intro call (20 minutes)",
  "deep": "Reading and Reiki together (90 minutes, $275)",
  "oracle": "Card reading (60 minutes, $165)",
  "reiki": "Reiki (75 minutes, $175)",
  "read-restore": "Bundle: card reading, then Reiki (2 visits, $295)",
  "full-circle": "Bundle: reading and Reiki together, then Reiki (2 visits, $395)",
  "season": "Bundle: two readings and Reiki over six weeks (3 visits, $435)",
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


/* ---------- Dark mode: follows the device until someone chooses ---------- */
(() => {
  const root = document.documentElement, btn = document.getElementById("theme"), meta = document.querySelector('meta[name="theme-color"]');
  const show = () => { const d = root.dataset.theme === "dark"; btn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode"); meta.content = d ? "#1b1726" : "#faf7f2"; };
  btn.addEventListener("click", () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("lydia-theme", root.dataset.theme); } catch (e) {} show(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => { let s; try { s = localStorage.getItem("lydia-theme"); } catch (x) {} if (!s) { root.dataset.theme = e.matches ? "dark" : "light"; show(); } });
  show();
})();
