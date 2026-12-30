(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // theme: the moon switches to dark, the sun to light; a choice equal to the system one is not stored
  const toggle = $("[data-theme-switch]");
  if (toggle) {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const now = () => root.dataset.theme || (system.matches ? "dark" : "light");
    const name = () => { toggle.title = `Switch to ${now() === "dark" ? "light" : "dark"} mode`; toggle.setAttribute("aria-label", toggle.title); };
    name(); system.addEventListener("change", name);
    toggle.addEventListener("click", () => {
      const t = now() === "dark" ? "light" : "dark", same = t === (system.matches ? "dark" : "light");
      if (same) delete root.dataset.theme; else root.dataset.theme = t;
      name();
      try {
        if (same) localStorage.removeItem("theme"); else localStorage.setItem("theme", t);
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
    film.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1${link.dataset.start ? `&start=${link.dataset.start}` : ""}`;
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
    const go = () => { if (want && seen) v.play().catch(() => {}); else v.pause(); b.className = want ? "" : "off"; b.setAttribute("aria-label", want ? "Pause video" : "Play video"); };
    b.type = "button";
    const flip = (e) => { e.preventDefault(); want = !want; go(); };
    b.addEventListener("click", flip);
    if (!v.closest("li")) v.addEventListener("click", flip); // in the project list the picture is a link
    v.parentElement.append(b);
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
    const dt = Math.min(0.04, Math.max(0, now - last) / 1000 || 0.016);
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

// back arrow: return to the same place in the list when the visitor came from it
document.querySelector("[data-back]")?.addEventListener("click", (e) => {
  const from = document.referrer.split(/[?#]/)[0], link = e.currentTarget;
  // a paper is also opened from its project page, so it returns to any page of this site
  const known = link.dataset.back === "site" ? from.startsWith(location.origin + "/") && from !== location.href.split(/[?#]/)[0] : from === link.href;
  if (e.metaKey || e.ctrlKey || e.shiftKey || !known) return;
  e.preventDefault(); history.back();
});

// keep the back arrow on screen after the title has scrolled away
(() => {
  const back = document.querySelector("[data-back]"), facts = document.querySelector(".facts"), after = document.querySelector(".after");
  if (!back || !facts || !after) return;
  new IntersectionObserver(([e]) => back.classList.toggle("stay", !e.isIntersecting), { rootMargin: "-165px 0px 99999px 0px" }).observe(facts);
  new IntersectionObserver(([e]) => back.classList.toggle("end", e.isIntersecting)).observe(after);
})();

// certificates open on top of the page; without this script the links open the picture itself
(() => {
  const links = [...document.querySelectorAll("[data-cert]")];
  if (!links.length || !window.HTMLDialogElement) return;
  const order = links.filter((a, i) => !links.slice(i + 1).some((b) => b.href === a.href)); // one entry for each certificate
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const view = document.createElement("dialog"); view.className = "paper-view"; view.setAttribute("aria-label", "Certificate");
  view.innerHTML = `<img alt=""><p></p><button type="button" class="x" aria-label="Close">${icon("M6 6l12 12M18 6 6 18")}</button><button type="button" class="prev" aria-label="Previous certificate">${icon("M14.5 5.5 8 12l6.5 6.5")}</button><button type="button" class="next" aria-label="Next certificate">${icon("M9.5 5.5 16 12l-6.5 6.5")}</button>`;
  document.body.append(view);
  let n = 0;
  const show = (i) => { n = (i + order.length) % order.length; const a = order[n], img = view.querySelector("img"); img.src = a.href; img.alt = `Certificate: ${a.dataset.cert}`; view.querySelector("p").textContent = a.dataset.cert; };
  links.forEach((a) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show(order.findIndex((b) => b.href === a.href)); view.showModal(); }));
  view.addEventListener("click", (e) => { if (e.target.closest(".prev")) show(n - 1); else if (e.target.closest(".next")) show(n + 1); else if (e.target.tagName !== "IMG") view.close(); });
  view.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(n - 1); if (e.key === "ArrowRight") show(n + 1); });
})();

// the certificate of the chosen award lies on top of the pile
(() => {
  const rows = [...document.querySelectorAll(".awards li")], sheets = [...document.querySelectorAll(".pile img")], pile = document.querySelector(".pile");
  if (!pile) return;
  const pick = (i) => [rows, sheets].forEach((all) => all.forEach((e, k) => e.classList.toggle("on", k === i)));
  rows.forEach((row, i) => { row.addEventListener("pointerenter", () => pick(i)); row.addEventListener("focusin", () => pick(i)); });
  pile.addEventListener("click", () => rows.find((r) => r.classList.contains("on")).querySelector("a").click());
})();

// the contact links fold into a menu on phones and tablets
(() => {
  const button = document.querySelector("[data-burger]"), menu = document.querySelector("#links");
  if (!button || !menu) return;
  const set = (open) => { button.setAttribute("aria-expanded", open); menu.classList.toggle("open", open); };
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  // a tap outside only closes the menu
  document.addEventListener("click", (e) => {
    if (!menu.classList.contains("open") || e.target.closest("[data-burger]")) return;
    if (!e.target.closest("#links")) { e.preventDefault(); e.stopPropagation(); }
    set(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { set(false); button.focus(); } });
})();
