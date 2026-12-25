(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);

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

  // the recording
  const track = $("[data-track]");
  if (!track) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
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
  const cleaner = $("[data-clean]", track);
  const out = Object.fromEntries([...track.querySelectorAll("[data-r]")].map((e) => [e.dataset.r, e]));

  let k = 1, kx = 1, size = 90, begin = 0;
  const measure = () => {
    if (matchMedia("(max-width: 820px)").matches) {
      const page = track.parentElement.parentElement.getBoundingClientRect();
      const first = $(".open").getBoundingClientRect();
      const last = $(".end").getBoundingClientRect();
      track.style.setProperty("--track-top", `${first.bottom - page.top + 96}px`);
      track.style.setProperty("--track-bottom", `${page.bottom - last.top + 74}px`);
    }
    const box = track.getBoundingClientRect();
    k = box.height / H; kx = box.width / W; size = machine.getBoundingClientRect().width || 90;
    // the page opens with the first seconds already on paper
    const top = box.top + scrollY;
    begin = Math.max(0, Math.min(H * 0.2, (innerHeight * (top > 420 ? 0.84 : 0.66) - top) / k));
  };
  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  };

  let y = 0, last = 0, tilt = 0, spin = 0, lag = 0, wiping = 0, running = false;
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
    cleaner.style.visibility = wiping ? "visible" : "hidden";
    if (wiping) cleaner.style.transform = `translate(${((0.5 + 0.34 * Math.sin(performance.now() / 85)) * W * kx - size / 2).toFixed(1)}px, 6%)`;
    out.t.parentElement.style.visibility = wiping ? "hidden" : "";
  };
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    const p = progress();
    const goal = begin + (H - begin) * p;
    if (intro && p === 0) {
      const q = Math.max(0, Math.min(1, (now - intro) / 2800));
      y = goal * q * (2 - q);
      if (q === 1) intro = 0;
    } else {
      intro = 0;
      y += (goal - y) * (calm.matches || wiping ? 1 : 1 - Math.exp(-dt * 9));
    }
    if (Math.abs(goal - y) < 0.02) y = goal;
    draw(dt);
    const still = !intro && y === goal && Math.abs(spin) < 0.05 && Math.abs(tilt) < 0.05 && !wiping;
    if (still) running = false;
    else requestAnimationFrame(tick);
  };
  const wake = () => {
    if (running) return;
    running = true; last = performance.now();
    requestAnimationFrame(tick);
  };

  measure();
  let intro = !calm.matches && progress() === 0 ? performance.now() + 250 : 0;
  y = intro ? 0 : begin + (H - begin) * progress();
  lag = at(raw, y) * kx;
  draw(0.016); wake();
  addEventListener("scroll", wake, { passive: true });
  new ResizeObserver(() => { measure(); wake(); }).observe(track.parentElement.parentElement);
  if (document.fonts) document.fonts.ready.then(() => { measure(); wake(); });

  // rewind: back to zero, wiping the paper on the way
  $("[data-rewind]")?.addEventListener("click", () => {
    if (calm.matches) { scrollTo(0, 0); return; }
    const from = scrollY, start = performance.now(), length = 2600;
    const stop = () => { wiping = 0; removeEventListener("wheel", stop); removeEventListener("touchstart", stop); removeEventListener("keydown", stop); };
    ["wheel", "touchstart", "keydown"].forEach((e) => addEventListener(e, stop, { passive: true, once: true }));
    wiping = 1; wake();
    const step = (now) => {
      if (!wiping) return;
      const p = Math.min(1, (now - start) / length);
      scrollTo({ top: from * (1 - p * p * (3 - 2 * p)), behavior: "instant" });
      if (p < 1) requestAnimationFrame(step);
      else { stop(); $(".top a, .top button")?.focus({ preventScroll: true }); }
    };
    requestAnimationFrame(step);
  });
})();
