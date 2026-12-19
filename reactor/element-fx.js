/* 星光小镇 · 元素反应特效 + 科普字幕  (element-fx.js)
 * 由 starlight bundle 通过 window.__TownFX.api 暴露 three.js 场景对象；
 * bundle 在「投料起飞」调用 __TownFX.launch(el)，「撞入堆芯」调用 __TownFX.impact(el)。
 * 只读写独立的 localStorage key: star_reactor_fx_v1（偏好 + 反应图鉴），不触碰任何存档。
 */
(function () {
  "use strict";
  var FX = (window.__TownFX = window.__TownFX || {});
  var STORE = "star_reactor_fx_v1";
  var prefs = { voice: false, cam: true, seen: [] };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(STORE)) || {}); } catch (e) {}
  if (!Array.isArray(prefs.seen)) prefs.seen = [];
  function savePrefs() { try { localStorage.setItem(STORE, JSON.stringify(prefs)); } catch (e) {} }

  var T = null, Q = 1, SPH = null, CYL = null;
  var TAU = Math.PI * 2;
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var eo = function (k) { return 1 - Math.pow(1 - k, 3); };
  var ei = function (k) { return k * k * k; };
  var NEU = "#dfe8f3", PRO = "#ff5a6e", HE = "#ffd166", ALPHA = "#ffd166";

  /* ------------------------------------------------------------------ 引擎 */
  var FX_SPEED = 0.56; // 约 1.8 倍慢放延长所有 3D 化学/核反应特效时长，让星星看个够！
  var jobs = [], last = 0, running = 0;
  function fx(fn) { jobs.push({ t: 0, fn: fn }); }
  function tick(now) {
    var dt = Math.min(0.05, (now - (last || now)) / 1000) * FX_SPEED; last = now;
    for (var i = jobs.length - 1; i >= 0; i--) {
      var j = jobs[i]; j.t += dt;
      var r; try { r = j.fn(j.t, dt); } catch (e) { r = false; console.warn("[fx]", e); }
      if (r === false) jobs.splice(i, 1);
    }
    updLabels();
    requestAnimationFrame(tick);
  }
  function wait(s) { return new Promise(function (res) { fx(function (t) { if (t >= s) { res(); return false; } }); }); }
  function V(x, y, z) { return new T.Vec(x || 0, y || 0, z || 0); }
  function col(c) { return new T.Color(c); }
  function P0() { return T.core.clone().add(V(0, 2.4, 0)); }
  function rdir(s) { return new T.Vec().randomDirection().multiplyScalar(s); }
  function hdir(a, s, y) { return V(Math.cos(a) * s, y || 0, Math.sin(a) * s); }
  function add(o, pos) { if (pos) o.position.copy(pos); T.scene.add(o); return o; }
  function glow(c, size, op, pos) { return add(T.glow(col(c), size, op == null ? 1 : op), pos || T.core); }
  function ball(c, r, pos, bright) {
    var m = new T.Mesh(SPH, new T.Basic({ color: col(c).multiplyScalar(bright || 2.2), toneMapped: false }));
    m.scale.setScalar(r); m.userData.r = r;
    m.add(T.glow(col(c), 3.2, 0.55)); // 子 sprite 跟随缩放
    return add(m, pos);
  }
  function kill(o) {
    if (!o || !o.parent) return;
    o.parent.remove(o);
    (function d(x) {
      (x.children || []).forEach(d);
      if (x.geometry && !x.isSprite && x.geometry !== SPH && x.geometry !== CYL) x.geometry.dispose();
      if (x.material) x.material.dispose();
    })(o);
  }
  function spark(pos, c, o) {
    o = o || {};
    var lifeScale = 1.55;
    T.spark(pos, { color: col(c), size: o.size == null ? 1 : o.size, max: (o.max == null ? 1 : o.max) * lifeScale,
      grow: (o.grow == null ? -0.6 : o.grow) / lifeScale, op: o.op == null ? 1 : o.op, vel: (o.vel || V()).clone().multiplyScalar(0.75), puff: o.puff });
  }
  function burst(pos, c, n, sp, o) { n = Math.max(1, Math.round(n * Q)); for (var i = 0; i < n; i++) spark(pos, c, Object.assign({}, o, { vel: rdir(R(sp * 0.45, sp)) })); }
  function ring(pos, c, n, sp, o) { n = Math.max(4, Math.round(n * Q)); var a0 = Math.random() * TAU; for (var i = 0; i < n; i++) spark(pos, c, Object.assign({}, o, { vel: hdir(a0 + i / n * TAU, sp) })); }
  function flash(pos, c, from, to, dur, op) {
    op = op == null ? 1 : op; var s = glow(c, from, op, pos);
    fx(function (t) { var k = t / dur; if (k >= 1) { kill(s); return false; } var sc = from + (to - from) * eo(k); s.scale.set(sc, sc, 1); s.material.opacity = op * (1 - k) * (1 - k); });
    return s;
  }
  function fly(o, to, dur, opt) {
    opt = opt || {}; var from = o.position.clone();
    return new Promise(function (res) {
      fx(function (t) {
        if (!o.parent) { res(); return false; }
        var k = Math.min(1, t / dur), e = opt.ease ? opt.ease(k) : k;
        o.position.lerpVectors(from, to, e);
        if (opt.arc) o.position.y += Math.sin(k * Math.PI) * opt.arc;
        if (opt.trail && Math.random() < 0.8 * Q + 0.2) spark(o.position, opt.trail, { size: opt.ts || 0.7, max: 0.45, grow: -1.2, op: 0.85 });
        if (k >= 1) { res(); return false; }
      });
    });
  }
  function fade(o, dur, grow) {
    var s0 = o.scale.x;
    return new Promise(function (res) {
      fx(function (t) {
        if (!o.parent) { res(); return false; }
        var k = Math.min(1, t / dur), s = s0 * (grow ? 1 + k * grow : 1 - k);
        o.scale.set(Math.max(0.001, s), Math.max(0.001, s), o.isSprite ? 1 : Math.max(0.001, s));
        if (o.material) { o.material.transparent = true; o.material.opacity = 1 - k; }
        if (k >= 1) { kill(o); res(); return false; }
      });
    });
  }
  function emit(dur, rate, fn) { var acc = 0; fx(function (t, dt) { if (t > dur) return false; acc += rate * Q * dt; while (acc >= 1) { acc--; fn(t / dur); } }); }
  /* 有重力的粒子（火花、水滴、铁水） */
  function drops(pos, c, n, o) {
    o = o || {}; n = Math.max(1, Math.round(n * Q));
    var ps = [], g = o.g == null ? 14 : o.g, life = o.life || 1.6, sp = o.speed == null ? 5 : o.speed, up = o.up == null ? 6 : o.up;
    for (var i = 0; i < n; i++) {
      var cc = typeof c === "function" ? c(i) : c;
      var off = o.spawn ? o.spawn(i) : V();
      var s = glow(cc, (o.size || 0.8) * R(0.7, 1.2), 1, pos.clone().add(off));
      ps.push({ s: s, v: o.vel ? o.vel(i, off) : V(R(-sp, sp), R(up * 0.4, up), R(-sp, sp)), life: life * R(0.7, 1.25) });
    }
    fx(function (t, dt) {
      var alive = 0;
      ps.forEach(function (p) {
        if (!p.s.parent) return;
        var k = t / p.life; if (k >= 1) { kill(p.s); return; }
        alive++; p.v.y -= g * dt; p.s.position.addScaledVector(p.v, dt);
        if (o.floor != null && p.s.position.y < o.floor) { p.s.position.y = o.floor; p.v.y *= -0.3; p.v.x *= 0.6; p.v.z *= 0.6; }
        p.s.material.opacity = 1 - k * k;
      });
      if (!alive) return false;
    });
  }
  /* 屏幕层：闪光 / 霜冻 / 抖动 */
  var flashEl, frostEl, layer, capEl;
  function screenFlash(c, a, dur) {
    if (!flashEl) return;
    flashEl.style.transition = "none"; flashEl.style.background = "radial-gradient(circle at 50% 45%," + c + " 0%,transparent 72%)";
    flashEl.style.opacity = a; void flashEl.offsetWidth;
    flashEl.style.transition = "opacity " + (dur || 0.7) + "s ease-out"; flashEl.style.opacity = 0;
  }
  function frost(dur) { if (!frostEl) return; frostEl.classList.add("on"); setTimeout(function () { frostEl.classList.remove("on"); }, (dur || 2.5) * 1000); }
  function shake(px, dur) {
    var app = document.getElementById("app"); if (!app) return;
    fx(function (t) { var k = t / dur; if (k >= 1) { app.style.transform = ""; return false; } var m = px * (1 - k); app.style.transform = "translate(" + R(-m, m).toFixed(1) + "px," + R(-m, m).toFixed(1) + "px)"; });
  }
  /* 3D → 屏幕的小标签 */
  var labels = [];
  function label(obj, html, c, dur) {
    if (!layer) return;
    var d = document.createElement("div"); d.className = "fxlab"; d.innerHTML = html; d.style.color = c || "#fff";
    layer.appendChild(d); labels.push({ o: obj, d: d, until: dur ? performance.now() + dur * 1750 : 0 });
  }
  var tmpV = null;
  function updLabels() {
    if (!labels.length || !T) return;
    var now = performance.now(), W = innerWidth, H = innerHeight;
    for (var i = labels.length - 1; i >= 0; i--) {
      var L = labels[i], o = L.o;
      var dead = o.isVector3 ? false : !o.parent;
      if (dead || (L.until && now > L.until)) { L.d.remove(); labels.splice(i, 1); continue; }
      tmpV = o.isVector3 ? tmpV.copy(o) : o.getWorldPosition(tmpV);
      tmpV.project(T.camera);
      if (tmpV.z > 1) { L.d.style.opacity = 0; continue; }
      L.d.style.opacity = 1;
      L.d.style.transform = "translate(" + ((tmpV.x + 1) / 2 * W).toFixed(0) + "px," + ((1 - tmpV.y) / 2 * H - 14).toFixed(0) + "px) translate(-50%,-100%)";
    }
  }
  function sup(n) { return String(n).replace(/\d/g, function (d) { return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]; }); }
  function massNo(el) { var sp = { 92: 235, 94: 239, 90: 232, 88: 226, 84: 210, 86: 222, 85: 211, 89: 227 }; return sp[el.no] || Math.round(parseFloat(String(el.mass).replace(/[\[\]]/g, ""))) || ""; }
  function iso(el) { return sup(massNo(el)) + el.s; }

  /* ------------------------------------------------------------------ 特效模板 */
  // 两颗核螺旋靠近
  function spiral(a, b, P, dur, ca, cb) {
    var ra = a.position.clone().sub(P), rb = b.position.clone().sub(P);
    function setp(o, r0, ang, s) { var c = Math.cos(ang), sn = Math.sin(ang); o.position.set(P.x + (r0.x * c - r0.z * sn) * s, P.y + r0.y * s, P.z + (r0.x * sn + r0.z * c) * s); }
    return new Promise(function (res) {
      fx(function (t) {
        var k = Math.min(1, t / dur), e = k * k, ang = e * 9, s = 1 - e;
        setp(a, ra, ang, s); setp(b, rb, ang, s);
        if (Math.random() < 0.9) { spark(a.position, ca, { size: 0.8, max: 0.5, grow: -1.2 }); spark(b.position, cb, { size: 0.8, max: 0.5, grow: -1.2 }); }
        if (k >= 1) { res(); return false; }
      });
    });
  }
  function fusionBoom(P, prodC, prodL, ejectL, big) {
    var sz = big ? 34 : 26;
    flash(P, "#fff6d8", 2, sz, 1.3); flash(P, prodC, 1, sz * 0.6, 1.8, 0.8);
    ring(P, "#ffd1f4", 46, 13, { size: 1.1, max: 1.2 }); ring(P, "#fff2b0", 30, 8, { size: 0.9, max: 1.4 });
    burst(P, "#ffe9a8", 40, 10, { size: 1, max: 1.1 });
    screenFlash("rgba(255,240,200,.9)", 0.55, 0.9); shake(6, 0.5);
    var sun = glow("#ffcf6e", 7, 0.9, P), prod = ball(prodC, 0.6, P);
    label(prod, prodL, prodC);
    fx(function (t) { if (t > 2.6) { kill(sun); return false; } var s = 7 + Math.sin(t * 9) * 0.8 - t * 2; sun.scale.set(s, s, 1); sun.material.opacity = 0.9 * (1 - t / 2.6); });
    fly(prod, P.clone().add(V(0, 4, 0)), 2.4, { ease: eo }).then(function () { fade(prod, 0.6); });
    if (ejectL) {
      var n = ball(NEU, 0.3, P); label(n, ejectL, NEU);
      fly(n, P.clone().add(hdir(Math.random() * TAU, 16, 2)), 1.2, { trail: "#ffffff", ts: 0.5 }).then(function () { kill(n); });
    }
  }
  async function tFusion(el, mode) {
    var P = P0(), a, b, la = "²H 氘", lb = "³H 氚", ca = "#ff8fc8", cb = "#ff4fd8";
    if (mode === "li") {
      var li = ball("#ff2a5f", 0.95, P); label(li, "⁶Li 锂", "#ff9ab5");
      var n = ball(NEU, 0.28, P.clone().add(V(-12, 3, 5))); label(n, "n 中子", NEU);
      await fly(n, P, 0.7, { trail: NEU, ts: 0.5 }); kill(n); kill(li);
      flash(P, "#ff2a5f", 2, 12, 0.6); burst(P, "#ff6b9a", 22, 7);
      var he = ball(HE, 0.55, P); label(he, "⁴He 氦", HE);
      fly(he, P.clone().add(V(-6, 3, -4)), 1.2, { ease: eo, trail: HE }).then(function () { fade(he, 0.6); });
      b = ball(cb, 0.5, P); label(b, "³H 氚（新造的！）", cb);
      await fly(b, P.clone().add(V(5, 0, 1)), 0.8, { ease: eo });
      a = ball(ca, 0.45, P.clone().add(V(-5, 0, -1))); label(a, la, ca);
      await wait(0.5);
    } else {
      if (mode === "pp") { la = "p 质子"; lb = "p 质子"; ca = cb = PRO; }
      a = ball(ca, 0.45, P.clone().add(V(-5.5, 1, 0))); b = ball(cb, mode === "pp" ? 0.45 : 0.55, P.clone().add(V(5.5, -1, 0)));
      label(a, la, ca); label(b, lb, cb);
      flash(P, "#ff4fd8", 4, 16, 1.6, 0.35); // 等离子体辉光
      await wait(0.35);
    }
    await spiral(a, b, P, 1.2, ca, cb); kill(a); kill(b);
    if (mode === "pp") fusionBoom(P, "#ff8fc8", "²H 氘", "e⁺ 正电子");
    else fusionBoom(P, HE, "⁴He 氦", "n 中子", true);
  }
  async function tTriple() {
    var P = P0(), bs = [];
    for (var i = 0; i < 3; i++) { var b = ball(HE, 0.55, P.clone().add(hdir(i / 3 * TAU, 6, R(-1, 1)))); label(b, "⁴He", HE); bs.push(b); }
    flash(P, "#ffb86c", 4, 18, 2, 0.35);
    await Promise.all(bs.map(function (b, i) {
      var r0 = b.position.clone().sub(P);
      return new Promise(function (res) { fx(function (t) { var k = Math.min(1, t / 1.4), e = k * k, ang = e * 8, s = 1 - e, c = Math.cos(ang), sn = Math.sin(ang); b.position.set(P.x + (r0.x * c - r0.z * sn) * s, P.y + r0.y * s, P.z + (r0.x * sn + r0.z * c) * s); if (Math.random() < 0.7) spark(b.position, HE, { size: 0.8, max: 0.5, grow: -1.2 }); if (k >= 1) { res(); return false; } }); });
    }));
    bs.forEach(kill);
    fusionBoom(P, "#9fe8ff", "¹²C 碳 · 你身体里的碳！", null, true);
  }

  // 裂变链式反应
  async function tFission(el, opt) {
    opt = opt || {};
    var P = P0(), color = el.c, maxGen = opt.controlled ? 4 : (Q < 1 ? 2 : 3);
    var frags = { 92: ["¹⁴¹Ba 钡", "⁹²Kr 氪"], 94: ["¹³⁴Xe 氙", "¹⁰³Zr 锆"], 90: ["¹⁴⁰Xe 氙", "⁹²Sr 锶"] }[el.no] || ["碎片 A", "碎片 B"];
    var nuc = ball(color, 1.5, P); label(nuc, iso(el) + " " + el.n, color);
    if (el.no === 90) { // 钍先吃中子变铀-233
      var n0 = ball(NEU, 0.28, P.clone().add(V(10, 4, -6))); label(n0, "n", NEU);
      await fly(n0, P, 0.7, { trail: NEU, ts: 0.5 }); kill(n0);
      flash(P, "#7df9ff", 2, 8, 0.5); kill(nuc);
      nuc = ball("#00e5ff", 1.5, P); label(nuc, "²³³U 变身铀！", "#7df9ff");
      await wait(0.6);
    }
    var cher = glow("#38e8ff", 4, 0, P);
    fx(function (t) { if (t > 6) { kill(cher); return false; } var k = Math.min(1, t / 2); cher.material.opacity = (t < 3 ? k : 1 - (t - 3) / 3) * 0.6; var s = 6 + k * 14; cher.scale.set(s, s, 1); });
    var n = ball(NEU, 0.28, P.clone().add(V(-13, 4, 7))); label(n, "n 中子", NEU);
    await fly(n, P, 0.75, { trail: NEU, ts: 0.5 }); kill(n);
    // 液滴模型：晃动拉长
    await new Promise(function (res) { fx(function (t) { var k = Math.min(1, t / 0.6); nuc.scale.set(1.5 * (1 + 0.65 * k + Math.sin(t * 45) * 0.06), 1.5 * (1 - 0.22 * k), 1.5 * (1 - 0.22 * k)); if (k >= 1) { res(); return false; } }); });
    var stats = { splits: 0 };
    split(nuc, P, 1.5, 1, maxGen, color, frags, opt.controlled, stats);
    screenFlash("rgba(120,240,255,.9)", 0.55, 0.9); shake(7, 0.55);
  }
  function split(nuc, P, r, gen, maxGen, color, frags, controlled, stats) {
    kill(nuc); stats.splits++;
    flash(P, "#bff8ff", r * 1.5, r * (gen === 1 ? 16 : 9), 0.9); burst(P, "#7df9ff", gen === 1 ? 30 : 10, gen === 1 ? 11 : 7, { size: 0.9, max: 0.8 });
    var dir = rdir(1); dir.y *= 0.4; dir.normalize();
    [1, -1].forEach(function (sg, i) {
      var f = ball(i ? "#9b8cff" : "#ffd166", r * 0.62, P);
      if (gen === 1) label(f, frags[i], i ? "#c4b5fd" : "#ffe08a");
      fly(f, P.clone().addScaledVector(dir, sg * r * 4.5), 1.1, { ease: eo, trail: i ? "#9b8cff" : "#ffd166", ts: 0.6 }).then(function () { fade(f, 0.7); });
    });
    var nN = gen === 1 ? 3 : (Math.random() < 0.5 ? 2 : 3);
    for (var k = 0; k < nN; k++) (function (k) {
      var nb = ball(NEU, 0.24, P);
      if (gen === 1 && k === 0) label(nb, "新中子", NEU);
      var to = P.clone().add(rdir(1).multiply(V(1, 0.45, 1)).normalize().multiplyScalar(r * 2.6 + 3.2));
      var survive = controlled ? k === 0 : true;
      var cont = gen < maxGen && survive && stats.splits < 20;
      fly(nb, to, 0.55, { trail: "#ffffff", ts: 0.45 }).then(function () {
        if (!survive) { kill(nb); burst(to, "#10f59b", 8, 4, { size: 0.7, max: 0.5 }); return; } // 被控制棒吃掉
        if (!cont) { fade(nb, 0.4); return; }
        kill(nb);
        var r2 = r * 0.72, nn = ball(color, r2, to);
        nn.scale.setScalar(0.01);
        fx(function (t) { var q = Math.min(1, t / 0.2); nn.scale.set(r2 * (1 + 0.5 * q), r2 * (1 - 0.15 * q), r2 * (1 - 0.15 * q)); if (q >= 1) { split(nn, to, r2, gen + 1, maxGen, color, frags, controlled, stats); return false; } });
      });
    })(k);
  }
  // 对撞机合成超重元素 → α 衰变链
  async function tSynth(el) {
    var P = P0(), A = ball("#38bdf8", 0.5, P.clone().add(V(-18, 2, 0))), B = ball("#9ca3af", 1.0, P.clone().add(V(18, -2, 0)));
    label(A, "⁴⁸Ca 钙离子 · 光速的 10%", "#7dd3fc"); label(B, "靶原子核", "#d1d5db");
    await Promise.all([fly(A, P, 0.6, { ease: ei, trail: "#7dd3fc", ts: 0.9 }), fly(B, P, 0.6, { ease: ei, trail: "#d1d5db", ts: 0.9 })]);
    kill(A); kill(B); flash(P, "#ffffff", 2, 22, 0.8); burst(P, el.c, 40, 12); shake(6, 0.4); screenFlash("rgba(230,180,255,.9)", 0.5, 0.8);
    var nuc = ball(el.c, 1.3, P); label(nuc, iso(el) + " " + el.n + " 诞生！", el.c);
    fx(function (t) { if (!nuc.parent) return false; nuc.scale.setScalar(nuc.userData.r * (1 + Math.sin(t * 60) * 0.08)); nuc.material.color.copy(col(el.c)).multiplyScalar(1.5 + Math.random() * 2); });
    for (var i = 0; i < 3; i++) {
      await wait(0.55);
      var a = ball(ALPHA, 0.35, P); if (i === 0) label(a, "α 粒子", ALPHA);
      fly(a, P.clone().add(rdir(14)), 0.8, { trail: ALPHA }).then(function (x) { return function () { kill(x); }; }(a));
      flash(P, "#ffe9a8", 1, 7, 0.4); nuc.userData.r *= 0.88;
    }
    await wait(0.5);
    split(nuc, P, nuc.userData.r, 1, 1, el.c, ["碎片", "碎片"], false, { splits: 0 });
  }
  // 放射性衰变 α β γ
  async function tDecay(el) {
    var P = P0(), nuc = ball(el.c, 1.3, P); label(nuc, iso(el) + " " + el.n, el.c);
    var g = glow(el.no === 88 ? "#7dffd0" : el.c, 10, 0.5, P);
    fx(function (t) { if (t > 5.5) { kill(g); return false; } g.material.opacity = 0.35 + Math.sin(t * 5) * 0.15; });
    var kinds = [["α 氦核", ALPHA, 0.38, 0.9], ["β 电子", "#60a5fa", 0.16, 0.45], ["γ 射线", "#e0f2ff", 0.12, 0.25]];
    for (var i = 0; i < 6; i++) {
      await wait(0.45);
      var kd = kinds[i % 3], p = ball(kd[1], kd[2], P); if (i < 3) label(p, kd[0], kd[1]);
      flash(P, kd[1], 1, 5, 0.3);
      fly(p, P.clone().add(rdir(15)), kd[3], { trail: kd[1], ts: i % 3 === 2 ? 0.9 : 0.5 }).then(function (x) { return function () { kill(x); }; }(p));
    }
    await wait(0.6); fade(nuc, 0.8);
  }
  // 控制棒吞中子
  async function tControl(el) {
    var P = P0(), ns = [], rods = [];
    for (var i = 0; i < Math.round(12 * Q + 2); i++) {
      var n = ball(NEU, 0.24, P.clone().add(rdir(R(2, 5))));
      n.userData.ph = R(0, TAU); n.userData.rr = R(2.5, 5.5); n.userData.sp = R(2, 4) * (Math.random() < 0.5 ? -1 : 1); n.userData.yy = R(-1.5, 1.5);
      ns.push(n);
    }
    label(ns[0], "乱跑的中子", NEU);
    var buzz = true;
    fx(function (t) { if (!buzz) return false; ns.forEach(function (n) { if (n.userData.eaten) return; var u = n.userData, a = u.ph + t * u.sp; n.position.set(P.x + Math.cos(a) * u.rr, P.y + u.yy + Math.sin(t * 3 + u.ph) * 0.8, P.z + Math.sin(a) * u.rr); }); });
    await wait(0.5);
    for (var j = 0; j < 3; j++) {
      var rod = new T.Mesh(CYL, new T.Basic({ color: col(el.c).multiplyScalar(1.8), toneMapped: false }));
      rod.scale.set(0.35, 7, 0.35); rod.add(T.glow(col(el.c), 2.5, 0.5));
      var off = hdir(j / 3 * TAU + 0.5, 2.2); add(rod, P.clone().add(off).add(V(0, 14, 0)));
      rods.push(rod); if (j === 0) label(rod, el.n + " 控制棒", el.c);
      fly(rod, P.clone().add(off).add(V(0, 0.5, 0)), 0.9, { ease: eo });
    }
    await wait(0.9); shake(3, 0.25); burst(P, el.c, 20, 5);
    ns.forEach(function (n, i) {
      setTimeout(function () {
        if (!n.parent) return; n.userData.eaten = true;
        var rod = rods.reduce(function (b, r) { return r.position.distanceTo(n.position) < b.position.distanceTo(n.position) ? r : b; }, rods[0]);
        var to = V(rod.position.x, n.position.y, rod.position.z);
        fly(n, to, 0.35, { ease: ei, trail: NEU, ts: 0.4 }).then(function () { kill(n); burst(to, el.c, 8, 3, { size: 0.7, max: 0.5 }); flash(to, el.c, 0.5, 3, 0.3); });
      }, i * 110 + R(0, 120));
    });
    label(P.clone().add(V(0, 5, 0)), "🌡️ " + (el.rHeat || -40) + "℃", "#7dd3fc", 3);
    await wait(2.6); buzz = false;
    rods.forEach(function (r) { fly(r, r.position.clone().add(V(0, 10, 0)), 1.2, { ease: ei }).then(function () { kill(r); }); });
  }
  // 冷却：雾、液氮、超流氦
  async function tCoolant(el, variant) {
    var P = P0(); frost(variant === "nitrogen" ? 3.2 : 2.4);
    label(P.clone().add(V(0, 5, 0)), "🌡️ " + (el.rHeat || -30) + "℃ 降温！", "#a5f3fc", 3);
    if (variant === "superfluid") {
      var N = Math.round(40 * Q);
      for (var i = 0; i < N; i++) (function (i) {
        var s = glow(el.c, 0.7, 1, P), a0 = i / N * TAU, d = R(0, 0.6);
        fx(function (t) { var k = (t - d) / 2.6; if (k < 0) return; if (k >= 1) { kill(s); return false; } var y = k < 0.7 ? k / 0.7 * 7 - 3 : 4 + (k - 0.7) * 2; var rr = k < 0.7 ? 4 : 4 + (k - 0.7) / 0.3 * 4; s.position.set(P.x + Math.cos(a0 + k * 4) * rr, P.y + y - (k > 0.7 ? Math.pow((k - 0.7) / 0.3, 2) * 8 : 0), P.z + Math.sin(a0 + k * 4) * rr); s.material.opacity = 1 - k * k; });
      })(i);
      flash(P, el.c, 3, 14, 2, 0.4);
    }
    var heavy = variant === "nitrogen";
    emit(heavy ? 2.4 : 1.8, heavy ? 34 : 24, function () {
      var a = Math.random() * TAU;
      spark(P.clone().add(V(0, heavy ? 1 : 0, 0)), heavy ? "#eef6ff" : "#cfe9ff", { puff: true, size: R(2, 3.5), max: R(2, 3), grow: 2.2, op: heavy ? 0.6 : 0.45, vel: hdir(a, R(3, 6), heavy ? R(-2.5, -0.5) : R(-0.5, 1)) });
    });
    drops(P.clone().add(V(0, 9, 0)), "#e0f7ff", 30, { speed: 4, up: 0, g: 3, life: 2.6, size: 0.55, spawn: function () { return V(R(-7, 7), R(-1, 2), R(-7, 7)); } }); // 冰晶
    flash(P, "#a5f3fc", 2, 10, 1, 0.5);
  }
  // 铅屏蔽罩
  async function tShield(el) {
    var P = P0(), N = Math.round(70 * Q + 20), dome = [];
    for (var i = 0; i < N; i++) {
      var y = R(0, 1), a = R(0, TAU), rr = Math.sqrt(1 - y * y), pos = P.clone().add(V(Math.cos(a) * rr * 7, y * 7 - 1, Math.sin(a) * rr * 7));
      (function (pos, d) { setTimeout(function () { var s = glow("#a5b4fc", 1.2, 0.85, pos); dome.push(s); }, d); })(pos, i * 14);
    }
    label(P.clone().add(V(0, 7.5, 0)), "铅盾牌 🛡️", "#c7d2fe", 3.5);
    await wait(1.1);
    var core = ball("#fde047", 0.5, P); label(core, "辐射", "#fde047");
    for (var k = 0; k < 10; k++) {
      await wait(0.16);
      var r = ball("#fde047", 0.2, P), to = P.clone().add(rdir(1).multiply(V(1, 0.6, 1)).normalize().multiplyScalar(6.6)); to.y = Math.max(to.y, P.y - 0.5);
      fly(r, to, 0.35, { trail: "#fde047", ts: 0.4 }).then(function (r, to) { return function () { kill(r); flash(to, "#e0e7ff", 0.5, 4, 0.35); }; }(r, to));
    }
    await wait(1.4); kill(core);
    dome.forEach(function (s) { fade(s, 0.8); });
  }
  // 碱金属遇水
  async function tAlkali(el) {
    var P = P0(), FL = { 11: "#ffc629", 19: "#c084fc", 37: "#ff4f9a", 55: "#8b9cff", 87: "#ff7a3d" }[el.no] || el.c;
    var power = { 11: 1, 19: 1.3, 37: 1.6, 55: 2, 87: 2.2 }[el.no] || 1;
    var W = P.clone().add(V(0, -1.5, 0));
    var pool = glow("#3b82f6", 16, 0.5, W); pool.scale.set(16, 6, 1); label(W.clone().add(V(0, -1, 0)), "💧 水", "#93c5fd", 3.5);
    var b = ball(el.c, 0.5, W.clone().add(V(0, 9, 0))); label(b, el.n, el.c);
    await fly(b, W, 0.5, { ease: ei }); drops(W, "#93c5fd", 26, { speed: 3, up: 7, life: 1.1, size: 0.6 });
    // 水面乱窜
    await new Promise(function (res) {
      var dir = R(0, TAU);
      fx(function (t, dt) {
        if (t > 1.3 / power + 0.5) { res(); return false; }
        if (Math.random() < 0.1) dir += R(-2, 2);
        b.position.x += Math.cos(dir) * dt * 7 * power; b.position.z += Math.sin(dir) * dt * 7 * power;
        if (b.position.distanceTo(W) > 4) dir += Math.PI;
        spark(b.position, "#ffffff", { size: 0.5, max: 0.7, grow: 0, vel: V(R(-1, 1), R(2, 4), R(-1, 1)) });
        if (Math.random() < 0.5) spark(b.position, FL, { size: 1.2, max: 0.4, grow: -1, vel: V(0, 3, 0) });
      });
    });
    var at = b.position.clone(); kill(b);
    flash(at, FL, 2, 14 + power * 6, 0.9); flash(at, "#ffffff", 1, 8, 0.4);
    burst(at, FL, 40 * power, 9 + power * 2, { size: 1.1, max: 1 });
    drops(at, "#93c5fd", 30, { speed: 4 * power, up: 10, life: 1.4, size: 0.6 });
    screenFlash(FL, 0.4 + power * 0.1, 0.7); shake(4 + power * 3, 0.5);
    label(at.clone().add(V(0, 3, 0)), "💥 砰！H₂ 着火啦", FL, 2.5);
    await wait(1.5); fade(pool, 1);
  }
  // 中子反弹：慢化剂 / 反射层
  async function tBounce(el, variant) {
    var P = P0(), Rr = 5.5, nodes = [];
    if (variant === "moderator") {
      for (var i = 0; i < 12; i++) nodes.push(glow(el.c, 1.4, 0.8, P.clone().add(hdir(i / 12 * TAU, Rr, (i % 2 ? 1 : -1) * 0.8))));
      label(P.clone().add(V(0, -2.2, 0)), "石墨减速带", el.c, 3.5);
    } else {
      var sh = glow(el.c, 13, 0.25, P); nodes.push(sh); label(P.clone().add(V(0, 6.5, 0)), "铍反射镜", el.c, 3.5);
    }
    var ns = [], N = Math.round(6 * Q + 1);
    for (var j = 0; j < N; j++) {
      var n = ball(NEU, 0.26, P.clone()); var v = rdir(1); v.y *= 0.35; v.normalize().multiplyScalar(variant === "moderator" ? 22 : 16);
      n.userData.v = v; ns.push(n);
    }
    label(ns[0], variant === "moderator" ? "快中子 💨" : "想逃跑的中子", NEU);
    var slow = col("#4ade80");
    fx(function (t, dt) {
      if (t > 3.2) { ns.forEach(function (n) { fade(n, 0.5); }); nodes.forEach(function (s) { fade(s, 0.8); }); return false; }
      ns.forEach(function (n, idx) {
        var u = n.userData; n.position.addScaledVector(u.v, dt);
        var d = n.position.clone().sub(P); var hd = Math.hypot(d.x, d.z);
        if (hd > Rr) {
          var nn = V(d.x / hd, 0, d.z / hd), dot = u.v.dot(nn);
          if (dot > 0) { u.v.addScaledVector(nn, -2 * dot); u.v.multiplyScalar(variant === "moderator" ? 0.62 : 0.95); u.v.x += R(-2, 2); u.v.z += R(-2, 2); spark(n.position, el.c, { size: 1.4, max: 0.4, grow: 1 }); }
        }
        if (Math.abs(d.y) > 2.5) u.v.y *= -1;
        var sp = u.v.length();
        if (variant === "moderator") { n.material.color.copy(col(NEU)).lerp(slow, Math.max(0, 1 - sp / 22) * 1.2).multiplyScalar(2.2); if (sp < 6 && idx === 0 && !u.tag) { u.tag = 1; label(n, "慢中子 🐢", "#86efac", 1.6); } }
        if (Math.random() < 0.6) spark(n.position, variant === "moderator" && sp < 8 ? "#4ade80" : "#ffffff", { size: 0.35 + sp * 0.02, max: 0.15 + sp * 0.012, grow: -1 });
      });
    });
    await wait(3.4);
  }
  // 导电闪电
  async function tElectric(el) {
    var P = P0(), core = glow(el.c, 6, 0.8, P);
    label(P.clone().add(V(0, 3, 0)), el.n + " 电线", el.c, 3);
    var arcs = [];
    function bolt(to) {
      var n = 12, pts = [];
      for (var i = 0; i <= n; i++) { var p = P.clone().lerp(to, i / n); if (i && i < n) p.add(rdir(0.9)); pts.push(glow(i % 3 ? "#bfe9ff" : el.c, i % 3 ? 0.7 : 1.1, 1, p)); }
      fx(function (t) { if (t > 0.14) { pts.forEach(kill); return false; } });
    }
    var targets = []; for (var k = 0; k < 6; k++) targets.push(P.clone().add(hdir(k / 6 * TAU + R(-0.3, 0.3), R(7, 11), R(-2, 3))));
    emit(2.4, 22, function () { bolt(targets[(Math.random() * targets.length) | 0]); });
    // 排队的电子
    emit(2.4, 30, function () { var to = targets[(Math.random() * targets.length) | 0], e = glow("#60a5fa", 0.5, 1, P); fly(e, to, 0.5).then(function () { kill(e); spark(to, "#fde68a", { size: 1.5, max: 0.3, grow: 2 }); }); });
    fx(function (t) { if (t > 2.6) { kill(core); return false; } core.material.opacity = 0.5 + Math.random() * 0.5; });
    await wait(2.6);
  }
  // 锻造：金属环 + 焊花
  async function tForge(el) {
    var P = P0(), ringPts = [], N = Math.round(26 * Q + 8);
    for (var i = 0; i < N; i++) ringPts.push(glow(el.c, 1.1, 0.9, P));
    fx(function (t) { if (t > 3) { ringPts.forEach(function (s) { fade(s, 0.6); }); return false; } var k = Math.min(1, t / 0.8); ringPts.forEach(function (s, i) { var a = i / N * TAU + t * 1.6; s.position.set(P.x + Math.cos(a) * 4 * eo(k), P.y + Math.sin(a * 3 + t * 4) * 0.25, P.z + Math.sin(a) * 4 * eo(k)); }); });
    var hot = glow("#ff8a3d", 5, 0.8, P); label(P.clone().add(V(0, 3, 0)), "🔨 锻造 " + el.n, el.c, 3);
    for (var h = 0; h < 4; h++) {
      await wait(0.55);
      flash(P, "#fff1c1", 1, 7, 0.3); shake(2, 0.15);
      drops(P, function () { return Math.random() < 0.5 ? "#ffb347" : "#fff1a8"; }, 22, { speed: 6, up: 7, life: 1, size: 0.45, floor: T.core.y - 2 });
    }
    fade(hot, 0.8); await wait(0.6);
  }
  // 催化剂
  async function tCatalyst(el) {
    var P = P0(), plate = glow(el.c, 7, 0.7, P); plate.scale.set(9, 3, 1); label(P.clone().add(V(0, -1.5, 0)), el.n + " 催化剂表面", el.c, 3.5);
    for (var i = 0; i < Math.round(5 * Q + 1); i++) {
      (function (i) {
        setTimeout(async function () {
          var a = hdir(R(0, TAU), 9, R(2, 4)), from = P.clone().add(a);
          var m1 = ball("#9ca3af", 0.4, from), m2 = ball("#f87171", 0.32, from.clone().add(V(0.7, 0, 0)));
          if (i === 0) { label(m1, "有毒尾气 CO", "#f87171"); }
          var at = P.clone().add(V(R(-2, 2), 0.4, R(-2, 2)));
          await Promise.all([fly(m1, at, 0.7, { ease: eo }), fly(m2, at.clone().add(V(0.7, 0, 0)), 0.7, { ease: eo })]);
          flash(at, el.c, 0.5, 4, 0.35); burst(at, "#fef3c7", 8, 4, { size: 0.6, max: 0.5 });
          kill(m2); m1.material.color.copy(col("#7dd3fc")).multiplyScalar(2.2);
          var o2 = ball("#7dd3fc", 0.3, at.clone().add(V(0.6, 0, 0)));
          if (i === 0) label(m1, "无害 CO₂", "#7dd3fc");
          var up = P.clone().add(hdir(R(0, TAU), 7, 7));
          fly(m1, up, 1.1, { ease: eo }).then(function () { fade(m1, 0.4); });
          fly(o2, up.clone().add(V(0.8, 0, 0)), 1.1, { ease: eo }).then(function () { fade(o2, 0.4); });
        }, i * 420);
      })(i);
    }
    await wait(3.4); fade(plate, 0.6);
  }
  // 稀土磁场线
  async function tMagnet(el) {
    var P = P0(), mag = ball(el.c, 0.8, P);
    label(P.clone().add(V(0, 1.4, 0)), "N", "#f87171", 3.6); label(P.clone().add(V(0, -1.2, 0)), "S", "#60a5fa", 3.6);
    var lines = 8, per = Math.round(6 * Q + 2), ps = [];
    for (var l = 0; l < lines; l++) for (var p = 0; p < per; p++) ps.push({ s: glow(l % 2 ? el.c : "#e9d5ff", 0.8, 1, P), phi: l / lines * TAU, L: l % 2 ? 6.5 : 4.5, th: p / per });
    fx(function (t) {
      if (t > 3.6) { ps.forEach(function (q) { fade(q.s, 0.5); }); fade(mag, 0.6); return false; }
      ps.forEach(function (q) { var th = 0.25 + ((q.th + t * 0.35) % 1) * (Math.PI - 0.5), r = q.L * Math.pow(Math.sin(th), 2), ph = q.phi + t * 0.3; q.s.position.set(P.x + r * Math.sin(th) * Math.cos(ph), P.y + r * Math.cos(th), P.z + r * Math.sin(th) * Math.sin(ph)); });
    });
    // 一些"铁屑"被吸过来
    drops(P, "#cbd5e1", 18, { g: 0, life: 1.4, size: 0.4, spawn: function () { return hdir(R(0, TAU), 10, R(-2, 2)); }, vel: function (i, off) { return off.clone().multiplyScalar(-0.62); } });
    await wait(3.6);
  }
  // 镁燃烧白光
  async function tMgFlash(el) {
    var P = P0(), s = ball("#ffffff", 0.5, P);
    await wait(0.3);
    flash(P, "#ffffff", 2, 30, 1.6); screenFlash("rgba(255,255,255,.95)", 0.75, 1.2); shake(3, 0.3);
    emit(2.2, 40, function () { spark(P, "#ffffff", { size: R(1, 2), max: 0.5, grow: -1, vel: rdir(R(2, 6)) }); });
    emit(2.6, 16, function () { spark(P, "#e5e7eb", { puff: true, size: 2, max: 2.6, grow: 2, op: 0.5, vel: V(R(-1, 1), R(2, 4), R(-1, 1)) }); });
    label(P.clone().add(V(0, 3, 0)), "✨ 好刺眼！", "#fff", 2.5);
    await wait(2.4); fade(s, 0.5);
  }
  // 芯片
  async function tChip(el) {
    var P = P0().add(V(0, 0.5, 0)), G = 6, cells = [];
    for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) cells.push(glow(el.c, 0.9, 0.25, P.clone().add(V((i - (G - 1) / 2) * 1.3, 0, (j - (G - 1) / 2) * 1.3))));
    label(P.clone().add(V(0, 2, 0)), "🖥️ " + el.n + " 芯片", el.c, 3.5);
    fx(function (t) {
      if (t > 3.4) { cells.forEach(function (c) { fade(c, 0.5); }); return false; }
      cells.forEach(function (c, k) { var i = (k / G) | 0, j = k % G; var on = Math.sin(t * 7 - i * 1.1 + Math.sin(j * 2.3 + t)) > 0.55 || Math.random() < 0.02; c.material.opacity = on ? 1 : 0.18; c.scale.setScalar(on ? 1.4 : 0.9); });
    });
    emit(3, 12, function () { var a = cells[(Math.random() * cells.length) | 0], b = cells[(Math.random() * cells.length) | 0], e = glow("#ffffff", 0.45, 1, a.position); fly(e, b.position.clone(), 0.4).then(function () { kill(e); }); });
    await wait(3.4);
  }
  // 液态金属珠（汞 / 镓）
  async function tLiquid(el) {
    var P = P0(), beads = [], N = Math.round(10 * Q + 3);
    if (el.no === 31) { var cube = ball("#cbd5e1", 1.4, P.clone().add(V(0, 1, 0))); label(cube, "镓块 → 🖐️ 29.8℃", "#e2e8f0"); await wait(0.6); await fade(cube, 0.9, 0.3); }
    for (var i = 0; i < N; i++) beads.push(ball("#e2e8f0", R(0.25, 0.5), P.clone().add(V(R(-1, 1), R(0, 2), R(-1, 1))), 1.6));
    label(beads[0], "滚来滚去的" + el.n + "珠", "#e2e8f0");
    var tgt = beads.map(function () { return P.clone().add(V(R(-5, 5), -1.5, R(-5, 5))); });
    await Promise.all(beads.map(function (b, i) { return fly(b, tgt[i], 0.7, { ease: eo, arc: 2 }); }));
    await wait(0.4);
    await Promise.all(beads.map(function (b) { return fly(b, P.clone().add(V(0, -1.2, 0)), 0.9, { ease: ei }); }));
    beads.slice(1).forEach(kill);
    var big = beads[0]; flash(big.position, "#ffffff", 1, 6, 0.4);
    fx(function (t) { if (!big.parent) return false; var k = Math.min(1, t / 0.4); big.scale.set(1.3 + k * 0.3 + Math.sin(t * 20) * 0.06 * (1 - k), 1.0 + k * 0.2, 1.3 + k * 0.3); if (k >= 1 && t > 1.6) { fade(big, 0.5); return false; } });
    label(big.position.clone().add(V(0, 1.5, 0)), "合成一颗大珠子！", "#e2e8f0", 2);
    await wait(1.6);
  }
  // 焰色反应烟花
  async function tFireworks(el, c) {
    var P = P0();
    var b = ball(c, 0.4, P); label(b, el.n + " 进火焰", c);
    flash(P, c, 2, 9, 1.2, 0.7);
    emit(1.2, 20, function () { spark(P, c, { size: R(1, 1.8), max: 0.6, grow: -1, vel: V(R(-1, 1), R(4, 7), R(-1, 1)) }); });
    await wait(0.6); kill(b);
    for (var i = 0; i < 3; i++) {
      var at = P.clone().add(V(R(-6, 6), R(9, 14), R(-6, 6))), rk = glow(c, 1.2, 1, P.clone());
      await fly(rk, at, 0.55, { ease: eo, trail: "#fff1c1", ts: 0.5 }); kill(rk);
      flash(at, c, 2, 16, 0.9); burst(at, c, 50, 10, { size: 1.1, max: 1.5, grow: -0.5 }); burst(at, "#ffffff", 14, 6, { size: 0.7, max: 0.6 });
      if (i === 0) label(at.clone(), (el.rColorName || el.n) + "", c, 2);
    }
    await wait(1);
  }
  // 霓虹灯管
  async function tNeon(el, c) {
    var P = P0(), N = Math.round(36 * Q + 10), tubes = [];
    for (var i = 0; i < N; i++) { var u = i / N; tubes.push(glow(c, 1.3, 0, P.clone().add(V(Math.cos(u * TAU) * 5, Math.sin(u * TAU * 2) * 1.2 + 1, Math.sin(u * TAU) * 5)))); }
    label(P.clone().add(V(0, 4, 0)), "💡 " + el.n + " 霓虹灯 · 通电！", c, 3.2);
    fx(function (t) { if (t > 3.4) { tubes.forEach(function (s) { fade(s, 0.5); }); return false; } tubes.forEach(function (s, i) { var on = t * 1.8 > i / N; s.material.opacity = on ? 0.75 + Math.sin(t * 30 + i) * 0.15 * (Math.random() < 0.05 ? 3 : 1) : 0; }); });
    emit(3, 10, function () { var s = tubes[(Math.random() * N) | 0]; flash(s.position, "#ffffff", 0.3, 2.5, 0.3, 0.8); }); // 电子跳回发光
    await wait(3.4);
  }
  // 冒泡/上升（氧气、CO2）
  function bubbles(P, c, dur, rate, spread) {
    emit(dur, rate, function () { var s = glow(c, R(0.4, 0.9), 0.9, P.clone().add(V(R(-spread, spread), R(-1, 0), R(-spread, spread)))), ph = R(0, TAU), v = R(2.5, 4.5); fx(function (t, dt) { if (t > 1.8) { kill(s); return false; } s.position.y += v * dt; s.position.x += Math.sin(t * 6 + ph) * dt * 1.2; s.material.opacity = 0.9 * (1 - t / 1.8); }); });
  }
  async function tOxygen(el) {
    var P = P0(); bubbles(P, "#93c5fd", 2.6, 26, 3);
    var fire = glow("#ff8a3d", 4, 0.8, P);
    fx(function (t) { if (t > 3) { fade(fire, 0.6); return false; } var s = 4 + t * 3 + Math.sin(t * 20) * 0.6; fire.scale.set(s, s * 1.3, 1); });
    emit(2.6, 26, function () { spark(P, Math.random() < 0.5 ? "#ffb347" : "#ff6b3d", { size: R(1, 2), max: 0.7, grow: -1, vel: V(R(-1, 1), R(4, 8), R(-1, 1)) }); });
    label(P.clone().add(V(0, 5, 0)), "🔥 有氧气，火烧得更旺！", "#fdba74", 3);
    await wait(3);
  }
  // 卤素气体云
  async function tGas(el, c, text) {
    var P = P0(); var cr = ball(el.no === 53 ? "#4c1d95" : c, 0.6, P); label(cr, text, c);
    emit(2.8, 26, function () { spark(P, c, { puff: true, size: R(2, 3.5), max: R(2.2, 3), grow: 2.2, op: 0.55, vel: V(R(-3, 3), R(0.5, 3), R(-3, 3)) }); });
    flash(P, c, 2, 12, 2, 0.5);
    await wait(2.8); fade(cr, 0.5);
  }
  // 火焰（磷鬼火 / 硫蓝焰）
  async function tFlame(el, c, text, wisp) {
    var P = P0(); label(P.clone().add(V(0, 4, 0)), text, c, 3.2);
    var base = glow(c, 5, 0.6, P);
    emit(3, wisp ? 14 : 34, function () {
      if (wisp) { var s = glow(c, R(1, 2), 0.9, P.clone().add(V(R(-4, 4), R(-1, 1), R(-4, 4)))), ph = R(0, TAU); fx(function (t, dt) { if (t > 1.8) { kill(s); return false; } s.position.y += dt * 1.8; s.position.x += Math.sin(t * 4 + ph) * dt * 2; s.material.opacity = Math.sin(t / 1.8 * Math.PI) * 0.9; }); }
      else spark(P.clone().add(hdir(R(0, TAU), R(0, 2.5))), Math.random() < 0.7 ? c : "#e0e7ff", { size: R(1.2, 2), max: 0.7, grow: -1.6, vel: V(R(-0.5, 0.5), R(4, 7), R(-0.5, 0.5)) });
    });
    await wait(3); fade(base, 0.6);
  }
  // 铝：仙女棒
  async function tSparkler(el) {
    var P = P0(), core = ball("#ffffff", 0.35, P); label(core, "✨ 铝粉仙女棒", "#f1f5f9");
    emit(2.6, 50, function () { var d = rdir(R(5, 10)); spark(P, Math.random() < 0.8 ? "#fffbe8" : "#fde68a", { size: R(0.4, 0.8), max: R(0.25, 0.45), grow: -0.8, vel: d }); });
    emit(2.6, 6, function () { drops(P, "#fffbe8", 4, { speed: 5, up: 5, life: 0.6, size: 0.4 }); });
    await wait(2.7); fade(core, 0.4);
  }
  // 铋彩虹晶体
  async function tRainbow(el) {
    var P = P0().add(V(0, -1, 0)), cubes = [], N = Math.round(26 * Q + 8);
    for (var i = 0; i < N; i++) {
      (function (i) { setTimeout(function () { var hue = (i / N) * 0.85; var c = new T.Color().setHSL(hue, 0.95, 0.6); var s = add(T.glow(c, 1.6, 0.95), P.clone().add(V(Math.cos(i * 0.55) * (1 + i * 0.12), i * 0.22, Math.sin(i * 0.55) * (1 + i * 0.12)))); cubes.push(s); }, i * 60); })(i);
    }
    label(P.clone().add(V(0, 6, 0)), "🌈 铋晶体彩虹楼梯", "#f0abfc", 3.5);
    await wait(N * 0.06 + 2); cubes.forEach(function (s) { fade(s, 0.6); });
  }
  // 铁：超新星
  async function tSupernova(el) {
    var P = P0().add(V(0, 2, 0));
    var layers = [["#ff5a7a", 15, "H"], ["#ffb86c", 12, "He"], ["#38bdf8", 9.5, "C"], ["#60a5fa", 7.5, "O"], ["#c4b5fd", 5.5, "Si"], ["#9ca3af", 3.5, "Fe"]];
    var shells = layers.map(function (L, i) { var s = glow(L[0], 0.1, 0.55, P); s.userData.to = L[1]; return s; });
    var fe = ball("#9ca3af", 0.9, P); label(fe, "铁核 Fe", "#e5e7eb");
    var lbl = ["氢", "氦", "碳", "氧", "硅"]; for (var i = 0; i < 5; i++) label(P.clone().add(V(layers[i][1] / 2 - 0.8, 0.3, 0)), lbl[i], layers[i][0], 2.2);
    await new Promise(function (res) { fx(function (t) { var k = Math.min(1, t / 0.9); shells.forEach(function (s) { var sc = s.userData.to * eo(k) * (1 + Math.sin(t * 6) * 0.03); s.scale.set(sc, sc, 1); }); if (t > 2.2) { res(); return false; } }); });
    // 铁核越来越重 → 坍缩
    await new Promise(function (res) { fx(function (t) { var k = Math.min(1, t / 0.55), e = ei(k); shells.forEach(function (s) { var sc = s.userData.to * (1 - e * 0.92); s.scale.set(sc, sc, 1); }); fe.scale.setScalar(0.9 * (1 - e * 0.6)); if (k >= 1) { res(); return false; } }); });
    shells.forEach(kill); kill(fe);
    await wait(0.12);
    flash(P, "#ffffff", 2, 70, 2.2); flash(P, "#ffb3e0", 2, 45, 2.6, 0.8);
    ring(P, "#ff5a7a", 60, 18, { size: 1.4, max: 2 }); ring(P, "#60a5fa", 48, 13, { size: 1.2, max: 2 });
    burst(P, "#ffd166", 90, 16, { size: 1.2, max: 2 }); burst(P, "#c4b5fd", 50, 10, { size: 1, max: 2.2 });
    screenFlash("rgba(255,255,255,1)", 0.9, 1.6); shake(14, 1.1);
    label(P.clone().add(V(0, 6, 0)), "💥 超新星爆发！", "#fde68a", 2.6);
    await wait(0.8);
    // 中子星 + 脉冲星光束
    var ns = ball("#bae6fd", 0.6, P); label(ns, "中子星（一勺子 = 10 亿吨）", "#bae6fd");
    var beams = []; for (var b = 0; b < 2 * 7; b++) beams.push(glow("#7dd3fc", 0.9, 0.8, P));
    fx(function (t) { if (t > 3) { beams.forEach(kill); fade(ns, 0.6); return false; } var a = t * 7; beams.forEach(function (s, i) { var sg = i < 7 ? 1 : -1, d = (i % 7 + 1) * 1.6 * sg; s.position.set(P.x + Math.cos(a) * d * 0.5, P.y + d, P.z + Math.sin(a) * d * 0.5); s.material.opacity = 0.8 * (1 - (i % 7) / 8); }); });
    await wait(3);
  }
  /* ---- 组合反应 ---- */
  async function combine(a, b, P) {
    var A = ball(a.c, 0.6, P.clone().add(V(-6, 0, 0))), B = ball(b.c, 0.6, P.clone().add(V(6, 0, 0)));
    label(A, a.n, a.c); label(B, b.n, b.c);
    await spiral(A, B, P, 1.1, a.c, b.c); kill(A); kill(B);
  }
  async function tWater(a, b) {
    var P = P0(); await combine(a, b, P);
    flash(P, "#ffd6a8", 2, 22, 0.9); burst(P, "#ffb347", 50, 12); screenFlash("rgba(255,220,180,.9)", 0.5, 0.8); shake(6, 0.4);
    emit(1.5, 40, function () { spark(P, Math.random() < 0.5 ? "#ff8a3d" : "#ffd166", { size: R(1.4, 2.2), max: 0.5, grow: -1.5, vel: V(R(-1, 1), R(-12, -8), R(-1, 1)) }); }); // 火箭尾焰
    label(P.clone().add(V(0, 4, 0)), "💧 H₂O 水！", "#7dd3fc", 3);
    drops(P, "#60a5fa", 40, { speed: 5, up: 8, life: 2, size: 0.75, floor: T.core.y - 2 });
    await wait(2);
  }
  async function tSalt(a, b) {
    var P = P0(); await combine(a, b, P);
    flash(P, "#ffe066", 2, 18, 1); screenFlash("rgba(255,230,120,.9)", 0.45, 0.8);
    var G = new T.Group(); add(G, P);
    var n = 3, pieces = [];
    for (var x = 0; x < n; x++) for (var y = 0; y < n; y++) for (var z = 0; z < n; z++) {
      var na = (x + y + z) % 2 === 0, m = new T.Mesh(SPH, new T.Basic({ color: col(na ? "#c084fc" : "#86efac").multiplyScalar(1.8), toneMapped: false }));
      m.scale.setScalar(na ? 0.32 : 0.45); var to = V((x - 1) * 1.1, (y - 1) * 1.1, (z - 1) * 1.1); m.position.copy(rdir(R(5, 9))); G.add(m); pieces.push({ m: m, to: to, from: m.position.clone() });
    }
    label(G, "🧂 NaCl 食盐晶体", "#f5f5f5");
    fx(function (t) { var k = Math.min(1, t / 1.1); pieces.forEach(function (p) { p.m.position.lerpVectors(p.from, p.to, eo(k)); }); G.rotation.y = t * 0.9; G.rotation.x = Math.sin(t) * 0.3; if (t > 4) { fade(G, 0.6); return false; } });
    await wait(4);
  }
  async function tRust(a, b) {
    var P = P0(), fe = ball("#9ca3af", 1.3, P); label(fe, "铁 + 氧 + 水", "#e5e7eb");
    bubbles(P.clone().add(V(0, -1, 0)), "#93c5fd", 1.5, 14, 2);
    var c0 = col("#9ca3af"), c1 = col("#b45309");
    fx(function (t) { if (!fe.parent) return false; var k = Math.min(1, t / 2.2); fe.material.color.copy(c0).lerp(c1, k).multiplyScalar(1.8); });
    emit(2.6, 14, function () { var d = rdir(1.3); spark(P.clone().add(d), Math.random() < 0.5 ? "#b45309" : "#c2410c", { size: 0.6, max: 1.2, grow: 0, vel: V(d.x, -2, d.z) }); });
    await wait(1.2); label(fe, "Fe₂O₃ 铁锈", "#fb923c"); await wait(2); fade(fe, 0.6);
  }
  async function tCO2(a, b) { var P = P0(); await combine(a, b, P); flash(P, "#ffb347", 2, 14, 0.8); label(P.clone().add(V(0, 4, 0)), "🫧 CO₂", "#e0f2fe", 3); bubbles(P, "#e0f2fe", 2.6, 30, 3); await wait(2.6); }
  async function tThermite(a, b) {
    var P = P0(); await combine(a, b, P);
    flash(P, "#ffffff", 2, 28, 1.6); screenFlash("rgba(255,250,230,1)", 0.7, 1.2); shake(8, 0.7);
    emit(2.4, 40, function () { spark(P, Math.random() < 0.6 ? "#fffbe8" : "#ffd166", { size: R(0.5, 1), max: 0.4, grow: -1, vel: rdir(R(6, 12)) }); });
    emit(2.4, 20, function () { drops(P, function () { return Math.random() < 0.5 ? "#ffedd5" : "#fb923c"; }, 1, { speed: 1, up: 0, g: 16, life: 1.4, size: 1, floor: T.core.y - 3 }); });
    label(P.clone().add(V(0, 4, 0)), "🔥 2500℃ 铁水！", "#fdba74", 3);
    await wait(2.6);
  }
  async function tAlloy(a, b, c, text) {
    var P = P0(); await combine(a, b, P);
    var m = ball(c, 1.2, P, 1.9); label(m, text, c);
    for (var h = 0; h < 3; h++) { await wait(0.45); flash(P, "#fff1c1", 1, 8, 0.3); shake(2, 0.15); drops(P, "#ffb347", 16, { speed: 6, up: 6, life: 0.9, size: 0.45 }); }
    fx(function (t) { if (!m.parent) return false; m.rotation.y = t * 2; if (t > 1.5) { fade(m, 0.6); return false; } });
    await wait(1.6);
  }

  /* ------------------------------------------------------------------ 字幕文案 */
  var FLAME = { 20: ["#ff6a2b", "砖红色"], 38: ["#ff1f3d", "洋红色"], 56: ["#9dff4f", "黄绿色"], 81: ["#4cff6a", "翠绿色"], 49: ["#6a6cff", "蓝紫色"] };
  var NEON = { 10: ["#ff5a1f", "橙红色"], 18: ["#b06bff", "紫色"], 36: ["#efe7ff", "白里透紫"], 54: ["#5aa8ff", "蓝色"] };
  var HAL = { 9: ["#f4f48a", "F₂ · 淡黄色气体"], 17: ["#b8f04a", "Cl₂ · 黄绿色气体"], 35: ["#c2410c", "Br₂ · 红棕色液体"], 53: ["#8b5cf6", "I₂ · 紫色蒸气"] };
  var FORGE_TIP = {
    22: "钛又轻又结实还不怕海水，火箭、潜艇和人造骨头都爱用它",
    74: "钨的熔点高达 3422℃，是所有金属里的第一名！以前的灯泡灯丝就是钨",
    40: "锆管是核燃料的“外衣”：它几乎不吃中子，让中子自由穿过去干活",
    24: "不锈钢里加了铬，表面会长出一层透明的保护膜，所以不生锈",
    27: "钴蓝是古代青花瓷上那抹蓝色的秘方",
    28: "镍和铬做成的合金特别耐高温，喷气发动机里就有",
    23: "钒钢超级坚韧，扳手和弹簧最喜欢它",
    25: "钢里加点锰会变得更耐磨，铁轨就是锰钢",
    42: "钼能让钢在高温下也不变软",
    73: "钽很耐腐蚀，手机里小小的电容器就用它"
  };
  function C(icon, badge, title, eq, lines, hint) { return { icon: icon, badge: badge, title: title, eq: eq, lines: lines, hint: hint }; }

  function classify(el) {
    var z = el.no, n = el.n, s = el.s, role = el.rRole;
    if (z === 1) return { key: "fusion", run: function () { return tFusion(el, "dt"); }, cap: C("☀️", "核聚变", "人造小太阳点火！", "²H 氘 + ³H 氚 → ⁴He 氦 + n 中子 + 💥能量",
      ["把氢加热到 1 亿℃——比太阳中心还热好几倍！原子核们跑得飞快", "氘和氚终于撞到一起，“合体”变成了氦，还甩出一个中子", "合体后质量少了一丁点，消失的质量变成了巨大能量：E = mc²", "太阳每秒钟都在这样合体，要烧掉 6 亿吨氢！"], "再投一个氢试试，看看太阳里真正的第一步？") };
    if (z === 3) return { key: "breed", run: function () { return tFusion(el, "li"); }, cap: C("🏭", "氚增殖", "锂 · 人造太阳的燃料工厂", "⁶Li 锂 + n 中子 → ³H 氚 + ⁴He 氦",
      ["聚变要用到氚，可地球上几乎找不到天然的氚……", "办法：让中子去撞锂！锂一分为二，变出氚和氦", "新鲜出炉的氚马上去和氘合体，聚变点火！"]) };
    if (z === 26) return { key: "supernova", run: function () { return tSupernova(el); }, cap: C("🌟", "恒星演化", "铁 · 恒星的终点站", "⁵⁶Fe：聚变到铁，就再也放不出能量了",
      ["大恒星像洋葱：外层烧氢，往里依次是氦、碳、氧、硅……最中心是铁", "铁原子核最最稳定，再聚变不但不放能量，反而要吸能量！", "铁核越积越多，恒星撑不住了——向内坍塌，然后……轰！超新星爆发！", "比铁重的金、银、铀，很多就是在超新星和中子星碰撞里造出来的，中间还会留下一颗飞速旋转的中子星"], "铁遇到氧会怎样？铝遇到铁呢？") };
    if (z >= 104) return { key: "synth", run: function () { return tSynth(el); }, cap: C("🧪", "对撞机合成", n + "（" + s + "）· 只活不到 1 秒", "⁴⁸Ca 钙 + 靶原子核 → " + iso(el) + " → α → α → α …",
      [n + "在大自然里根本不存在，要用粒子加速器来造", "把钙原子核加速到光速的 10%，狠狠撞向靶子，偶尔才会粘成一个新原子核", "它太胖太不稳了，一边吐 α 粒子一边变小，最后啪地裂开", z === 118 ? "鿫是 118 号，周期表的最后一位，全世界只造出过几个原子！" : "科学家要连续撞上好几个星期，才能抓到几个这样的原子"]) };
    if ([88, 89, 84, 85, 86].indexOf(z) >= 0) {
      var eqs = { 88: "²²⁶Ra 镭 → ²²²Rn 氡 + α", 89: "²²⁷Ac 锕 → ²²⁷Th 钍 + β", 84: "²¹⁰Po 钋 → ²⁰⁶Pb 铅 + α", 85: "²¹¹At 砹 → ²⁰⁷Bi 铋 + α", 86: "²²²Rn 氡 → ²¹⁸Po 钋 + α" };
      var extra = { 88: "居里夫人发现了镭，它会在黑暗里发出幽幽的蓝绿光", 84: "钋也是居里夫人发现的，用她的祖国波兰来命名", 85: "砹是地壳里最稀有的天然元素，全地球加起来可能不到 1 克", 86: "氡是看不见的放射性气体，会从地下的岩石里悄悄冒出来", 89: "锕的名字来自希腊语“光线”，它在黑暗中会发出淡蓝光" }[z];
      return { key: "decay", run: function () { return tDecay(el); }, cap: C("☢️", "放射性衰变", n + "原子核在“减肥”", eqs[z],
        [n + "的原子核太胖站不稳，会自己往外吐东西变瘦——这叫衰变", "α 粒子（2 个质子 + 2 个中子）：一张纸就能挡住", "β 粒子（飞快的电子）：要一块铝板；γ 射线（超强的光）：要厚厚的铅块", extra]) };
    }
    if (role === "fission") {
      var eqF = { 92: "n + ²³⁵U → ¹⁴¹Ba 钡 + ⁹²Kr 氪 + 3n + 💥能量", 94: "n + ²³⁹Pu → ¹³⁴Xe 氙 + ¹⁰³Zr 锆 + 3n + 能量", 90: "²³²Th + n → ²³³U（变身！）→ 裂变" }[z] || ("n + " + iso(el) + " → 两块碎片 + 2~3 个 n + 能量");
      var tipF = { 92: "1 公斤铀-235 全部裂变放出的能量，差不多等于烧掉 3000 吨煤！", 94: "钚是在反应堆里“养”出来的：铀-238 吃掉一个中子，变两次身就成了钚", 90: "钍自己不爱裂变，吃掉一个中子变身铀-233 才行——它叫“可增殖燃料”，储量是铀的 3 倍" }[z] || (n + "是超铀元素，大自然里几乎没有，是在反应堆里一步步“养”出来的");
      return { key: "fission", run: function (o) { return tFission(el, o); }, cap: C("⚛️", "核裂变", "链式反应！", eqF,
        ["一个慢悠悠的中子，撞进又大又胖的" + n + "原子核……", "原子核像水滴一样被撞得晃来晃去，越拉越长——啪！分成两半！", "同时蹦出 2~3 个新中子，再去撞下一个：1 → 3 → 9 → 27……这就是链式反应！", tipF], "试试接着投硼或镉控制棒，让链式反应乖乖听话？") };
    }
    if (role === "control") {
      return { key: "control", run: function () { return tControl(el); }, cap: C("🛑", "控制棒", n + " · 中子吞噬者", z === 5 ? "¹⁰B 硼 + n → ⁷Li 锂 + α" : "¹¹³Cd 镉 + n → ¹¹⁴Cd + γ 光",
        ["中子太多，链式反应会越来越猛，堆芯就要发烧啦！", n + "最爱吃中子，控制棒一插进去，中子一口一个被吃掉", "插深一点就减速，拔出来一点就加速——它就是核电站的刹车和油门"], "先投铀再投控制棒，看看“临界”是什么样子？") };
    }
    if ([11, 19, 37, 55, 87].indexOf(z) >= 0) {
      var fl = { 11: "钠的火焰是明亮的黄色，路边的黄色路灯就是钠灯", 19: "钾的火焰是漂亮的淡紫色", 37: "铷的火焰是紫红色，它还是原子钟的心脏", 55: "铯最暴躁！碰到冰都会爆炸。全世界的“1 秒”就是用铯原子钟定义的", 87: "钫是最稀有的碱金属，地球上同一时刻可能只有 30 克左右" }[z];
      return { key: "alkali", run: function () { return tAlkali(el); }, cap: C("💥", "碱金属遇水", n + "：一碰水就炸毛！", "2" + s + " + 2H₂O → 2" + s + "OH + H₂↑ 💥",
        [n + "是碱金属，脾气超级暴躁，丢进水里……", "它在水面上滋滋乱窜，把水分解出氢气，热得让氢气着火——砰！", fl, "越往周期表下面越暴躁：锂 < 钠 < 钾 < 铷 < 铯！" + (z === 11 ? " 在快中子堆里，液态钠还是超棒的冷却剂（当然要和水严格隔开）" : "")], z === 11 ? "钠遇到氯气会变成什么？投个氯试试！" : "") };
    }
    if (z === 7) return { key: "nitrogen", run: function () { return tCoolant(el, "nitrogen"); }, cap: C("❄️", "液氮冷却", "零下 196℃ 的白雾", "N₂（液态）−196℃ → 吸热沸腾 → 滚滚白雾",
      ["液氮一碰到热的东西，瞬间就沸腾了", "冒出来的白雾不是氮气本身，是空气里的水汽被冻成了小水珠", "用液氮冻过的香蕉，硬得能当锤子钉钉子！"]) };
    if (z === 2) return { key: "superfluid", run: function () { return tCoolant(el, "superfluid"); }, cap: C("🫧", "超流体", "会爬墙的液氦", "⁴He 冷到 −271℃ → 超流体（零黏性）",
      ["氦是最难变成液体的元素，要冷到 −269℃", "再冷两度，它会变成“超流体”：一点黏性都没有，还会自己顺着杯壁爬出来！", "医院的核磁共振仪、大型对撞机的超导磁铁，都靠液氦降温"], "连续投 3 个氦，看看恒星肚子里怎么造碳？") };
    if (z === 82) return { key: "shield", run: function () { return tShield(el); }, cap: C("🛡️", "辐射屏蔽", "铅 · 挡辐射的盾牌", "γ 射线 + 厚厚的铅 → 被挡住！",
      ["铅又重又密，原子里挤满了电子，辐射一头撞上去就被挡下来", "拍 X 光时，医生给你盖的防护围裙里就有铅", "液态铅还能当新型快堆的冷却剂，自己就是一层盾牌"]) };
    if (NEON[z]) return { key: "neon", run: function () { return tNeon(el, NEON[z][0]); }, cap: C("💡", "气体放电", n + " · " + NEON[z][1] + "霓虹灯", n + "原子 + 电压 → 电子跳高再落下 → " + NEON[z][1] + "的光",
      ["把" + n + "装进玻璃管，一通电就亮起" + NEON[z][1] + "的光", "电子被电压“踢”上高台阶，跳回来时把能量变成光", z === 54 ? "氙灯超级亮，汽车大灯和电影放映机都用它" : "每种气体发出的颜色都不一样，就像它们的身份证"]) };
    if (role === "coolant") return { key: "coolant", run: function () { return tCoolant(el, "mist"); }, cap: C("❄️", "冷却剂", n + " · 给堆芯降温", "堆芯热量 → 冷却剂带走 → 烧开水 → 蒸汽推动汽轮机 ⚡",
      [n + "冲进冷却回路，把堆芯的热量统统带走", "带走的热量把水烧成蒸汽，蒸汽推着汽轮机呼呼转——电就来啦！", el.rNote]) };
    if (z === 6 || z === 4) return { key: z === 6 ? "moderator" : "reflector", run: function () { return tBounce(el, z === 6 ? "moderator" : "reflector"); },
      cap: z === 6 ? C("🐢", "中子慢化", "石墨 · 中子减速带", "快中子 → 撞碳原子几十次 → 慢中子（更容易让铀裂变）",
        ["裂变蹦出来的中子太快了，像子弹一样嗖地就穿过了铀核", "石墨里的碳原子当“减速带”，中子撞几十下就慢下来", "慢中子更容易被铀-235 抓住，裂变更多，电也更多！"], "先投碳再投铀，重现 1942 年人类第一座核反应堆？")
        : C("🪞", "中子反射", "铍 · 中子镜子", "想逃跑的中子 → 撞上铍反射层 → 弹回堆芯",
        ["有些中子想偷偷从堆芯溜走", "铍像一面“中子镜子”，把它们统统弹回来继续干活", "铍还又轻又硬：詹姆斯·韦布太空望远镜那面金色大镜子，就是铍做的！"]) };
    if ([29, 47, 79].indexOf(z) >= 0) return { key: "electric", run: function () { return tElectric(el); }, cap: C("⚡", "导电", n + " · 电子高速公路", "金属里的自由电子排队奔跑 = 电流 ⚡",
      [n + "里的电子很自由，轻轻一推就排队跑起来——这就是电流", "导电冠军排行榜：银 🥇 铜 🥈 金 🥉", { 29: "电线里几乎都是铜：导电好、又便宜", 47: "银导电最好，可惜太贵啦，只用在特别精密的地方", 79: "金子永远不生锈，所以芯片和接口的触点要镀一层金" }[z]], z === 29 ? "铜和锌、铜和锡在一起会变成什么？" : "") };
    if ([44, 45, 46, 76, 77, 78].indexOf(z) >= 0) return { key: "catalyst", run: function () { return tCatalyst(el); }, cap: C("🪄", "催化剂", n + " · 化学魔法师", "2CO + 2NO →（" + n + " 帮忙）→ 2CO₂ + N₂",
      [n + "是“催化剂”：自己一点也不变，却能让反应快好多好多倍", "汽车排气管里就藏着铂、钯、铑，把有毒的尾气变成无害的气体", el.fact]) };
    if (z >= 57 && z <= 71) {
      var tipL = { 60: "钕铁硼是世界上最强的永磁铁，电动车、耳机、风力发电机都离不开它", 62: "钐钴磁铁特别耐高温，导弹和卫星里都用它", 66: "加一点镝，磁铁在高温下也不会没劲", 64: "钆还是吃中子冠军，比硼还能吃！", 63: "铕能发出漂亮的红光，以前的彩色电视和节能灯都靠它", 65: "铽能发出鲜艳的绿光", 68: "铒能放大光纤里的光信号，让网络跑得更快" }[z] || el.fact;
      return { key: "magnet", run: function () { return tMagnet(el); }, cap: C("🧲", "稀土魔法", n + " · 稀土家族", "稀土原子里藏着没配对的电子 = 迷你小磁针 🧲",
        [n + "属于“稀土”家族，原子里的电子排队方式很特别", "它们能做超强磁铁、发光材料和激光，被称为“工业维生素”", tipL]) };
    }
    if (z === 12) return { key: "mgflash", run: function () { return tMgFlash(el); }, cap: C("✨", "燃烧发光", "镁 · 刺眼白光", "2Mg + O₂ → 2MgO + 刺眼的白光",
      ["镁一点着，就发出超级刺眼的白光", "以前照相用的闪光灯、烟花里耀眼的白色，都是镁的功劳", "烧完剩下的白色粉末叫氧化镁"]) };
    if ([14, 32, 33, 51, 52, 34].indexOf(z) >= 0) return { key: "chip", run: function () { return tChip(el); }, cap: C("🖥️", "半导体", n + " · 芯片的秘密", "半导体：一会儿导电、一会儿不导电 = 开关 0 / 1",
      [z === 14 ? "沙子里就有很多硅！提纯到 99.9999999% 就能做芯片" : n + "是半导体：导电能力介于金属和绝缘体之间", "一块指甲盖大的芯片上，有几百亿个这样的小开关", z === 14 ? "太阳能电池板也是硅做的：把阳光直接变成电" : z === 34 ? "硒遇到光就更导电，以前的复印机就靠它" : el.fact]) };
    if (z === 80 || z === 31) return { key: "liquid", run: function () { return tLiquid(el); }, cap: C("🫧", "液态金属", z === 80 ? "汞 · 会滚的金属" : "镓 · 手心里融化的金属", z === 80 ? "汞：常温下唯一的液态金属（−39℃ 才结冰）" : "镓的熔点只有 29.8℃ < 体温 37℃",
      z === 80 ? ["汞会滚来滚去，小珠子一碰就合成大珠子", "以前的体温计里装的就是它", "不过汞蒸气有毒，千万别碰哦"] : ["把一块镓放在手心，它会慢慢化成银色的水", "小珠子碰在一起，又合成一颗大珠子", "镓和砷做成的芯片，藏在 LED 灯和手机里"]) };
    if (FLAME[z]) return { key: "flame", run: function () { return tFireworks(el, FLAME[z][0]); }, cap: C("🎆", "焰色反应", n + " · " + FLAME[z][1] + "烟花", n + "原子 + 加热 → 电子跳高再落下 → " + FLAME[z][1] + "的光",
      ["把" + n + "放进火里，它会发出特别的颜色——这叫焰色反应", "电子吸收热量跳到高台阶，跳回来时把能量变成一种颜色的光", "烟花的秘密配方：锶红、钡绿、钠黄、铜蓝绿、钙橙红！"]) };
    if (HAL[z]) return { key: "halogen", run: function () { return tGas(el, HAL[z][0], HAL[z][1]); }, cap: C("☁️", "卤素", n + " · " + HAL[z][1], { 9: "F₂ + 几乎任何东西 → 剧烈反应！", 17: "Cl₂：黄绿色、有刺激气味的气体", 35: "Br₂：常温下唯一的液态非金属", 53: "I₂（紫黑色固体）→ 加热 → 紫色蒸气（升华）" }[z],
      [n + "属于卤素家族，“卤”的意思是“成盐”", { 9: "氟是最活泼的元素，连玻璃都能腐蚀；牙膏里的氟化物可温柔多了", 17: "自来水和游泳池用氯来杀菌消毒", 35: "溴是红棕色的液体，会冒出红棕色的烟", 53: "碘一加热，不经过液体就直接变成紫色的气——这叫升华！" }[z], z === 53 ? "碘酒能消毒，加碘盐能让我们长得更聪明" : el.fact], z === 17 ? "氯遇到暴躁的钠会怎样？投个钠试试！" : "") };
    if (z === 8) return { key: "oxygen", run: function () { return tOxygen(el); }, cap: C("🔥", "助燃", "氧气 · 火焰加速器", "燃料 + O₂ → 燃烧 🔥 + 光 + 热",
      ["氧气是“助燃剂”：火有了它会烧得更旺", "液氧是淡蓝色的，还能被磁铁吸住！", "火箭里装着液氢和液氧，一混合就喷出超猛的火焰"], "接着投一个氢、碳或者铁试试？会发生不同的反应哦！") };
    if (z === 15) return { key: "ghostfire", run: function () { return tFlame(el, "#7dff9a", "👻 白磷冷光", true); }, cap: C("👻", "化学发光", "磷 · 黑暗中的绿光", "白磷 + 空气中的 O₂ → 幽幽的绿光",
      ["白磷在黑暗里会自己发出幽幽的绿光，古人以为是“鬼火”", "其实是磷在慢慢和氧气反应，把化学能直接变成了光", "火柴盒侧面那条红褐色的皮上，就有红磷"]) };
    if (z === 16) return { key: "sulfur", run: function () { return tFlame(el, "#6c7dff", "🔵 硫黄蓝紫火焰", false); }, cap: C("🔵", "燃烧", "硫 · 蓝紫色火焰", "S + O₂ → SO₂（蓝紫色火焰）",
      ["硫黄燃烧会发出漂亮的蓝紫色火焰", "火山口附近常常能看到黄色的硫黄", "中国古代四大发明之一的火药：一硫、二硝、三木炭！"]) };
    if (z === 13) return { key: "sparkler", run: function () { return tSparkler(el); }, cap: C("✨", "金属燃烧", "铝 · 仙女棒火花", "4Al + 3O₂ → 2Al₂O₃ + 银白火花",
      ["铝粉一烧，就是噼里啪啦的银白色火花，仙女棒里就有它", "铝又轻又不容易生锈，飞机和易拉罐都用它", "铝和铁锈在一起会发生超猛的“铝热反应”……"], "再投一个铁试试铝热反应？") };
    if (z === 83) return { key: "rainbow", run: function () { return tRainbow(el); }, cap: C("🌈", "结构色", "铋 · 彩虹楼梯晶体", "Bi 晶体 + 一层超薄氧化膜 → 光的干涉 → 彩虹色",
      ["铋冷却结晶时，会长成一圈圈像楼梯一样的方块", "表面那层超薄的氧化膜让光互相干涉，就变成了彩虹色", "肥皂泡和蝴蝶翅膀的彩虹色，也是同一个道理！"]) };
    if (role === "boost" || role === "town" || role === "iron_egg") {
      return { key: "forge", run: function () { return tForge(el); }, cap: C("🔨", "金属锻造", n + " · 合金铠甲", n + " + 铁/其他金属 → 合金 🛡️（更硬、更耐热、更耐腐蚀）",
        [n + "是金属，烧到通红就能锤打成各种零件", FORGE_TIP[z] || el.rNote, el.fact], z === 50 || z === 30 ? "它和铜在一起会变成什么？" : "") };
    }
    return { key: "forge", run: function () { return tForge(el); }, cap: C("✨", "元素能量", n, "", [el.rNote, el.fact]) };
  }

  /* 组合反应：最近 45 秒内投过的元素 */
  var hist = [];
  var COMBOS = [
    { a: 1, b: 8, key: "water", run: tWater, cap: C("💧", "化学反应", "氢气燃烧 · 变出水！", "2H₂ + O₂ → 2H₂O 💧 + 大量热",
      ["氢气遇到氧气，一点火——嘭！", "烧完不冒黑烟，只剩下干干净净的水", "长征五号火箭的芯级就用液氢液氧，尾巴后面的“白烟”大多是水蒸气"]) },
    { a: 11, b: 17, key: "salt", run: tSalt, cap: C("🧂", "化学反应", "钠 + 氯 = 食盐！", "2Na + Cl₂ → 2NaCl",
      ["暴躁的金属钠 + 有毒的氯气……", "一相遇就放出亮黄色的光，变成了——你每天吃的食盐！", "放大镜下的盐粒是一个个小立方体，钠和氯像棋盘一样排队"]) },
    { a: 26, b: 8, key: "rust", run: tRust, cap: C("🟤", "化学反应", "铁生锈啦", "4Fe + 3O₂ + 水 → 2Fe₂O₃ 铁锈",
      ["铁慢慢和氧气、水结合，就长出红褐色的铁锈", "生锈其实是一种“超级慢的燃烧”", "火星为什么是红色的？因为它表面全是铁锈！"]) },
    { a: 6, b: 8, key: "co2", run: tCO2, cap: C("🫧", "化学反应", "碳 + 氧 = 二氧化碳", "C + O₂ → CO₂",
      ["碳燃烧，变成了二氧化碳", "汽水里那些冒个不停的泡泡就是 CO₂", "植物吸进 CO₂、吐出氧气——我们和植物正好互相帮忙"]) },
    { a: 13, b: 26, key: "thermite", run: tThermite, cap: C("🔥", "化学反应", "铝热反应 · 2500℃ 铁水！", "2Al + Fe₂O₃ → Al₂O₃ + 2Fe 🔥",
      ["铝从铁锈手里一把抢走了氧，放出超级多的热", "温度高达 2500℃，直接流出白亮亮的铁水！", "铁路工人就用这个办法，把两段铁轨焊在一起"]) },
    { a: 29, b: 30, key: "brass", run: function (a, b) { return tAlloy(a, b, "#facc15", "黄铜 🎺"); }, cap: C("🎺", "合金", "铜 + 锌 = 黄铜", "Cu + Zn → 黄铜（金灿灿！）",
      ["铜和锌熔在一起，变成金灿灿的黄铜", "小号、萨克斯这些铜管乐器，大多是黄铜做的"]) },
    { a: 29, b: 50, key: "bronze", run: function (a, b) { return tAlloy(a, b, "#d97706", "青铜 🏺"); }, cap: C("🏺", "合金", "铜 + 锡 = 青铜", "Cu + Sn → 青铜（又硬又好铸造）",
      ["铜里加一点锡，就变得又硬又好铸造", "三星堆的青铜神树、后母戊鼎，都是三千多年前的青铜器！"]) },
    { a: 1, b: 1, key: "pp", run: function (a) { return tFusion(a, "pp"); }, cap: C("☀️", "核聚变", "太阳里的第一步", "p 质子 + p 质子 → ²H 氘 + e⁺ 正电子 + ν 中微子",
      ["两个质子（氢原子核）在太阳中心撞到一起", "其中一个变身成中子，组成了氘——这一步慢到平均要等几十亿年！", "正因为这么慢，太阳才能稳稳地燃烧 100 亿年"]) }
  ];
  function isFission(z) { var e = window.StarElementsHub && window.StarElementsHub.BY_Z && window.StarElementsHub.BY_Z[z]; return e ? e.rRole === "fission" && z < 104 && [88, 89].indexOf(z) < 0 : (z >= 90 && z <= 103); }
  function takeRecent(test) { var now = Date.now(); for (var i = hist.length - 1; i >= 0; i--) if (now - hist[i].t < 45000 && test(hist[i])) return hist.splice(i, 1)[0]; return null; }
  function findCombo(el) {
    var z = el.no;
    if (z === 2) {
      var hs = hist.filter(function (h) { return h.z === 2 && Date.now() - h.t < 45000; });
      if (hs.length >= 2) { takeRecent(function (h) { return h.z === 2; }); takeRecent(function (h) { return h.z === 2; });
        return { key: "triple", run: tTriple, cap: C("✨", "恒星核合成", "三氦过程 · 造出碳！", "⁴He + ⁴He + ⁴He → ¹²C 碳",
          ["老年恒星的肚子里，三个氦核几乎同时撞在一起，变成了碳", "你身体里的每一个碳原子，都是很久很久以前在星星里造出来的", "所以说——你是星尘做的！✨"]) }; }
    }
    for (var i = 0; i < COMBOS.length; i++) {
      var c = COMBOS[i], other = z === c.a ? c.b : z === c.b ? c.a : 0;
      if (!other) continue;
      var h = takeRecent(function (h) { return h.z === other; });
      if (h) return { key: c.key, cap: c.cap, run: (function (c, h) { return function () { return c.run(h.el, el); }; })(c, h) };
    }
    if ((z === 92 || z === 94) && takeRecent(function (h) { return h.z === 6; }) || (z === 6 && takeRecent(function (h) { return h.z === 92 || h.z === 94; }))) {
      var fu = z === 6 ? window.StarElementsHub.BY_Z[92] : el;
      return { key: "cp1", run: async function () { await tBounce(z === 6 ? el : { c: "#38bdf8", n: "碳" }, "moderator"); await tFission(asEl(fu)); },
        cap: C("🏛️", "历史时刻", "1942 · 第一座核反应堆 CP-1", "石墨（慢化中子）+ 铀 → 可控链式反应",
          ["1942 年，科学家费米在芝加哥一个球场看台下面，堆起了石墨块和铀块", "石墨让中子减速，铀开始链式反应——人类第一次控制了核能！", "它当时只发出半瓦的功率，还点不亮一个灯泡，却开启了核能时代"]) };
    }
    var rod = null;
    if (isFission(z)) rod = takeRecent(function (h) { return h.z === 5 || h.z === 48; });
    var fis = null;
    if ((z === 5 || z === 48)) fis = takeRecent(function (h) { return isFission(h.z); });
    if (rod || fis) {
      var fe = fis ? fis.el : el, rodName = rod ? rod.el.n : el.n;
      return { key: "critical", run: function () { return tFission(fe, { controlled: true }); },
        cap: C("⚖️", "可控链式反应", "临界状态 · 稳稳发电", "每次裂变 3 个中子 − " + rodName + "吃掉 2 个 = 留下 1 个 ✅",
          ["裂变一次会蹦出 2~3 个中子，放任不管就会越来越猛", rodName + "控制棒把多余的中子吃掉，每次只留下 1 个继续撞", "不多也不少，刚刚好——这叫“临界”，核电站就是这样稳稳发电的"]) };
    }
    return null;
  }
  function asEl(e) { return Object.assign({}, e, { no: e.no || e.z, s: e.s || e.sym, n: e.n || e.zh, c: e.c || e.rColor }); }

  /* ------------------------------------------------------------------ 字幕 UI */
  var TOTAL_KEYS = ["fusion", "breed", "supernova", "synth", "decay", "fission", "control", "alkali", "nitrogen", "superfluid", "shield", "neon", "coolant", "moderator", "reflector", "electric", "catalyst", "magnet", "mgflash", "chip", "liquid", "flame", "halogen", "oxygen", "ghostfire", "sulfur", "sparkler", "rainbow", "forge", "water", "salt", "rust", "co2", "thermite", "brass", "bronze", "pp", "triple", "cp1", "critical"];
  var capTimers = [];
  function buildUI() {
    var st = document.createElement("style");
    st.textContent =
      "#fxLayer{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden}" +
      ".fxlab{position:absolute;left:0;top:0;font-size:12.5px;font-weight:800;white-space:nowrap;padding:2px 8px;border-radius:99px;background:rgba(10,6,30,.55);border:1px solid rgba(255,255,255,.18);text-shadow:0 0 8px currentColor;opacity:0;transition:opacity .2s;will-change:transform}" +
      "#fxFlash{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;mix-blend-mode:screen}" +
      "#fxFrost{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .8s;box-shadow:inset 0 0 120px 30px rgba(170,230,255,.55);background:radial-gradient(ellipse at center,transparent 55%,rgba(200,240,255,.18))}#fxFrost.on{opacity:1}" +
      /* 顶部紧凑电影字幕栏：贴在顶栏下方夜空区，完全不遮挡画面中央的 3D 核反应堆特效！ */
      "#fxCap{position:fixed;left:50%;top:76px;transform:translate(-50%,-10px);width:min(740px,calc(100vw - 20px));padding:7px 12px 8px;border-radius:16px;background:linear-gradient(180deg,rgba(14,9,36,.82),rgba(10,7,28,.72));border:1px solid rgba(255,255,255,.18);box-shadow:0 8px 26px rgba(4,0,22,.45);z-index:7;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none}" +
      "#fxCap.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}" +
      "#fxCap .h{display:flex;align-items:center;gap:7px;flex-wrap:wrap}" +
      "#fxCap .bd{font-size:11.5px;font-weight:800;padding:2px 9px;border-radius:99px;background:var(--fc,#c77dff);color:#140b2e;white-space:nowrap}" +
      "#fxCap .tt{font-size:13.5px;font-weight:800;color:#fff;white-space:nowrap}" +
      "#fxCap .eq{font-size:12.5px;font-weight:700;color:#fff4b8;background:rgba(255,255,255,.08);padding:2px 8px;border-radius:8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      "#fxCap .nw{font-size:11px;color:#fde68a;white-space:nowrap;margin-left:auto}" +
      "#fxCap .bt{display:flex;gap:4px}#fxCap .bt button{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;border-radius:99px;font-size:12px;padding:2px 7px;cursor:pointer;font-family:inherit}" +
      "#fxCap .bt button.off{opacity:.45}" +
      "#fxCap .subbar{margin-top:5px;padding-top:5px;border-top:1px solid rgba(255,255,255,.1);display:flex;align-items:center;gap:8px;min-height:22px}" +
      "#fxCap .subidx{font-size:10.5px;font-weight:800;color:var(--fc,#c77dff);opacity:.9;white-space:nowrap}" +
      "#fxCap .subtxt{font-size:13.5px;font-weight:700;line-height:1.4;color:#f8f5ff;transition:opacity .25s;flex:1}" +
      "#fxCap .subtxt.hint{color:#fde68a}" +
      "@media(max-width:780px){#fxCap{padding:6px 10px}#fxCap .tt{font-size:12.5px}#fxCap .eq{font-size:11.5px}#fxCap .subtxt{font-size:12.5px}.fxlab{font-size:11px}}";
    document.head.appendChild(st);
    layer = document.createElement("div"); layer.id = "fxLayer"; document.body.appendChild(layer);
    flashEl = document.createElement("div"); flashEl.id = "fxFlash"; document.body.appendChild(flashEl);
    frostEl = document.createElement("div"); frostEl.id = "fxFrost"; document.body.appendChild(frostEl);
    capEl = document.createElement("div"); capEl.id = "fxCap"; capEl.className = "glass";
    capEl.innerHTML = '<div class="h"><span class="bd"></span><span class="tt"></span><span class="eq"></span><span class="nw"></span><span class="bt"><button data-a="voice" title="语音讲解"></button><button data-a="cam" title="特效镜头：投料时自动飞到核电站"></button><button data-a="x" title="关闭">✕</button></span></div><div class="subbar"><span class="subidx"></span><div class="subtxt"></div></div>';
    document.body.appendChild(capEl);
    capEl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var a = b.dataset.a;
      if (a === "x") { hideCap(); if (window.speechSynthesis) speechSynthesis.cancel(); }
      if (a === "voice") { prefs.voice = !prefs.voice; savePrefs(); syncBtns(); if (prefs.voice) speak("语音讲解打开啦"); else if (window.speechSynthesis) speechSynthesis.cancel(); }
      if (a === "cam") { prefs.cam = !prefs.cam; savePrefs(); syncBtns(); }
    });
    syncBtns();
  }
  function syncBtns() {
    var v = capEl.querySelector('[data-a="voice"]'), c = capEl.querySelector('[data-a="cam"]');
    v.textContent = prefs.voice ? "🔊" : "🔇"; v.classList.toggle("off", !prefs.voice);
    c.textContent = "🎬"; c.classList.toggle("off", !prefs.cam);
  }
  function placeCap() {
    var topBar = document.getElementById("hudTop");
    var topY = topBar ? Math.ceil(topBar.getBoundingClientRect().bottom) + 6 : 74;
    capEl.style.bottom = "auto";
    capEl.style.top = Math.min(Math.max(56, topY), Math.round(innerHeight * 0.28)) + "px";
  }
  function hideCap() { capEl.classList.remove("show"); capTimers.forEach(clearTimeout); capTimers = []; }
  function showCap(cap, key, color) {
    capTimers.forEach(clearTimeout); capTimers = [];
    // 字幕弹出时自动收起普通 toast，防止顶栏下方两张浮窗打架
    var toastEl = document.getElementById("toast");
    if (toastEl) toastEl.classList.remove("show");
    placeCap();
    var isNew = prefs.seen.indexOf(key) < 0;
    if (isNew) { prefs.seen.push(key); savePrefs(); }
    var got = prefs.seen.filter(function (k) { return TOTAL_KEYS.indexOf(k) >= 0; }).length;
    capEl.style.setProperty("--fc", color || "#c77dff");
    capEl.querySelector(".bd").textContent = cap.icon + " " + cap.badge;
    capEl.querySelector(".tt").textContent = cap.title;
    capEl.querySelector(".nw").textContent = (isNew ? "🆕 " : "") + got + "/" + TOTAL_KEYS.length;
    var eq = capEl.querySelector(".eq"); eq.textContent = cap.eq || ""; eq.style.display = cap.eq ? "" : "none";
    var lines = (cap.lines || []).filter(Boolean).map(function (l) { return { text: l, hint: false }; });
    if (cap.hint) lines.push({ text: "💡 " + cap.hint, hint: true });
    var idxEl = capEl.querySelector(".subidx");
    var txtEl = capEl.querySelector(".subtxt");
    var STEP_MS = 3400; // 每句电影字幕停留 3.4 秒，刚好配合延长后的 3D 特效
    function showLine(i) {
      var item = lines[i];
      if (!item) return;
      idxEl.textContent = (i + 1) + "/" + lines.length;
      txtEl.style.opacity = "0";
      setTimeout(function () {
        txtEl.textContent = item.text;
        txtEl.className = "subtxt" + (item.hint ? " hint" : "");
        txtEl.style.opacity = "1";
      }, 120);
    }
    if (lines.length) {
      showLine(0);
      for (var i = 1; i < lines.length; i++) {
        (function (idx) {
          capTimers.push(setTimeout(function () { showLine(idx); }, idx * STEP_MS));
        })(i);
      }
    } else {
      idxEl.textContent = "";
      txtEl.textContent = "";
    }
    capEl.classList.add("show");
    capTimers.push(setTimeout(hideCap, Math.max(1, lines.length) * STEP_MS + 3200));
    speak(cap.title + "。" + lines.map(function (l) { return l.text; }).join("。"));
  }
  function speak(text) {
    if (!prefs.voice || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      speechSynthesis.cancel();
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, "").replace(/[→⟶]/g, "变成").replace(/[“”「」]/g, "");
      var u = new SpeechSynthesisUtterance(t); u.lang = "zh-CN"; u.rate = 1.05; u.pitch = 1.15;
      var zh = speechSynthesis.getVoices().filter(function (v) { return /zh[-_]CN/i.test(v.lang); })[0]; if (zh) u.voice = zh;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ 对外钩子 */
  FX.launch = function (el) {
    try {
      if (!T) return;
      if (prefs.voice && window.speechSynthesis) speak(el.n); // 在点击手势里先“解锁” iOS 语音
      if (prefs.cam && T.camera.position.distanceTo(T.core) > 85) { var b = document.querySelector('[data-v="plant"]'); if (b) b.click(); }
    } catch (e) { console.warn(e); }
  };
  FX.impact = function (el) {
    try {
      if (!T) return;
      var combo = findCombo(el), pick = combo || classify(el);
      // 组合反应会“用掉”两种元素；没组合时才记入历史，等待下一次组合
      if (!combo) { hist.push({ z: el.no, t: Date.now(), el: el }); if (hist.length > 8) hist.shift(); }
      showCap(pick.cap, pick.key, el.c);
      if (running >= 3 && !FX._force) { flash(P0(), el.c, 2, 14, 1); return; } // 同时太多就只闪光，保护老设备
      running++;
      Promise.resolve(pick.run()).catch(function (e) { console.warn("[fx]", e); }).then(function () { running = Math.max(0, running - 1); });
    } catch (e) { console.warn("[fx]", e); }
  };
  function init() {
    if (T || !FX.api) return;
    T = FX.api; Q = T.coarse ? 0.55 : 1;
    SPH = new T.Sphere(1, 16, 12); CYL = new T.Cyl(1, 1, 1, 10);
    tmpV = new T.Vec();
    buildUI(); requestAnimationFrame(tick);
    addEventListener("resize", function () { if (capEl.classList.contains("show")) placeCap(); });
  }
  FX.ready = init;
  FX._test = function (z) { var e = window.StarElementsHub.BY_Z[z]; FX.impact(asEl(Object.assign({}, e, { no: e.z }))); }; // 调试：__TownFX._test(92)
  init();
})();
