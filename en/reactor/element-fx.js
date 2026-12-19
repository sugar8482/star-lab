/* Starlight Town · English 3D Element Reaction FX & Subtitle Bar (element-fx.js) */
(function () {
  "use strict";
  var FX = (window.__TownFX = window.__TownFX || {});
  var T = null, Q = 1, SPH = null, CYL = null;
  var TAU = Math.PI * 2;
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var jobs = [], last = 0, capEl = null, capTimers = [];
  var voiceOn = false;

  function fx(fn) { jobs.push({ t: 0, fn: fn }); }
  function tick(now) {
    var dt = Math.min(0.05, (now - (last || now)) / 1000) * 0.6;
    last = now;
    for (var i = jobs.length - 1; i >= 0; i--) {
      var j = jobs[i]; j.t += dt;
      var res;
      try { res = j.fn(j.t, dt); } catch (e) { res = false; }
      if (res === false) jobs.splice(i, 1);
    }
    requestAnimationFrame(tick);
  }
  function V(x, y, z) { return new T.Vec(x || 0, y || 0, z || 0); }
  function col(c) { return new T.Color(c); }
  function P0() { return T.core.clone().add(V(0, 2.4, 0)); }

  function burst(pos, c, n, sp) {
    n = Math.max(4, Math.round(n * Q));
    for (var i = 0; i < n; i++) {
      T.spark(pos, {
        color: col(c),
        size: R(0.9, 1.8),
        max: R(1.1, 2.0),
        grow: -0.45,
        op: 1,
        vel: new T.Vec().randomDirection().multiplyScalar(R(sp * 0.4, sp))
      });
    }
  }
  function ring(pos, c, n, sp) {
    n = Math.max(8, Math.round(n * Q));
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU;
      T.spark(pos, {
        color: col(c),
        size: 1.4,
        max: 1.8,
        grow: -0.4,
        op: 0.95,
        vel: V(Math.cos(a) * sp, R(-1, 2.5), Math.sin(a) * sp)
      });
    }
  }
  function shockwave(c) {
    var m = new T.Mesh(SPH, new T.Basic({ color: col(c).multiplyScalar(2.0), transparent: true, opacity: 0.75, wireframe: true, toneMapped: false }));
    m.position.copy(P0());
    T.scene.add(m);
    fx(function (t) {
      var k = t / 1.4;
      if (k >= 1) { T.scene.remove(m); m.material.dispose(); return false; }
      m.scale.setScalar(1 + k * 14);
      m.material.opacity = 0.75 * (1 - k);
    });
  }

  function classifyEn(el) {
    var z = el.no;
    if (z === 1 || z === 3) {
      return {
        badge: "Nuclear Fusion", icon: "☀️",
        title: el.n + " (" + el.s + ") · Mini-Sun Fusion!",
        lines: [
          "Light atomic nuclei slam together at millions of degrees, fusing like the core of the Sun!",
          el.rNote || el.fact
        ],
        run: function () { shockwave(el.c); burst(P0(), el.c, 36, 11); ring(P0(), "#ffd166", 24, 9); }
      };
    }
    if (z >= 88) {
      return {
        badge: "Nuclear Fission", icon: "☢️",
        title: el.n + " (" + el.s + ") · Heavy Chain Reaction!",
        lines: [
          "A neutron splits the heavy nucleus in two, releasing huge heat and 2–3 new neutrons!",
          el.rNote || el.fact
        ],
        run: function () { shockwave("#38bdf8"); burst(P0(), el.c, 42, 13); ring(P0(), "#7dd3fc", 28, 11); }
      };
    }
    if (el.rRole === "control") {
      return {
        badge: "Control Rod", icon: "🛑",
        title: el.n + " (" + el.s + ") · Neutron Brake!",
        lines: [
          "Control rods soak up extra neutrons like a sponge, safely lowering power and core temperature!",
          el.rNote || el.fact
        ],
        run: function () { ring(P0(), "#34d399", 26, 7); burst(P0(), "#a7f3d0", 24, 6); }
      };
    }
    if (z === 26) {
      return {
        badge: "Cosmic Easter Egg", icon: "🌉",
        title: "Iron (Fe) · The Most Stable Nucleus!",
        lines: [
          "Iron sits at the peak of nuclear stability—it neither fuses nor splits for net energy!",
          "Instead, Iron builds the gleaming Steel Sea Bridge for Starlight Town!"
        ],
        run: function () { ring(P0(), "#ef4444", 24, 8); burst(P0(), "#fbbf24", 26, 8); }
      };
    }
    if (el.rRole === "coolant") {
      return {
        badge: "Cryo Coolant", icon: "❄️",
        title: el.n + " (" + el.s + ") · Thermal Cooling!",
        lines: [
          "Chilled coolant rushes through the reactor loop to carry away heat!",
          el.rNote || el.fact
        ],
        run: function () { ring(P0(), "#93c5fd", 24, 7); burst(P0(), el.c, 22, 6); }
      };
    }
    return {
      badge: "Chemistry FX", icon: "🎆",
      title: el.n + " (" + el.s + ") · " + (el.rColorName || "Flame Test"),
      lines: [
        "Excited electrons leap and fall back, releasing photons of " + el.n + "’s signature color!",
        el.rNote || el.fact
      ],
      run: function () { shockwave(el.c); burst(P0(), el.c, 32, 10); ring(P0(), el.c, 20, 8); }
    };
  }

  function buildUI() {
    var st = document.createElement("style");
    st.textContent = [
      "#fxCap{position:fixed;left:50%;top:62px;transform:translate(-50%,-10px);z-index:7;",
      "  width:min(640px,calc(100vw - 24px));padding:8px 14px;border-radius:16px;",
      "  background:rgba(12,10,34,.82);border:1.5px solid var(--fc,#c77dff);color:#fff;",
      "  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);opacity:0;pointer-events:none;transition:.25s}",
      "#fxCap.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}",
      "#fxCap .top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:800}",
      "#fxCap .bd{color:var(--fc,#f9a8d4)}",
      "#fxCap .tt{color:#fff;font-size:13px}",
      "#fxCap .line{margin-top:4px;font-size:12.5px;color:#e9d5ff;line-height:1.45;font-weight:700}",
      "#fxCap .vbtn{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;border-radius:999px;padding:1px 8px;font-size:11px;cursor:pointer;font-family:inherit}"
    ].join("\n");
    document.head.appendChild(st);
    capEl = document.createElement("div");
    capEl.id = "fxCap";
    capEl.innerHTML = '<div class="top"><span class="bd"></span><span class="tt"></span><button class="vbtn" id="fxVoiceBtn">🔇 Voice</button></div><div class="line" id="fxLine"></div>';
    document.body.appendChild(capEl);
    document.getElementById("fxVoiceBtn").onclick = function () {
      voiceOn = !voiceOn;
      this.textContent = voiceOn ? "🔊 Voice On" : "🔇 Voice";
    };
  }

  function speakEn(txt) {
    if (!voiceOn || !("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = "en-US"; u.rate = 1.0;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function showCap(info, color) {
    capTimers.forEach(clearTimeout); capTimers = [];
    var toast = document.getElementById("toast");
    if (toast) toast.classList.remove("show");
    capEl.style.setProperty("--fc", color || "#c77dff");
    capEl.querySelector(".bd").textContent = info.icon + " " + info.badge;
    capEl.querySelector(".tt").textContent = info.title;
    var lineEl = document.getElementById("fxLine");
    lineEl.textContent = info.lines[0] || "";
    capEl.classList.add("show");
    if (info.lines[1]) {
      capTimers.push(setTimeout(function () { lineEl.textContent = info.lines[1]; }, 3400));
    }
    capTimers.push(setTimeout(function () { capEl.classList.remove("show"); }, 7600));
    speakEn(info.title + ". " + info.lines.join(" "));
  }

  FX.impact = function (el) {
    if (!T) return;
    var info = classifyEn(el);
    info.run();
    showCap(info, el.c);
  };
  FX.launch = function () {};

  function init() {
    if (T || !FX.api) return;
    T = FX.api; Q = T.coarse ? 0.6 : 1;
    SPH = new T.Sphere(1, 16, 12); CYL = new T.Cyl(1, 1, 1, 10);
    buildUI();
    requestAnimationFrame(tick);
  }
  FX.ready = init;
  init();
})();
