(() => {
  const deck = document.getElementById("deck"), out = document.getElementById("out"), say = document.getElementById("say");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const face = (c) => `<span class="face" style="--i:url(images/cards/${c.sym}.svg);--wash:${c.light[0]};--pen:${c.light[2]}"><span class="sym"></span><span>${esc(c.title)}</span></span>`;
  function start() {
    const cards = window.LYDIA_PULL.slice();
    for (let i = cards.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    const picked = [];
    out.innerHTML = ""; deck.hidden = false; say.textContent = "Think of what’s on your mind, then choose two. There’s nothing to sign up for.";
    deck.innerHTML = cards.slice(0, 7).map((_, i) => `<button type="button" aria-label="Card ${i + 1}, face down"><img src="images/card-back.webp" alt="" width="480" height="750" /></button>`).join("");
    [...deck.children].forEach((b, i) => b.addEventListener("click", () => {
      if (picked.length > 1) return;
      picked.push(cards[i]); b.disabled = true; b.innerHTML = face(cards[i]); b.setAttribute("aria-label", cards[i].title);
      if (picked.length === 1) { say.textContent = "And one more."; return; }
      say.textContent = "Your two cards.";
      const told = window.Reading.compose({ titles: picked.map((c) => c.title), past: [] });
      setTimeout(() => {
        deck.hidden = true;
        out.innerHTML = `<div class="two-cards">${picked.map((c, n) => `<article>${face(c)}<div><h2 tabindex="-1">${esc(c.title)}</h2><p>${esc(c.meaning)}</p><p class="soft">${esc(told.says[n])}</p></div></article>`).join("")}</div><div class="btns"><a class="btn" href="contact.html?service=intro&cards=${encodeURIComponent(picked.map((c) => c.title).join(" and "))}">Talk it through on a free call</a><button type="button" class="btn line" id="again">Shuffle again</button></div>`;
        out.querySelector("h2").focus({ preventScroll: true }); document.getElementById("again").onclick = () => { start(); deck.querySelector("button").focus(); };
      }, 700);
    }));
  }
  start();
})();
