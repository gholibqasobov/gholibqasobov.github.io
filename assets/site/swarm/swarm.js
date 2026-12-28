/* A swarm of small modules that holds the shape of a Unitree G1.
   Shape: Unitree's G1 model (BSD-3, see swarm/LICENSE.txt). Walk: recorded from a trained policy. */
(() => {
  "use strict";
  const canvas = document.querySelector("[data-swarm]");
  if (!canvas) return;
  const off = () => { canvas.classList.add("off"); document.querySelector(".hint")?.remove(); };
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!gl) { off(); return; }
  const slot = document.querySelector("[data-swarm-slot]"), home = canvas.parentElement, narrow = matchMedia("(max-width: 860px)");
  const seat = () => { if (slot && narrow.matches) slot.prepend(canvas); else if (canvas.parentElement !== home) home.prepend(canvas); };
  seat(); narrow.addEventListener("change", seat);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const base = canvas.dataset.swarm;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const VS = `#version 300 es
  in vec3 v; in vec3 vn; in vec3 p; in vec3 n; in vec2 s; uniform mat4 vp; uniform float size; out vec3 N; out vec2 S; out vec3 W;
  void main(){ vec3 z=normalize(n+vec3(1e-4,2e-4,0.)); vec3 x=normalize(cross(abs(z.z)<.9?vec3(0,0,1):vec3(1,0,0),z)); vec3 y=cross(z,x);
    mat3 m=mat3(x,y,z); W=p+m*(v*size*(.88+.24*fract(s.x))); N=m*vn; S=s; gl_Position=vp*vec4(W,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 N; in vec2 S; in vec3 W; uniform vec3 eye,ink,pale,hot,sky,lit; out vec4 o;
  void main(){ vec3 n=normalize(N), e=normalize(eye-W), l=normalize(vec3(.55,-.45,.9)); if(dot(n,e)<0.) n=-n;
    float d=max(dot(n,l),0.), h=pow(max(dot(n,normalize(l+e)),0.),38.), r=pow(1.-max(dot(n,e),0.),3.);
    vec3 c=S.x>1.?pale:ink; float g=fract(S.x); c=mix(c*(.86+.28*g),hot,S.y); c=c*(.42+.72*d+.2*(n.z*.5+.5))+sky*(h*.3+r*.16); if(S.x>2.) c=mix(lit*(.9+.2*max(n.x,0.)),c,S.y*.6); o=vec4(c,1.); }`;
  // soft shadows under the feet and the body
  const VS2 = `#version 300 es
  in vec2 c; uniform mat4 vp; out vec2 q; void main(){ q=c*1.1; gl_Position=vp*vec4(q,0.001,1.); }`;
  const FS2 = `#version 300 es
  precision highp float; in vec2 q; uniform vec4 feet; uniform vec3 shade; uniform float depth; out vec4 o;
  void main(){ float a=exp(-dot(q-feet.xy,q-feet.xy)*52.), b=exp(-dot(q-feet.zw,q-feet.zw)*52.), m=exp(-dot(q-(feet.xy+feet.zw)*.5,q-(feet.xy+feet.zw)*.5)*7.); float k=clamp(.34*(a+b)+.2*m,0.,.55)*depth*smoothstep(1.1,.7,length(q)); o=vec4(shade*k,k); }`;
  const program = (V, F) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); return p;
  };
  // one module: a beveled hexagonal tile
  const tile = () => {
    const out = [], ring = (r, z) => [...Array(6)].map((_, i) => [r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3), z]);
    const a = ring(0.62, 0.55), b = ring(1, 0.12);
    const tri = (p, q, r) => { const u = q.map((x, i) => x - p[i]), w = r.map((x, i) => x - p[i]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); for (const k of [p, q, r]) out.push(...k, ...n.map((x) => x / l)); };
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; if (i < 4) tri(a[0], a[i + 1], a[Math.min(i + 2, 5)]); tri(b[i], b[j], a[j]); tri(b[i], a[j], a[i]); }
    return new Float32Array(out);
  };

  const start = async () => {
    const [G, raw] = await Promise.all([fetch(base + "g1.json").then((r) => r.json()), fetch(base + "g1.bin").then((r) => r.arrayBuffer())]);
    const total = raw.byteLength / 10, phone = innerWidth < 861, count = phone ? Math.round(total * 0.6) : total, floorN = phone ? 140 : 280, n = count + floorN;
    const i16 = new Int16Array(raw), i8 = new Int8Array(raw), k16 = 0.6 / 32767;
    const J = G.chain, dof = G.names.length, id = Object.fromEntries(G.names.map((x, i) => [x, i]));

    /* kinematics: body frames as 3x4, row-major */
    const M = [...Array(J.length + 1)].map(() => new Float64Array(12)), axis = [...Array(dof)].map(() => new Float64Array(6)), bodyOf = [];
    const lim = J.filter((j) => j[1] >= 0).map((j) => j[5]);
    J.forEach((j, i) => { if (j[1] >= 0) bodyOf[j[1]] = i + 1; });
    const root = (z, roll, pitch, yaw, x = 0, y = 0) => { const a = Math.cos(roll), b = Math.sin(roll), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(yaw), f = Math.sin(yaw); M[0].set([e * c, e * d * b - f * a, e * d * a + f * b, x, f * c, f * d * b + e * a, f * d * a - e * b, y, -d, c * b, c * a, z]); };
    const fk = (q, from = 0) => {
      for (let i = from; i < J.length; i++) {
        const [par, m, x, r, a] = J[i], P = M[par], O = M[i + 1], R = [];
        for (let u = 0; u < 3; u++) { for (let w = 0; w < 3; w++) R[u * 3 + w] = P[u * 4] * r[w] + P[u * 4 + 1] * r[3 + w] + P[u * 4 + 2] * r[6 + w]; O[u * 4 + 3] = P[u * 4] * x[0] + P[u * 4 + 1] * x[1] + P[u * 4 + 2] * x[2] + P[u * 4 + 3]; }
        if (m < 0) { for (let u = 0; u < 3; u++) for (let w = 0; w < 3; w++) O[u * 4 + w] = R[u * 3 + w]; continue; }
        const c = Math.cos(q[m]), s = Math.sin(q[m]), k = a[0] ? 0 : a[1] ? 1 : 2, u1 = (k + 1) % 3, u2 = (k + 2) % 3, A = axis[m];
        for (let u = 0; u < 3; u++) { const e = R[u * 3 + u1], f = R[u * 3 + u2]; O[u * 4 + k] = R[u * 3 + k]; O[u * 4 + u1] = e * c + f * s; O[u * 4 + u2] = f * c - e * s; A[u] = R[u * 3 + k]; A[3 + u] = O[u * 4 + 3]; }
      }
    };
    const arm = (s) => ["shoulder_pitch", "shoulder_roll", "shoulder_yaw", "elbow", "wrist_roll", "wrist_pitch", "wrist_yaw"].map((x) => id[s + "_" + x]);
    const arms = { left: { j: arm("left"), w: 0, t: [0.3, 0.2, 0.9], y: 1 }, right: { j: arm("right"), w: 0, t: [0.3, -0.2, 0.9], y: -1 } };
    for (const s in arms) arms[s].hand = bodyOf[id[s + "_wrist_yaw"]];
    const armStart = Math.min(...arms.left.j.concat(arms.right.j).map((m) => bodyOf[m] - 1));
    const tip = (a) => { const H = M[a.hand]; return [H[0] * 0.09 + H[3], H[4] * 0.09 + H[7], H[8] * 0.09 + H[11]]; };
    const solve = (a, q, rest) => { // damped least squares with joint limits and a pull toward rest
      for (let it = 0; it < 5; it++) {
        const p = tip(a), e = a.t.map((v, i) => clamp(v - p[i], -0.08, 0.08)), C = a.j.map((m) => { const A = axis[m], d = [p[0] - A[3], p[1] - A[4], p[2] - A[5]]; return [A[1] * d[2] - A[2] * d[1], A[2] * d[0] - A[0] * d[2], A[0] * d[1] - A[1] * d[0]]; });
        const S = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const c of C) for (let u = 0; u < 3; u++) for (let w = 0; w < 3; w++) S[u * 3 + w] += c[u] * c[w]; S[0] += 0.004; S[4] += 0.004; S[8] += 0.004;
        const D = S[0] * (S[4] * S[8] - S[5] * S[7]) - S[1] * (S[3] * S[8] - S[5] * S[6]) + S[2] * (S[3] * S[7] - S[4] * S[6]);
        const y = [(e[0] * (S[4] * S[8] - S[5] * S[7]) - S[1] * (e[1] * S[8] - S[5] * e[2]) + S[2] * (e[1] * S[7] - S[4] * e[2])) / D, (S[0] * (e[1] * S[8] - S[5] * e[2]) - e[0] * (S[3] * S[8] - S[5] * S[6]) + S[2] * (S[3] * e[2] - e[1] * S[6])) / D, (S[0] * (S[4] * e[2] - e[1] * S[7]) - S[1] * (S[3] * e[2] - e[1] * S[6]) + e[0] * (S[3] * S[7] - S[4] * S[6])) / D];
        a.j.forEach((m, i) => { q[m] = clamp(q[m] + C[i][0] * y[0] + C[i][1] * y[1] + C[i][2] * y[2] + (rest[m] - q[m]) * 0.02, lim[m][0] * 0.96, lim[m][1] * 0.96); });
        fk(q, armStart);
      }
    };

    /* modules */
    const L = new Uint8Array(count), P0 = new Float32Array(count * 3), N0 = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { L[i] = G.links[i8[i * 10 + 9] & 63]; for (let k = 0; k < 3; k++) { P0[i * 3 + k] = i16[i * 5 + k] * k16; N0[i * 3 + k] = i8[i * 10 + 6 + k] / 127; } }
    const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), nrm = new Float32Array(n * 3), look = new Float32Array(n * 2), rnd = new Float32Array(n * 4), join = new Float32Array(n);
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) rnd[i * 4 + k] = Math.random(); look[i * 2] = Math.random() * 0.98 + (i >= count ? 1 : i8[i * 10 + 9] & 64 ? 2 : G.tone[i8[i * 10 + 9] & 63]); nrm[i * 3 + 2] = 1; }

    /* pose */
    const q = new Float64Array(dof), rest = new Float64Array(dof), W = G.walk, SW = G.stand; let walk = 0, phase = 0, lean = 0, turn = 0, mode = "follow", t = 0, hello = 0;
    for (let m = 0; m < dof; m++) q[m] = SW[3 + m];
    const pointer = { x: 0, y: 0, on: false, sx: 0, sy: 0, vx: 0, vy: 0 };
    const pose = (dt) => {
      phase = (phase + dt * G.hz) % W.length;
      const a = Math.floor(phase), b = (a + 1) % W.length, f = phase - a, at = (k) => (W[a][k] * (1 - f) + W[b][k] * f) * walk + SW[k] * (1 - walk);
      walk += ((mode === "walk" ? 1 : 0) - walk) * Math.min(1, dt * 4);
      for (let m = 0; m < dof; m++) rest[m] = at(3 + m);
      const now = mode === "follow" && hello > 0 && t > hello && t < hello + 3 ? "wave" : mode, breathe = Math.sin(t * 1.3) * 0.004 * (1 - walk), follow = now === "follow" && pointer.on;
      turn += ((follow ? clamp((pointer.w?.[1] ?? 0) * 0.75, -0.7, 0.7) : mode === "think" ? 0.1 : 0) - turn) * Math.min(1, dt * 4); lean += ((follow ? clamp((1.05 - (pointer.w?.[2] ?? 1.05)) * 0.35, -0.12, 0.3) : mode === "think" ? 0.1 : 0) - lean) * Math.min(1, dt * 4);
      const armed = new Set(arms.left.j.concat(arms.right.j)); for (let m = 0; m < dof; m++) if (!armed.has(m)) q[m] = rest[m];
      q[id.waist_yaw] += turn; q[id.waist_pitch] += lean;
      const yaw = -0.22 + (mode === "walk" ? -0.5 : 0) * walk; root(at(0) + breathe, at(1), at(2), yaw); fk(q);
      for (const s in arms) {
        const A = arms[s]; let want = 0, to = null; const T = M[bodyOf[id.waist_pitch]], place = (x, y, z) => [0, 1, 2].map((u) => T[u * 4] * x + T[u * 4 + 1] * y + T[u * 4 + 2] * z + T[u * 4 + 3]);
        if (follow && pointer.w && (pointer.w[1] - Math.sin(yaw) * 0.1) * A.y > -0.04) { want = 1; const S = axis[A.j[0]], d = [pointer.w[0] - S[3], pointer.w[1] - S[4], pointer.w[2] - S[5]], l = Math.hypot(...d), r = clamp(l, 0.2, 0.46); to = d.map((v, i) => S[3 + i] + v / l * r); }
        if (now === "wave" && s === "right") { want = 1; to = place(0.2, -0.3 + 0.1 * Math.sin(t * 5), 0.47); }
        if (mode === "think") { want = 1; to = s === "right" ? place(0.19, 0.0, 0.33) : place(0.24, -0.06, 0.1); }
        A.w += (want - A.w) * Math.min(1, dt * 5); if (to) for (let k = 0; k < 3; k++) A.t[k] += (to[k] - A.t[k]) * Math.min(1, dt * 9);
        if (A.w > 0.02 && want) { solve(A, q, rest); } else { for (const m of A.j) q[m] += (rest[m] - q[m]) * Math.min(1, dt * (walk > 0.1 ? 14 : 5)); fk(q, armStart); }
      }
    };

    /* camera */
    let eye = [3.55, 0, 1.02], vp = new Float32Array(16), cam = {}; const target = [0, 0, innerWidth < 861 ? 0.62 : 0.69];
    const camera = () => {
      const w = canvas.width / canvas.height, tall = narrow.matches, fy = (tall ? 1 : Math.min(1, w / 1.42)) / Math.tan((tall ? 27 : 26) * Math.PI / 360), fx = fy / w, off = tall ? 0 : +(canvas.dataset.shift ?? 0.42);
      const f = target.map((v, i) => v - eye[i]), fl = Math.hypot(...f); f.forEach((v, i) => { f[i] = v / fl; }); const r = [-f[1], f[0], 0].map((v) => -v), rl = Math.hypot(...r); r.forEach((v, i) => { r[i] = v / rl; });
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; if (u[2] < 0) { u.forEach((v, i) => { u[i] = -v; }); }
      const d = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]), nz = 0.5, fz = 14, A = (fz + nz) / (nz - fz), B = 2 * fz * nz / (nz - fz);
      const row = [[r, fx], [u, fy]], X = [...r, d(r)].map((v, i) => v * fx + off * [...f, d(f)][i]), Y = [...u, d(u)].map((v) => v * fy), F = [...f, d(f)], Z = F.map((v) => -v * A); Z[3] += B;
      for (let i = 0; i < 4; i++) { vp[i * 4] = X[i]; vp[i * 4 + 1] = Y[i]; vp[i * 4 + 2] = Z[i]; vp[i * 4 + 3] = F[i]; }
      cam = { f, r, u, fx, fy, off };
    };
    const unproject = (sx, sy) => { // onto the plane in front of the chest
      const { f, r, u, fx, fy, off } = cam, d = [0, 1, 2].map((i) => f[i] + r[i] * (sx - off) / fx + u[i] * sy / fy), k = (0.34 - eye[0]) / d[0]; return [0.34, eye[1] + d[1] * k, eye[2] + d[2] * k];
    };

    /* swarm */
    let born = 0;
    const bx = new Float32Array(floorN), by = new Float32Array(floorN);
    for (let i = 0; i < floorN; i++) { const g = Math.random() * 6.283, R = 0.24 + 0.46 * Math.sqrt(Math.random()); bx[i] = Math.cos(g) * R; by[i] = Math.sin(g) * R; }
    const scatter = (all) => { for (let i = 0; i < n; i++) { const r = rnd.subarray(i * 4, i * 4 + 4), y = -3.4 + r[0] * 2.4; if (all) { pos[i * 3] = gauss() * 0.55 + 0.1; pos[i * 3 + 1] = y; pos[i * 3 + 2] = 0.012 + r[1] * 0.05; } join[i] = 0; } born = t; };
    const step = (dt) => {
      const age = t - born, dx = -0.72 * walk * Math.cos(-0.22 - 0.5 * walk) * dt, dy = -0.72 * walk * Math.sin(-0.22 - 0.5 * walk) * dt;
      for (let i = 0; i < n; i++) {
        const a = i * 3, r0 = rnd[i * 4], r1 = rnd[i * 4 + 1], r2 = rnd[i * 4 + 2], r3 = rnd[i * 4 + 3]; let x, y, z, nx = 0, ny = 0, nz = 1, k, c;
        let on = false;
        if (i >= count) {
          const f = i - count; bx[f] += dx; by[f] += dy; if (bx[f] * bx[f] + by[f] * by[f] > 0.52) { bx[f] *= -0.98; by[f] *= -0.98; if (age > 4) { pos[a] = bx[f]; pos[a + 1] = by[f]; } }
          if (age > 4) { pos[a] += (bx[f] - pos[a]) * Math.min(1, dt * 6); pos[a + 1] += (by[f] - pos[a + 1]) * Math.min(1, dt * 6); pos[a + 2] = 0.006; vel[a] = vel[a + 1] = vel[a + 2] = 0; nrm[a] = 0.5 * (r1 - 0.5); nrm[a + 1] = 0.5 * (r2 - 0.5); nrm[a + 2] = 1; look[i * 2 + 1] *= 0.94; continue; }
        } else { const m = M[L[i]], u = P0[a], v = P0[a + 1], w = P0[a + 2]; x = m[0] * u + m[1] * v + m[2] * w + m[3]; y = m[4] * u + m[5] * v + m[6] * w + m[7]; z = m[8] * u + m[9] * v + m[10] * w + m[11]; on = age > 0.75 + z * 1.15 + r3 * 0.6; if (on) { const e = N0[a], f = N0[a + 1], g = N0[a + 2]; nx = m[0] * e + m[1] * f + m[2] * g; ny = m[4] * e + m[5] * f + m[6] * g; nz = m[8] * e + m[9] * f + m[10] * g; } }
        if (on) { join[i] = Math.min(1, join[i] + dt * 1.1); const s = join[i]; k = 26 + 420 * s * s; c = 2 * Math.sqrt(k) * (0.62 + 0.38 * s); }
        else { if (i < count) { const g = r0 * 6.283 + t * 0.4, R = 0.1 + 0.24 * r1; x = Math.cos(g) * R; y = Math.sin(g) * R; } else { x = bx[i - count]; y = by[i - count]; } z = 0.006 + 0.012 * r2 + 0.02 * Math.max(0, Math.sin(t * 3 + x * 9 + y * 5)) * (age < 4 ? 1 : 0.15); k = age < 4 ? 9 : 3; c = 5; nx = 0.4 * (r1 - 0.5); ny = 0.4 * (r2 - 0.5); }
        const ax = k * (x - pos[a]) - c * vel[a], ay = k * (y - pos[a + 1]) - c * vel[a + 1], az = k * (z - pos[a + 2]) - c * vel[a + 2];
        vel[a] += ax * dt; vel[a + 1] += ay * dt; vel[a + 2] += az * dt; pos[a] += vel[a] * dt; pos[a + 1] += vel[a + 1] * dt; pos[a + 2] = Math.max(0.004, pos[a + 2] + vel[a + 2] * dt);
        const far = Math.min(1, (Math.abs(x - pos[a]) + Math.abs(y - pos[a + 1]) + Math.abs(z - pos[a + 2])) * 9), loose = far > 0.12, q1 = loose ? far * Math.sin(t * 7 + r0 * 40) : 0, q2 = loose ? far * Math.cos(t * 6 + r1 * 40) : 0, b = Math.min(1, dt * 16);
        nrm[a] += (nx + q1 - nrm[a]) * b; nrm[a + 1] += (ny + q2 - nrm[a + 1]) * b; nrm[a + 2] += (nz - nrm[a + 2]) * b;
        const sp = Math.hypot(vel[a], vel[a + 1], vel[a + 2]), h = clamp((sp - 0.25) * 0.55, 0, 1); look[i * 2 + 1] += (h - look[i * 2 + 1]) * Math.min(1, dt * (h > look[i * 2 + 1] ? 14 : 3));
      }
    };
    const knock = (w, power, radius) => { for (let i = 0; i < count; i++) { const a = i * 3, dy = pos[a + 1] - w[1], dz = pos[a + 2] - w[2], d = Math.hypot(dy, dz); if (d < radius && join[i] > 0.9) { const g = (1 - d / radius) * power * (0.4 + rnd[i * 4]); join[i] = 0.05; vel[a] += g * (0.5 + rnd[i * 4 + 1]); vel[a + 1] += g * dy / radius * 2; vel[a + 2] += g * (dz / radius + 0.6); } } };

    /* drawing */
    const prog = program(VS, FS), known = {}, U = (x) => known[x] ??= gl.getUniformLocation(prog, x), mesh = tile(); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST);
    const buffer = (data, name, size, stride, offset, div) => { const at = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset); gl.vertexAttribDivisor(at, div); };
    const make = (data, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; };
    make(mesh, gl.STATIC_DRAW); buffer(0, "v", 3, 24, 0, 0); buffer(0, "vn", 3, 24, 12, 0);
    const bp = make(pos, gl.DYNAMIC_DRAW); buffer(0, "p", 3, 0, 0, 1); const bn = make(nrm, gl.DYNAMIC_DRAW); buffer(0, "n", 3, 0, 0, 1); const bl = make(look, gl.DYNAMIC_DRAW); buffer(0, "s", 2, 0, 0, 1);
    const flat = gl.createVertexArray(), dark = program(VS2, FS2), D = (x) => known["d" + x] ??= gl.getUniformLocation(dark, x);
    gl.bindVertexArray(flat); make(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); { const at = gl.getAttribLocation(dark, "c"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null);
    let shade = [0, 0, 0];
    const color = (name) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); c.fillStyle = getComputedStyle(canvas).getPropertyValue(name).trim() || "#222"; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
    const paint = () => { shade = color("--mod-shade"); gl.useProgram(prog); gl.uniform3fv(U("ink"), color("--mod")); gl.uniform3fv(U("pale"), color("--mod-pale")); gl.uniform3fv(U("lit"), color("--mod-lit")); gl.uniform3fv(U("hot"), color("--mod-hot")); gl.uniform3fv(U("sky"), color("--mod-light")); gl.uniform1f(U("size"), phone ? 0.0092 : 0.0071); };
    let dense = 2;
    const size = () => { const b = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, dense); const w = Math.round(b.width * d), h = Math.round(b.height * d); if (w && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); camera(); } };
    const draw = () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); { const a = M[bodyOf[id.left_ankle_roll]], b = M[bodyOf[id.right_ankle_roll]], up = clamp((t - born - 1) / 2, 0, 1); gl.useProgram(dark); gl.bindVertexArray(flat); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniformMatrix4fv(D("vp"), false, vp); gl.uniform4f(D("feet"), a[3] + 0.03, a[7], b[3] + 0.03, b[7]); gl.uniform3fv(D("shade"), shade); gl.uniform1f(D("depth"), up); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.useProgram(prog); }
      gl.uniformMatrix4fv(U("vp"), false, vp); gl.uniform3fv(U("eye"), eye); for (const [b, d] of [[bp, pos], [bn, nrm], [bl, look]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); } gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 6, n); };

    let tally = 0, since = 0;
    const pace = (now) => {
      if (!since) { since = now; tally = 0; return; }
      tally++; if (now - since < 1500) return;
      const fps = tally * 1000 / (now - since); since = now; tally = 0;
      if (fps > 45 || t < 1) return;
      if (dense > 1) dense = Math.max(1, dense - 0.5);
    };
    let running = false, seen = false, want = !calm.matches, last = 0;
    const frame = (now) => { if (!running) return; const dt = Math.min(0.033, Math.max(0, now - last) / 1000); last = now; t += dt; size(); if (pointer.on) { pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 12); pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 12); pointer.w = unproject(pointer.sx, pointer.sy); } if (narrow.matches) mode = ["follow", "walk", "think"][Math.floor(t / 6.5) % 3]; pose(dt); step(dt); draw(); pace(now); requestAnimationFrame(frame); };
    const sync = () => { const go = want && seen && !document.hidden; if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } if (!go) { running = false; since = 0; } };
    size(); paint(); pose(0.016); scatter(true); hello = calm.matches ? 0 : 3.1;
    const settle = (s) => { for (let i = 0; i < s * 60; i++) { t += 1 / 60; pose(1 / 60); step(1 / 60); } look.forEach((_, i) => { if (i % 2) look[i] = 0; }); draw(); };
    if (calm.matches) settle(6);
    canvas.classList.add("live");
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(canvas); document.addEventListener("visibilitychange", sync);
    new ResizeObserver(() => { size(); if (!running) draw(); }).observe(canvas);
    new MutationObserver(() => { paint(); if (!running) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { paint(); if (!running) draw(); });
    const zone = canvas.closest("[data-stage]") ?? canvas;
    zone.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const b = canvas.getBoundingClientRect(); pointer.x = (e.clientX - b.left) / b.width * 2 - 1; pointer.y = 1 - (e.clientY - b.top) / b.height * 2; if (!pointer.on) { pointer.sx = pointer.x; pointer.sy = pointer.y; } pointer.on = true; });
    zone.addEventListener("pointerleave", () => { pointer.on = false; });
    zone.addEventListener("click", (e) => { if (e.target.closest("a,button") || !want) return; const b = canvas.getBoundingClientRect(); knock(unproject((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), 2.6, 0.2); });
    const button = document.querySelector("[data-swarm-run]"); if (button) { const show = () => { button.textContent = want ? "Pause" : "Play"; }; show(); button.addEventListener("click", () => { want = !want; show(); sync(); }); }
    const parts = [...document.querySelectorAll("[data-mode]")];
    if (parts.length) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !narrow.matches) mode = e.target.dataset.mode; }), { rootMargin: "-50% 0px -50% 0px" }); parts.forEach((x) => io.observe(x)); }
    window.swarm = { mode: (m) => { mode = m; }, settle, pointer: (x, y) => { pointer.x = pointer.sx = x; pointer.y = pointer.sy = y; pointer.on = true; pointer.w = unproject(x, y); }, rebuild: () => scatter(true) };
  };
  start().catch(() => off());
})();
