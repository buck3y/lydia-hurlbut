// A little light on the stock.
//
// One fixed canvas, drawn small and scaled up (it is all blur, so nobody can
// tell). Colour runs outward from a focus point in four soft layers, the way an
// aura photograph does: core, inner, mid, outer. Sections choose a palette with
// data-aura="…" and may name the element the light comes from with
// data-aura-from. Moving between sections eases one light into the next.
(function () {
  const PALETTES = {
    // on ivory: barely there, a breath of each practice's colour      after dark
    lydia:  [["#fffbf4", "#fcf0e5", "#f4edf1", "#f6f2ea"], ["#5f4360", "#3e2d58", "#292045", "#17122a"]],
    oracle: [["#fcf8fb", "#f2eaf4", "#efe9f1", "#f6f2ea"], ["#533a7a", "#38295f", "#261d42", "#17122a"]],
    clair:  [["#fafbfe", "#e9eef7", "#edebf4", "#f6f2ea"], ["#414c86", "#2d3361", "#211e44", "#17122a"]],
    reiki:  [["#fffbf5", "#fcebdf", "#f8e9e4", "#f6f2ea"], ["#6c424a", "#482e47", "#2c2142", "#17122a"]],
    still:  [["#faf7f1", "#f8f5ee", "#f6f3ec", "#f6f2ea"], ["#241d3d", "#1f1936", "#1b1530", "#17122a"]],
    night:  [["#5e4688", "#45367a", "#2f265c", "#1f1840"], ["#5e4688", "#45367a", "#2f265c", "#1f1840"]],
  };

  const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FRAG = `
    precision highp float; // the noise hash falls apart in 16 bits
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
      float ang=n(normalize(p+.0001)*1.3+t*.7)*.22*smoothstep(.0,.7,length(p)); // no crease at the centre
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
  if (!gl) { canvas.remove(); return; } // the CSS gradient on <body> plain paper stands in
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
    return { y: scrollY, c: colors.flatMap(rgb), fx, fy, s: name === "still" ? 1.25 : 1 };
  }

  function resize() {
    const k = Math.min(1, 300 / Math.max(innerWidth, innerHeight));
    canvas.width = Math.max(2, Math.round(innerWidth * k));
    canvas.height = Math.max(2, Math.round(innerHeight * k));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw() {
    // the light turns with the page: scroll and it moves, stop and it rests
    const t = calm.matches ? 12 : 12 + cur.y * 0.0007;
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
    cur.y += (w.y - cur.y) * kp;
    draw();
    const left = Math.max(...w.c.map((v, i) => Math.abs(v - cur.c[i]))) + Math.abs(w.fx - cur.fx) + Math.abs(w.fy - cur.fy) + Math.abs(w.y - cur.y) / 500;
    if (left < 0.004) { cancelAnimationFrame(raf); raf = 0; } // settled: stop working
  }
  function still() { cur = wanted(); draw(); }
  function wake() { if (calm.matches) still(); else if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function start() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (calm.matches) still();
    else if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  resize();
  cur = wanted();
  draw();
  start();
  addEventListener("resize", () => { resize(); draw(); wake(); });
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  calm.addEventListener("change", start);
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  window.Aura = {
    set(colors, from) { override = { colors, from }; wake(); },
    clear() { override = null; wake(); },
  };
})();
