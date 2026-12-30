/* Working figures. Each <figure data-rig="name"> gets a small simulation or puzzle. */
(() => {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs = {}, parent) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  const set = (e, attrs) => { for (const k in attrs) e.setAttribute(k, attrs[k]); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const stage = (fig, w, h, label) => {
    const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": label });
    fig.querySelector(".rig-stage").replaceChildren(svg);
    return svg;
  };
  const where = (svg, e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, p.y];
  };
  const drag = (svg, handle, move) => {
    handle.classList.add("grab"); svg.setAttribute("role", "group");
    handle.addEventListener("pointerdown", (e) => {
      e.preventDefault(); handle.setPointerCapture(e.pointerId); handle.classList.add("held");
      const go = (ev) => move(...where(svg, ev));
      const end = () => { handle.classList.remove("held"); handle.removeEventListener("pointermove", go); };
      handle.addEventListener("pointermove", go);
      handle.addEventListener("pointerup", end, { once: true });
      handle.addEventListener("pointercancel", end, { once: true });
    });
  };
  const keys = (handle, step, move) => handle.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (d) { e.preventDefault(); move(...d); }
  });
  // run only while visible; reduced motion starts paused
  const loop = (fig, step) => {
    let on = false, seen = false, last = 0;
    const button = fig.querySelector("[data-run]");
    let want = !calm.matches;
    const show = () => { if (button) button.textContent = want ? "Pause" : "Run"; };
    const tick = (now) => {
      if (!seen || !want) { on = false; return; }
      step(Math.min(0.05, Math.max(0, now - last) / 1000)); last = now; requestAnimationFrame(tick);
    };
    const wake = () => { if (!on && seen && want) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(fig);
    button?.addEventListener("click", () => { want = !want; show(); wake(); });
    show(); step(0);
    return { get running() { return on; } };
  };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  const rigs = {
    /* the same gains on the linear model and on something closer to the bench */
    beam(fig) {
      const phone = fig.clientWidth < 560, W = phone ? 380 : 720, L = 30, C = { ideal: "#0072BD", noisy: "#D95319" }, SPAN = 12;
      const A = phone ? [[52, 34, 312, 118], [52, 210, 312, 118]] : [[58, 36, 278, 124], [418, 36, 278, 124]], P = phone ? [52, 408, 312, 170] : [58, 242, 638, 180], H = phone ? 624 : 466;
      const svg = stage(fig, W, H, "Two ball-and-beam systems with the same PID controller and a plot of the ball positions. The ideal system settles at the target, the system with noise and delay keeps oscillating.");
      svg.classList.add("mat"); svg.parentNode.classList.add("mat-fig");
      const text = (x, y, s, cls = "", more = {}) => { const e = el("text", { x, y, class: cls, ...more }, svg); e.textContent = s; return e; };
      const frame = ([x, y, w, h], title, xl, yl, X, Y, xs, ys) => {
        el("rect", { x, y, width: w, height: h, class: "bg" }, svg);
        for (const v of xs) { el("path", { d: `M${X(v)} ${y}v${h}`, class: "gr" }, svg); el("path", { d: `M${X(v)} ${y + h}v-5M${X(v)} ${y}v5`, class: "ax" }, svg); text(X(v), y + h + 15, v, "m"); }
        for (const v of ys) { el("path", { d: `M${x} ${Y(v)}h${w}`, class: "gr" }, svg); el("path", { d: `M${x} ${Y(v)}h5M${x + w} ${Y(v)}h-5`, class: "ax" }, svg); text(x - 6, Y(v) + 4, v, "e"); }
        text(x + w / 2, y - 9, title, "m b"); text(x + w / 2, y + h + 32, xl, "m"); text(0, 0, yl, "m", { transform: `translate(${x - 34} ${y + h / 2}) rotate(-90)` });
      };
      const edge = ([x, y, w, h]) => el("rect", { x, y, width: w, height: h, class: "ax" }, svg);
      const make = (a, title, color) => {
        const k = a[2] / 70, X = (v) => a[0] + a[2] / 2 + v * k, Y = (v) => a[1] + a[3] * 0.56 - v * k;
        frame(a, title, "Position (cm)", "Height (cm)", X, Y, [-30, -20, -10, 0, 10, 20, 30], [-10, 0, 10]);
        const goal = el("path", { class: "tg" }, svg), g = el("g", {}, svg);
        el("path", { d: `M${-L * k} 0H${L * k}`, class: "bm" }, g);
        const ball = el("circle", { r: 9, cy: -11, fill: color, stroke: "#000", "stroke-width": 0.8 }, g); edge(a);
        return { k, X, Y, a, goal, g, ball, x: -0.18, v: 0, th: 0, w: 0, i: 0, last: -0.18, d: 0, hold: 0, cmd: 0, hist: [] };
      };
      const ideal = make(A[0], "Ideal system", C.ideal), noisy = make(A[1], "System with noise and delay", C.noisy);
      const PY = (v) => P[1] + P[3] / 2 - v * P[3] / 70; let t = 0, goal = 0.08; const PX = (s) => P[0] + (s - Math.max(0, t - SPAN)) / SPAN * P[2];
      text(P[0] + P[2] / 2, P[1] - 28, "Ball position", "m b"); frame(P, "", "Time (s)", "Position (cm)", PX, PY, [], [-30, -15, 0, 15, 30]);
      const ticks = Array.from({ length: 8 }, () => [el("path", { class: "gr" }, svg), el("path", { class: "ax" }, svg), text(0, P[1] + P[3] + 15, "", "m")]);
      const line = (c, dash) => el("path", { fill: "none", stroke: c, "stroke-width": dash ? 1.2 : 1.8, ...(dash && { "stroke-dasharray": "6 4" }) }, svg);
      const want = { path: line("#000", 1), hist: [] }; ideal.path = line(C.ideal); noisy.path = line(C.noisy); edge(P);
      [["Target", "#000", "6 4", -124], ["Ideal", C.ideal, 0, -42], ["Noise and delay", C.noisy, 0, 30]].forEach(([n, c, d, x]) => { x += P[0] + P[2] / 2; el("path", { d: `M${x} ${P[1] - 12}h20`, stroke: c, "stroke-width": d ? 1.2 : 1.8, ...(d && { "stroke-dasharray": d }) }, svg); text(x + 25, P[1] - 8, n, "s"); });

      const [KP, KI, KD, G] = [1.15, 0.04, 0.95, 9.81 * 5 / 7];
      const control = (s, x, dt) => {
        const e = goal - x; s.i = clamp(s.i + e * dt, -0.6, 0.6);
        s.d += ((x - s.last) / dt - s.d) * 0.35; s.last = x;
        return clamp(KP * e + KI * s.i - KD * s.d, -0.24, 0.24);
      };
      const physics = (dt) => {
        for (const s of [ideal, noisy]) {
          s.hold += dt;
          if (s.hold >= 0.02 - 1e-6) { s.cmd = control(s, s === noisy ? Math.round((s.x + gauss() * 0.006) / 0.003) * 0.003 : s.x, s.hold); s.hold = 0; }
          if (s === ideal) s.th += (s.cmd - s.th) * Math.min(1, dt * 40);
          else { // a servo that lags, overshoots and sticks
            const err = Math.abs(s.cmd - s.th) < 0.012 && Math.abs(s.w) < 0.05 ? 0 : s.cmd - s.th;
            s.w += (err * 190 - s.w * 11) * dt; s.th += s.w * dt;
          }
          s.v += (G * Math.sin(s.th) - (s === noisy ? 0.12 : 0.05) * s.v) * dt; s.x += s.v * dt;
          if (Math.abs(s.x) > L / 100) { s.x = Math.sign(s.x) * L / 100; s.v *= -0.25; }
        }
      };
      const curve = (h) => h.length > 1 ? "M" + h.map(([a, v]) => `${PX(a).toFixed(1)} ${PY(v * 100).toFixed(1)}`).join("L") : "";
      const draw = () => {
        for (const s of [ideal, noisy]) {
          set(s.g, { transform: `translate(${s.X(0)} ${s.Y(0)}) rotate(${(s.th * 57.3).toFixed(2)})` }); set(s.ball, { cx: (s.x * 100 * s.k).toFixed(1) });
          set(s.goal, { d: `M${s.X(goal * 100).toFixed(1)} ${s.a[1]}v${s.a[3]}` }); set(s.path, { d: curve(s.hist) });
        }
        set(want.path, { d: curve(want.hist) });
        const from = Math.ceil(Math.max(0, t - SPAN) / 2 - 1e-6) * 2;
        ticks.forEach(([g, k, l], i) => {
          const v = from + i * 2, x = PX(v), out = x > P[0] + P[2] + 0.5; for (const e of [g, k, l]) e.style.display = out ? "none" : "";
          set(g, { d: `M${x} ${P[1]}v${P[3]}` }); set(k, { d: `M${x} ${P[1] + P[3]}v-5M${x} ${P[1]}v5` }); set(l, { x }); l.textContent = v;
        });
      };
      const ui = document.createElement("label"); ui.className = "mat-ui";
      ui.innerHTML = `<span>Target position: <output>8 cm</output></span><input type="range" min="-24" max="24" step="1" value="8" aria-label="Target position in centimetres"><i aria-hidden="true">${[-20, -10, 0, 10, 20].map((v) => `<b style="--p:${(v + 24) / 48}">${v}</b>`).join("")}</i>`;
      svg.after(ui);
      ui.querySelector("input").addEventListener("input", (e) => { goal = e.target.value / 100; ui.querySelector("output").textContent = `${e.target.value} cm`; draw(); });
      let acc = 0, rec = 1;
      loop(fig, (dt) => {
        acc += dt; while (acc > 0.002) { physics(0.002); acc -= 0.002; t += 0.002; }
        rec += dt; if (rec > 0.04) { rec = 0; for (const [h, v] of [[ideal.hist, ideal.x], [noisy.hist, noisy.x], [want.hist, goal]]) { h.push([t, v]); while (h[0][0] < t - SPAN) h.shift(); } }
        draw();
      });
    },

    /* tic-tac-toe against a complete search */
    board(fig) {
      const box = fig.querySelector(".rig-stage"), note = fig.querySelector("[data-note]");
      const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
      let cells, busy, seen;
      const won = (c) => LINES.find(([a, b, d]) => c[a] && c[a] === c[b] && c[a] === c[d]);
      const search = (c, me) => {
        seen++;
        const w = won(c); if (w) return { v: c[w[0]] === "O" ? 10 : -10 };
        const free = c.flatMap((x, i) => (x ? [] : [i])); if (!free.length) return { v: 0 };
        let best = { v: me ? -99 : 99 };
        for (const i of free) {
          c[i] = me ? "O" : "X"; const r = search(c, !me).v; c[i] = "";
          const v = r - Math.sign(r); if (me ? v > best.v : v < best.v) best = { v, i };
        }
        return best;
      };
      const grid = document.createElement("div"); grid.className = "ttt";
      const wrap = document.createElement("div"); wrap.className = "ttt-wrap"; let timer;
      const buttons = Array.from({ length: 9 }, (_, i) => {
        const b = document.createElement("button"); b.type = "button"; grid.append(b);
        b.addEventListener("click", () => play(i)); return b;
      });
      const show = () => {
        const w = won(cells);
        buttons.forEach((b, i) => {
          b.innerHTML = cells[i] === "X" ? '<svg viewBox="0 0 40 40"><path d="M9 9L31 31M31 9L9 31"/></svg>' : cells[i] === "O" ? '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12"/></svg>' : "";
          b.className = cells[i] === "O" ? "o" : ""; if (w?.includes(i)) b.classList.add("win");
          b.setAttribute("aria-label", `Row ${1 + Math.floor(i / 3)}, column ${1 + (i % 3)}: ${cells[i] || "empty"}`);
          b.disabled = !!cells[i] || !!w || busy;
        });
      };
      const reset = () => { clearTimeout(timer); wrap.className = "ttt-wrap"; wrap.replaceChildren(grid); cells = Array(9).fill(""); busy = false; note.textContent = "Your move. You are the crosses."; show(); };
      const RESULT = { win: ["You win!", "You completed a line"], lose: ["You lose", "The robot completed a line"], tie: ["Tie", "The best possible result against minimax"] };
      const over = () => { // draws the winning line first, then shows the result
        const w = won(cells); if (!w && !cells.every(Boolean)) return false;
        const kind = !w ? "tie" : cells[w[0]] === "X" ? "win" : "lose", [title, text] = RESULT[kind];
        busy = true; show(); note.textContent = "Game over."; wrap.classList.add(kind);
        if (w) {
          const at = (i) => [(i % 3) + 0.5, Math.floor(i / 3) + 0.5], [x1, y1] = at(w[0]), [x2, y2] = at(w[2]), k = 0.12;
          wrap.insertAdjacentHTML("beforeend", `<svg class="ttt-line" viewBox="0 0 3 3" aria-hidden="true"><path pathLength="1" d="M${x1 - (x2 - x1) * k} ${y1 - (y2 - y1) * k}L${x2 + (x2 - x1) * k} ${y2 + (y2 - y1) * k}"/></svg>`);
        }
        timer = setTimeout(() => {
          const card = document.createElement("div"), again = document.createElement("button"); card.className = "ttt-end"; card.setAttribute("role", "status");
          card.innerHTML = `<strong>${title}</strong><span>${text}</span>`; again.type = "button"; again.textContent = "Play again"; again.addEventListener("click", reset);
          card.append(again); wrap.append(card);
        }, calm.matches ? 0 : 1100);
        return true;
      };
      const play = (i) => {
        if (cells[i] || busy) return;
        cells[i] = "X"; if (over()) return;
        busy = true; show(); note.textContent = "Searching…";
        timer = setTimeout(() => {
          seen = 0; const m = search(cells, true); cells[m.i] = "O"; busy = false;
          if (over()) return;
          note.textContent = `${seen.toLocaleString("en")} positions searched. ${m.v > 0 ? "It has a forced win." : "It cannot lose from here."}`; show();
        }, calm.matches ? 0 : 420);
      };
      fig.querySelector("[data-reset]").addEventListener("click", reset);
      box.replaceChildren(wrap); reset();
    },

    /* breadth-first search over warehouse cells */
    planner(fig) {
      const MAP = ["....................", ".##.##.##..##.##.##.", ".##.##.##..##.##.##.", ".##.##.##..##.##.##.", "....................", "....................", ".##.##.##..##.##.##.", ".##.##.##..##.##.##.", ".##.##.##..##.##.##.", "...................."];
      const C = 36, R = MAP.length, K = MAP[0].length, W = K * C, H = R * C;
      const svg = stage(fig, W, H, "Warehouse grid. Choose a cell and a breadth-first search spreads from the robot until it finds the shortest path.");
      const note = fig.querySelector("[data-note]");
      const cell = [];
      for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) cell.push(el("rect", { x: c * C + 1.5, y: r * C + 1.5, width: C - 3, height: C - 3, class: MAP[r][c] === "#" ? "shelf" : "cell" }, svg));
      const path = el("path", { class: "l way" }, svg);
      const flag = el("rect", { width: C - 12, height: C - 12, class: "goal" }, svg);
      const bot = el("g", {}, svg);
      el("rect", { x: -13, y: -13, width: 26, height: 26, rx: 5, class: "hot" }, bot); el("rect", { x: 5, y: -6, width: 5, height: 12, class: "paper" }, bot);
      let at = 9 * K, goal = 13 * 1 + 0 * K, mode = "idle", queue, prev, order, k = 0, route = [], s = 0;
      const xy = (i) => [(i % K) * C + C / 2, Math.floor(i / K) * C + C / 2];
      const free = (i) => MAP[Math.floor(i / K)][i % K] !== "#";
      const plan = (g) => {
        goal = g; prev = new Map([[at, -1]]); queue = [at]; order = [];
        while (queue.length) {
          const i = queue.shift(); order.push(i); if (i === goal) break;
          const c = i % K; for (const j of [i - K, c < K - 1 ? i + 1 : -1, i + K, c > 0 ? i - 1 : -1]) if (j >= 0 && j < R * K && free(j) && !prev.has(j)) { prev.set(j, i); queue.push(j); }
        }
        route = []; for (let i = goal; i !== -1; i = prev.get(i)) route.unshift(i);
        cell.forEach((e) => e.classList.remove("seen")); set(path, { d: "" });
        const [x, y] = xy(goal); set(flag, { x: x - C / 2 + 6, y: y - C / 2 + 6 }); k = 0; s = 0; mode = "search";
      };
      const place = (i, f = 0) => {
        const [x, y] = xy(route[i] ?? at), [a, b] = xy(route[i + 1] ?? route[i] ?? at);
        set(bot, { transform: `translate(${x + (a - x) * f} ${y + (b - y) * f}) rotate(${a !== x || b !== y ? Math.atan2(b - y, a - x) * 57.3 : 0})` });
      };
      const finish = () => { order.forEach((i) => cell[i].classList.add("seen")); set(path, { d: "M" + route.map((i) => xy(i).join(" ")).join("L") }); at = goal; mode = "idle"; route = [goal]; place(0); };
      const say = () => { note.textContent = `${order.length} cells expanded, ${route.length - 1} moves. No shorter path exists.`; };
      svg.addEventListener("click", (e) => {
        const [x, y] = where(svg, e), i = clamp(Math.floor(y / C), 0, R - 1) * K + clamp(Math.floor(x / C), 0, K - 1);
        if (!free(i)) { note.textContent = "That is a shelf. Pick an aisle cell."; return; }
        if (mode !== "drive") { plan(i); say(); if (calm.matches) finish(); }
      });
      fig.querySelector("[data-goal]").addEventListener("click", () => {
        if (mode === "drive") return;
        let i; do i = Math.floor(Math.random() * R * K); while (!free(i) || Math.abs(i % K - at % K) < 6);
        plan(i); say(); if (calm.matches) finish();
      });
      svg.style.cursor = "pointer";
      plan(goal); say();
      if (calm.matches) finish();
      let wait = 0;
      loop(fig, (dt) => {
        if (mode === "search") { const n = Math.min(order.length, k + dt * 130); for (let i = Math.floor(k); i < n; i++) cell[order[i]]?.classList.add("seen"); k = n; place(0); if (k >= order.length) { set(path, { d: "M" + route.map((i) => xy(i).join(" ")).join("L") }); mode = "drive"; } }
        else if (mode === "drive") { s += dt * 7; if (s >= route.length - 1) { at = goal; mode = "idle"; place(route.length - 1); wait = 0; } else place(Math.floor(s), s % 1); }
        else wait += dt;
      });
    },

    /* a person's arm and a robot's arm: copying angles against solving for the hand */
    retarget(fig) {
      const W = 720, H = 400, svg = stage(fig, W, H, "Drag the person's hand. One robot arm copies the joint angles, the other solves for the hand position within its limits.");
      const note = fig.querySelector("[data-note]");
      const HU = { x: 190, y: 120, a: 92, b: 84 }, RO = { x: 520, y: 128, a: 66, b: 62 };
      const body = (p, w, h, cls) => { el("rect", { x: p.x - w, y: p.y - 14, width: w, height: h, rx: w * 0.3, class: cls }, svg); el("circle", { cx: p.x - w / 2, cy: p.y - 50, r: w * 0.3, class: cls }, svg); };
      body(HU, 92, 190, "soft"); body(RO, 84, 168, "soft");
      el("text", { x: HU.x - 92, y: 380, class: "t b" }, svg).textContent = "Operator"; el("text", { x: RO.x - 84, y: 380, class: "t b" }, svg).textContent = "Robot";
      const arm = (cls) => ({ l: el("path", { class: "limb " + cls }, svg), e: el("circle", { r: 7, class: "joint" }, svg), h: el("circle", { r: 9, class: cls === "copy" ? "ghost" : "hot" }, svg) });
      const human = arm("man"), copy = arm("copy"), solved = arm("bot");
      const target = el("path", { class: "l dash" }, svg);
      const grip = el("circle", { r: 22, class: "grip", tabindex: 0, role: "slider", "aria-label": "Operator's hand. Use the arrow keys.", "aria-valuenow": 0 }, svg);
      const fk = (p, q1, q2) => { const ex = p.x + p.a * Math.cos(q1), ey = p.y + p.a * Math.sin(q1); return [ex, ey, ex + p.b * Math.cos(q1 + q2), ey + p.b * Math.sin(q1 + q2)]; };
      const ik = (p, x, y) => { const dx = x - p.x, dy = y - p.y, d = clamp(Math.hypot(dx, dy), Math.abs(p.a - p.b) + 6, p.a + p.b - 0.5), c = clamp((d * d - p.a * p.a - p.b * p.b) / (2 * p.a * p.b), -1, 1), q2 = -Math.acos(c); return [Math.atan2(dy, dx) - Math.atan2(p.b * Math.sin(q2), p.a + p.b * Math.cos(q2)), q2]; };
      const wrap = (q) => Math.atan2(Math.sin(q), Math.cos(q));
      const LIM = { lo1: -1.75, hi1: 1.62, lo2: -1.95, hi2: -0.12 };
      const hits = (f) => { const inBody = (x, y) => x < RO.x + 5 && x > RO.x - 84 && y > RO.y - 10 && y < RO.y + 154; for (let i = 0; i <= 8; i++) { const t = i / 8; if (inBody(f[0] + (f[2] - f[0]) * t, f[1] + (f[3] - f[1]) * t) || (i > 2 && inBody(RO.x + (f[0] - RO.x) * t, RO.y + (f[1] - RO.y) * t))) return true; } return false; };
      const pose = (a, p, f) => { set(a.l, { d: `M${p.x} ${p.y}L${f[0]} ${f[1]}L${f[2]} ${f[3]}` }); set(a.e, { cx: f[0], cy: f[1] }); set(a.h, { cx: f[2], cy: f[3] }); };
      let hx = 300, hy = 60;
      const update = () => {
        const [h1, h2] = ik(HU, hx, hy), hf = fk(HU, h1, h2); pose(human, HU, hf); set(grip, { cx: hf[2], cy: hf[3] });
        const cf = fk(RO, h1, h2), bad = [];
        const w1 = wrap(h1); if (w1 < LIM.lo1 || w1 > LIM.hi1 || h2 < LIM.lo2 || h2 > LIM.hi2) bad.push("breaks a joint limit"); if (hits(cf)) bad.push("hits the torso");
        pose(copy, RO, cf); copy.l.classList.toggle("bad", !!bad.length);
        const k = (RO.a + RO.b) / (HU.a + HU.b), tx = RO.x + (hf[2] - HU.x) * k, ty = RO.y + (hf[3] - HU.y) * k; set(target, { d: `M${tx - 9} ${ty}H${tx + 9}M${tx} ${ty - 9}V${ty + 9}` });
        let best = null; // small search over the feasible set: closest hand, no contact
        for (let a = LIM.lo1; a <= LIM.hi1; a += 0.03) for (let b = LIM.lo2; b <= LIM.hi2; b += 0.03) { const f = fk(RO, a, b), c = Math.hypot(f[2] - tx, f[3] - ty); if ((!best || c < best.c) && !hits(f)) best = { c, f }; }
        pose(solved, RO, best.f);
        note.textContent = bad.length ? `Copying the angles ${bad.join(" and ")}. The solver stops at the closest pose it can hold.` : "Here copying the angles would work too. Move the hand across the body or behind it.";
        grip.setAttribute("aria-valuetext", note.textContent);
      };
      drag(svg, grip, (x, y) => { hx = clamp(x, 20, 400); hy = clamp(y, 10, 330); update(); });
      keys(grip, 10, (a, b) => { hx = clamp(hx + a, 20, 400); hy = clamp(hy + b, 10, 330); update(); });
      update();
    },

    /* one arm moved by hand, the other following its joint angles */
    follower(fig) {
      const W = 720, H = 340, LEN = [92, 82, 62], svg = stage(fig, W, H, "Drag the tip of the left arm. The right arm follows its joint angles.");
      const arm = (x, cls, name) => { el("rect", { x: x - 34, y: 296, width: 68, height: 14, class: "ink" }, svg); el("text", { x: x - 34, y: 332, class: "t b" }, svg).textContent = name; const l = el("path", { class: "limb " + cls }, svg); const j = LEN.map(() => el("circle", { r: 7, class: "joint" }, svg)); const g = el("path", { class: "l claw" }, svg); return { x, l, j, g }; };
      const lead = arm(200, "man", "Leader, torque off"), foll = arm(520, "bot", "Follower");
      let q = [-1.9, 0.9, 0.7], p = [...q], v = [0, 0, 0], goal = null;
      const pts = (a, q) => { let x = a.x, y = 296, s = 0; return [[x, y], ...LEN.map((l, i) => { s += q[i]; x += l * Math.cos(s); y += l * Math.sin(s); return [x, y]; })]; };
      const pose = (a, q) => { const P = pts(a, q), s = q[0] + q[1] + q[2]; set(a.l, { d: "M" + P.map((r) => r.map((n) => n.toFixed(1)).join(" ")).join("L") }); P.slice(0, 3).forEach((r, i) => set(a.j[i], { cx: r[0], cy: r[1] })); const [x, y] = P[3], u = [Math.cos(s), Math.sin(s)], n = [-u[1], u[0]]; set(a.g, { d: `M${x + n[0] * 9 + u[0] * 18} ${y + n[1] * 9 + u[1] * 18}L${x + n[0] * 9} ${y + n[1] * 9}L${x - n[0] * 9} ${y - n[1] * 9}L${x - n[0] * 9 + u[0] * 18} ${y - n[1] * 9 + u[1] * 18}` }); return P[3]; };
      const grip = el("circle", { r: 26, class: "grip", tabindex: 0, role: "slider", "aria-label": "Tip of the leader arm. Use the arrow keys.", "aria-valuenow": 0 }, svg);
      const reach = (x, y) => { for (let n = 0; n < 14; n++) for (let i = 2; i >= 0; i--) { const P = pts(lead, q), [bx, by] = P[i], [ex, ey] = P[3]; const d = Math.atan2(y - by, x - bx) - Math.atan2(ey - by, ex - bx); q[i] += clamp(Math.atan2(Math.sin(d), Math.cos(d)), -0.12, 0.12); if (i) q[i] = clamp(q[i], -2.2, 2.2); else q[0] = clamp(q[0], -2.9, -0.25); } };
      drag(svg, grip, (x, y) => { goal = [clamp(x, 10, 400), clamp(y, 16, 286)]; reach(...goal); });
      keys(grip, 12, (a, b) => { const P = pts(lead, q)[3]; goal = [clamp(P[0] + a, 10, 400), clamp(P[1] + b, 16, 286)]; reach(...goal); grip.setAttribute("aria-valuetext", `${Math.round(goal[0])} across, ${Math.round(296 - goal[1])} up`); if (calm.matches) { p = [...q]; draw(); } });
      const draw = () => { const [x, y] = pose(lead, q); set(grip, { cx: x, cy: y }); pose(foll, p); };
      let t = 0;
      loop(fig, (dt) => { t += dt; if (!goal && dt) reach(250 + 70 * Math.sin(t * 0.8), 150 + 60 * Math.sin(t * 1.3)); for (let i = 0; i < 3; i++) { v[i] += ((q[i] - p[i]) * 190 - v[i] * 24) * dt; p[i] += v[i] * dt; } draw(); });
    },

    /* the reachable workspace as a safety zone */
    zones(fig) {
      const W = 720, H = 420, X = 360, Y = 236, svg = stage(fig, W, H, "Workcell from above. Drag the person toward the arm: it slows in the yellow zone and stops in the red one.");
      const note = fig.querySelector("[data-note]");
      el("ellipse", { cx: X, cy: Y, rx: 262, ry: 176, class: "zone-y" }, svg);
      const red = el("ellipse", { cx: X, cy: Y, rx: 168, ry: 138, class: "zone-r" }, svg);
      el("rect", { x: X - 96, y: Y - 34, width: 192, height: 68, class: "soft" }, svg);
      const l = el("path", { class: "limb bot" }, svg), tip = el("circle", { r: 9, class: "hot" }, svg); el("circle", { cx: X, cy: Y, r: 17, class: "ink" }, svg);
      const man = el("g", { tabindex: 0, role: "slider", "aria-label": "Person. Use the arrow keys.", "aria-valuenow": 0 }, svg); el("ellipse", { rx: 27, ry: 15, class: "ink" }, man); el("circle", { r: 11, class: "paper" }, man); el("circle", { r: 30, class: "grip" }, man);
      let mx = 640, my = 90, t = 0, speed = 1, target = 1;
      const place = () => {
        set(man, { transform: `translate(${mx} ${my})` });
        const d = (a, b) => ((mx - X) / a) ** 2 + ((my - Y) / b) ** 2; target = d(168 + 14, 138 + 14) < 1 ? 0 : d(262 + 10, 176 + 10) < 1 ? 0.3 : 1; red.classList.toggle("on", !target);
        note.textContent = target === 1 ? "Clear: full speed." : target ? "Close: reduced speed." : "Inside the reachable workspace: stopped.";
        man.setAttribute("aria-valuetext", note.textContent);
        if (calm.matches) { speed = target; arm(); }
      };
      const arm = () => { const a = Math.sin(t * 1.1) * 1.25 - 0.3, b = Math.cos(t * 1.7) * 0.8 + 0.9, x = X + 76 * Math.cos(a), y = Y + 76 * Math.sin(a), x2 = x + 66 * Math.cos(a + b), y2 = y + 66 * Math.sin(a + b); set(l, { d: `M${X} ${Y}L${x} ${y}L${x2} ${y2}` }); set(tip, { cx: x2, cy: y2 }); };
      drag(svg, man, (x, y) => { mx = clamp(x, 30, W - 30); my = clamp(y, 24, H - 24); place(); });
      keys(man, 14, (a, b) => { mx = clamp(mx + a, 30, W - 30); my = clamp(my + b, 24, H - 24); place(); });
      place(); loop(fig, (dt) => { speed += (target - speed) * Math.min(1, dt * (target ? 3 : 14)); if (!target && speed < 0.02) speed = 0; t += dt * speed * 1.5; arm(); });
    },
  };
  document.querySelectorAll("[data-rig]").forEach((fig) => rigs[fig.dataset.rig]?.(fig));
})();
