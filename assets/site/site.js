(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // theme: auto, light, dark
  const toggle = $("[data-theme-switch]");
  if (toggle) {
    const order = ["auto", "light", "dark"];
    const show = (t) => {
      if (t === "auto") delete root.dataset.theme;
      else root.dataset.theme = t;
      toggle.title = `Color theme: ${t}`;
      toggle.setAttribute("aria-label", toggle.title);
    };
    show(root.dataset.theme || "auto");
    toggle.addEventListener("click", () => {
      const t = order[(order.indexOf(root.dataset.theme || "auto") + 1) % 3];
      show(t);
      try {
        if (t === "auto") localStorage.removeItem("theme");
        else localStorage.setItem("theme", t);
      } catch { /* private mode: the choice lasts for this page */ }
    });
  }

  // videos load from YouTube only when asked to play
  document.querySelectorAll("[data-video]").forEach((link) => link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const box = document.createElement("div");
    const film = document.createElement("iframe");
    box.className = "frame";
    film.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1`;
    film.title = link.parentElement.querySelector("figcaption")?.textContent || "Video";
    film.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    film.allowFullscreen = true;
    box.append(film);
    link.replaceWith(box);
    film.focus();
  }));

  // short loops: play in view, always with a pause button
  document.querySelectorAll("[data-loop]").forEach((v) => {
    const b = document.createElement("button");
    let want = !calm.matches, seen = false;
    const go = () => { if (want && seen) v.play().catch(() => {}); else v.pause(); b.textContent = want ? "Pause" : "Play"; };
    b.type = "button";
    b.addEventListener("click", (e) => { e.preventDefault(); want = !want; go(); });
    (v.closest("a")?.parentElement ?? v.parentElement).append(b);
    if (v.closest("a")) b.className = "over";
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { rootMargin: "80px" }).observe(v);
    go();
  });

  // clips with their own controls: start in view, stop out of view, respect a manual pause
  document.querySelectorAll("video[data-view]").forEach((v) => {
    let held = calm.matches, mine = false;
    v.addEventListener("pause", () => { if (!mine) held = true; mine = false; });
    v.addEventListener("play", () => { held = false; });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!held) v.play().catch(() => {}); } else if (!v.paused) { mine = true; v.pause(); }
    }, { rootMargin: "150px" }).observe(v);
  });

  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Copy failed"; }
    setTimeout(() => { b.textContent = label; }, 1600);
  }));

  // mainsprings: wound, the coils sit on the arbor; run down, they lie against the barrel
  document.querySelectorAll("[data-coil]").forEach((svg) => {
    const NS = "http://www.w3.org/2000/svg";
    const add = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
    add("circle", { cx: 100, cy: 100, r: 94 }); const line = add("path", {}); const key = add("path", { class: "post" });
    const level = +svg.dataset.coil; let w = calm.matches ? level : 0, v = 0, goal = level, on = false, last = 0;
    const draw = () => {
      const turns = 3.4 + 5.2 * w, pts = [], end = 0.6;
      for (let i = 0; i <= 420; i++) {
        const s = i / 420, a = end - turns * 2 * Math.PI * (1 - s);
        const tight = s < 0.86 ? 13 + 46 * (s / 0.86) : 59 + 32 * ((s - 0.86) / 0.14) ** 1.5;
        const slack = s < 0.2 ? 13 + 46 * (s / 0.2) ** 0.7 : 59 + 32 * ((s - 0.2) / 0.8);
        const r = slack + (tight - slack) * w;
        pts.push(`${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`);
      }
      line.setAttribute("d", "M" + pts.join("L"));
      const t = -turns * 2 * Math.PI + end, c = Math.cos(t) * 11, d = Math.sin(t) * 11;
      key.setAttribute("d", `M${100 + c} ${100 + d}L${100 - d} ${100 + c}L${100 - c} ${100 - d}L${100 + d} ${100 - c}z`);
    };
    const tick = (now) => {
      const dt = Math.min(0.03, (now - last) / 1000); last = now;
      v += ((goal - w) * 26 - v * 8.5) * dt; w += v * dt; draw();
      if (Math.abs(goal - w) < 0.002 && Math.abs(v) < 0.004) { w = goal; draw(); on = false; } else requestAnimationFrame(tick);
    };
    const wake = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
    draw();
    if (calm.matches) return;
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); wake(); } }, { threshold: 0.6 }).observe(svg);
    svg.addEventListener("click", () => { goal = 1; wake(); clearTimeout(svg.t); svg.t = setTimeout(() => { goal = level; wake(); }, 900); });
  });

  // the recording
  const track = $("[data-track]");
  if (!track) return;
  const svg = $(".rec", track);
  const [, , W, H] = svg.getAttribute("viewBox").split(" ").map(Number);
  const PER_SECOND = 10;
  const ZERO = { raw: 132, smooth: 232, near: 262 };
  const SCALE = { raw: 140, smooth: 140, near: 84 };

  // the drawn curves are also the data
  const read = (cls) => $(`.${cls}`, svg).getAttribute("d").split("M").filter(Boolean).map((part) => {
    const n = part.trim().split(/\s+/).map(Number);
    return { x: n.filter((_, i) => i % 2 === 0), y: n.filter((_, i) => i % 2) };
  });
  const raw = read("raw")[0];
  const smooth = read("smooth")[0];
  const near = read("edge");
  const at = (c, y) => {
    let lo = 0, hi = c.y.length - 1;
    if (y <= c.y[0]) return c.x[0];
    if (y >= c.y[hi]) return c.x[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.y[m] <= y) lo = m; else hi = m; }
    return c.x[lo] + ((c.x[hi] - c.x[lo]) * (y - c.y[lo])) / (c.y[hi] - c.y[lo] || 1);
  };

  // ink appears as the pens pass
  const NS = "http://www.w3.org/2000/svg";
  const clip = document.createElementNS(NS, "clipPath");
  const rect = document.createElementNS(NS, "rect");
  clip.id = "drawn";
  rect.setAttribute("x", -20); rect.setAttribute("y", -20); rect.setAttribute("width", W + 40);
  clip.append(rect); svg.prepend(clip);
  $(".ink", svg).setAttribute("clip-path", "url(#drawn)");

  const pens = $("[data-pens]", track);
  const machine = $("[data-machine]", track);
  const model = $("[data-model]", track);
  const out = Object.fromEntries([...track.querySelectorAll("[data-r]")].map((e) => [e.dataset.r, e]));

  let k = 1, kx = 1, size = 90;
  const measure = () => { const b = svg.getBoundingClientRect(); k = b.height / H; kx = b.width / W; size = machine.getBoundingClientRect().width || 90; };
  const progress = () => { const b = svg.getBoundingClientRect(); return Math.min(1, Math.max(0, (innerHeight * 0.62 - b.top) / b.height)); };

  let y = 0, last = 0, tilt = 0, spin = 0, lag = 0, running = false;
  const sign = (v) => (Math.abs(v) < 0.005 ? "0.00" : (v > 0 ? "+" : "\u2212") + Math.abs(v).toFixed(2));

  const draw = (dt) => {
    const xr = at(raw, y) * kx, xs = at(smooth, y) * kx;
    // after the last command both stand at zero, and the gap between them closes
    const close = Math.min(1, Math.max(0, (y - 1955) / 60));
    const ease = close * close * (3 - 2 * close);
    const gap = Math.max(0, xs - xr - size * 0.8) * ease;
    const px = xr + gap * 0.5, qx = xs - gap * 0.5;
    const push = Math.max(-1, Math.min(1, (px - lag) / 60));
    lag += (px - lag) * Math.min(1, dt * 7);
    spin += (push * 13 - tilt) * 150 * dt - spin * 13 * dt;
    tilt += spin * dt;
    pens.style.transform = `translateY(${(y * k).toFixed(1)}px)`;
    machine.style.transform = `translate(${(px - size / 2).toFixed(1)}px, -66%) rotate(${tilt.toFixed(2)}deg)`;
    machine.style.setProperty("--nod", `${(-tilt * 1.5 + ease * 7).toFixed(2)}deg`);
    model.style.transform = `translate(${(qx - size / 2).toFixed(1)}px, -68%)`;
    model.style.setProperty("--nod", `${(-ease * 8).toFixed(2)}deg`);
    rect.setAttribute("height", (y + 20).toFixed(1));
    out.t.textContent = `${(y / PER_SECOND).toFixed(1)} s`;
    out.raw.textContent = sign((at(raw, y) - ZERO.raw) / SCALE.raw);
    out.smooth.textContent = sign((at(smooth, y) - ZERO.smooth) / SCALE.smooth);
    const seg = near.find((s) => y >= s.y[0] - 1 && y <= s.y[s.y.length - 1] + 1);
    out.near.textContent = seg ? `${((at(seg, y) - ZERO.near) / SCALE.near).toFixed(2)} m` : "";
  };
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    const goal = progress() * H;
    y += (goal - y) * (calm.matches ? 1 : 1 - Math.exp(-dt * 9));
    if (Math.abs(goal - y) < 0.02) y = goal;
    draw(dt);
    const still = y === goal && Math.abs(spin) < 0.05 && Math.abs(tilt) < 0.05;
    if (still) running = false;
    else requestAnimationFrame(tick);
  };
  const wake = () => {
    if (running) return;
    running = true; last = performance.now();
    requestAnimationFrame(tick);
  };

  measure();
  y = progress() * H;
  lag = at(raw, y) * kx;
  draw(0.016); wake();
  addEventListener("scroll", wake, { passive: true });
  new ResizeObserver(() => { measure(); wake(); }).observe(track);
  if (document.fonts) document.fonts.ready.then(() => { measure(); wake(); });
})();
