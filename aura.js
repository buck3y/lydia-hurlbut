// The light behind every page.
//
// One fixed canvas, drawn small and scaled up (it is all blur, so nobody can
// tell). Colour runs outward from a focus point in four soft layers, the way an
// aura photograph does: core, inner, mid, outer. Sections choose a palette with
// data-aura="…" and may name the element the light comes from with
// data-aura-from. Moving between sections eases one light into the next.
(function () {
  const PALETTES = {
    // light theme                                   dark theme
    lydia:  [["#fff0d6", "#ffc9b8", "#cfb6ff", "#bccbff"], ["#e8a27e", "#a5508a", "#4f2a96", "#1f2a6e"]],
    oracle: [["#fbe6ff", "#dcbcff", "#c3a6ff", "#e6d6ff"], ["#b06ad6", "#6c35b8", "#3c1f7d", "#221046"]],
    clair:  [["#eef3ff", "#bfd0ff", "#b3b4ff", "#dbe3ff"], ["#7c93f0", "#3f4fc0", "#2a2a85", "#160f45"]],
    reiki:  [["#fff3da", "#ffd2b0", "#ffbdb6", "#ffe0e4"], ["#f0a070", "#b04e5e", "#5c2560", "#2a1040"]],
    still:  [["#fdf6ff", "#f1e6ff", "#e6e2ff", "#f6eefb"], ["#3f2570", "#2b1857", "#201247", "#190d36"]],
    night:  [["#d98fc0", "#7a3fc4", "#3a1f86", "#180c36"], ["#d98fc0", "#7a3fc4", "#3a1f86", "#180c36"]],
  };

  const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FRAG = `
    precision mediump float;
    uniform vec2 res, focus; uniform float t, spread;
    uniform vec3 c0, c1, c2, c3;
    vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
      return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),
                 mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
    void main(){
      vec2 uv=gl_FragCoord.xy/res; uv.y=1.-uv.y;
      vec2 a=vec2(res.x/res.y,1.); if(a.x<1.) a=vec2(1.,res.y/res.x);
      vec2 p=(uv-focus)*a;
      vec2 q=vec2(n(p*1.15+vec2(t*.9,t*.35)), n(p*1.15+vec2(4.7-t*.5,t*.8)));
      vec2 r=vec2(n(p*1.6+q*1.7+t*.6), n(p*1.6+q*1.7+vec2(8.3,2.1)-t*.5));
      float d=length(p+r*.34+q*.22)/spread;
      float ang=n(normalize(p+.0001)*1.3+t*.7)*.22;
      d+=ang+n(p*2.6-q+t)*.10;
      vec3 c=mix(c0,c1,smoothstep(.04,.46,d));
      c=mix(c,c2,smoothstep(.36,.82,d));
      c=mix(c,c3,smoothstep(.78,1.45,d));
      // a second, slower tongue of the inner colour licks through the outer one
      c=mix(c,c1,smoothstep(.12,.55,r.x+q.y*.6)*smoothstep(.6,1.2,d)*.55);
      gl_FragColor=vec4(c,1.);
    }`;

  const canvas = document.createElement("canvas");
  canvas.className = "aura";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) { canvas.remove(); return; } // the CSS gradient on <body> stands in

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ["res", "focus", "t", "spread", "c0", "c1", "c2", "c3"].forEach((k) => (U[k] = gl.getUniformLocation(prog, k)));

  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const sections = Array.from(document.querySelectorAll("[data-aura]"));
  let override = null; // set by the card pull
  let cur = null;

  function wanted() {
    const mid = innerHeight * 0.5;
    let best = sections[0], bestD = Infinity;
    for (const s of sections) {
      const b = s.getBoundingClientRect();
      const d = b.top <= mid && b.bottom >= mid ? 0 : Math.min(Math.abs(b.top - mid), Math.abs(b.bottom - mid));
      if (d < bestD) { bestD = d; best = s; }
    }
    const dark = root.dataset.theme === "dark" ? 1 : 0;
    const name = (best && best.dataset.aura) || "still";
    const colors = override ? override.colors : (PALETTES[name] || PALETTES.still)[dark];
    let fx = 0.72, fy = 0.3;
    const from = override && override.from ? override.from : best && best.querySelector("[data-aura-from]");
    if (from) {
      const b = from.getBoundingClientRect();
      const at = (from.dataset.auraFrom || "50 50").split(" ").map(Number);
      fx = (b.left + (b.width * (at[0] || 50)) / 100) / innerWidth;
      fy = (b.top + (b.height * (at[1] || 50)) / 100) / innerHeight;
    }
    return { c: colors.flatMap(rgb), fx, fy, s: name === "still" ? 1.25 : 1 };
  }

  function resize() {
    const k = Math.min(1, 300 / Math.max(innerWidth, innerHeight));
    canvas.width = Math.max(2, Math.round(innerWidth * k));
    canvas.height = Math.max(2, Math.round(innerHeight * k));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    // wall-clock time, so the light is in the same place on the next page
    const t = calm.matches ? 12 : (Date.now() / 1000 % 36000) * 0.045;
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.focus, cur.fx, cur.fy);
    gl.uniform1f(U.t, t);
    gl.uniform1f(U.spread, cur.s);
    for (let i = 0; i < 4; i++) gl.uniform3f(U["c" + i], cur.c[i * 3], cur.c[i * 3 + 1], cur.c[i * 3 + 2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let last = 0, raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 30) return; // ~30fps is plenty for something this slow
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const w = wanted();
    const k = 1 - Math.exp(-dt * 2.2), kp = 1 - Math.exp(-dt * 5);
    cur.c = cur.c.map((v, i) => v + (w.c[i] - v) * k);
    cur.fx += (w.fx - cur.fx) * kp;
    cur.fy += (w.fy - cur.fy) * kp;
    cur.s += (w.s - cur.s) * k;
    draw();
  }
  function still() { cur = wanted(); draw(); }
  function start() {
    cancelAnimationFrame(raf);
    if (calm.matches) still();
    else if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  resize();
  cur = wanted();
  draw();
  start();
  addEventListener("resize", () => { resize(); draw(); });
  addEventListener("scroll", () => { if (calm.matches) still(); }, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  calm.addEventListener("change", start);
  new MutationObserver(() => { if (calm.matches) still(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  window.Aura = {
    set(colors, from) { override = { colors, from }; if (calm.matches) still(); },
    clear() { override = null; if (calm.matches) still(); },
  };
})();
