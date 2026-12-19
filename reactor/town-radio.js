(function (global) {
  "use strict";

  const PASS_KEY = "star_town_radio_code_v2";
  const CARDS_KEY = "star_ai_cards_v1";

  // =========================================================================
  // Shared Call-Card & Passcode Manager (window.StarAiHub)
  // =========================================================================
  function getPasscode() {
    try { return localStorage.getItem(PASS_KEY) || ""; } catch { return ""; }
  }
  function setPasscode(code) {
    try { localStorage.setItem(PASS_KEY, String(code || "").trim()); } catch {}
  }

  function loadCardState() {
    try {
      const raw = localStorage.getItem(CARDS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return { usedCards: Number(p.usedCards || 0), totalCalls: Number(p.totalCalls || 0) };
      }
    } catch {}
    return { usedCards: 0, totalCalls: 0 };
  }

  function saveCardState(st) {
    try { localStorage.setItem(CARDS_KEY, JSON.stringify(st)); } catch {}
  }

  function getCallCardSummary() {
    const st = loadCardState();
    let earnedEnergy = 0;
    try {
      if (global.StarElementsHub && typeof global.StarElementsHub.getSummary === "function") {
        earnedEnergy = global.StarElementsHub.getSummary().totalEnergy || 0;
      }
    } catch {}
    // 1 free welcome trial card + 1 card per earned element energy!
    const totalEarned = 1 + earnedEnergy;
    const available = Math.max(0, totalEarned - st.usedCards);
    return { totalEarned, usedCards: st.usedCards, available, totalCalls: st.totalCalls };
  }

  function consumeCallCard() {
    const sum = getCallCardSummary();
    if (sum.available <= 0) return { ok: false, available: 0 };
    const st = loadCardState();
    st.usedCards += 1;
    st.totalCalls += 1;
    saveCardState(st);
    return { ok: true, available: sum.available - 1 };
  }

  global.StarAiHub = {
    getPasscode,
    setPasscode,
    getCallCardSummary,
    consumeCallCard
  };

  // =========================================================================
  // Floating Walkie-Talkie & Meow Cat Tutor Widget (Auto-mounts if data-persona set)
  // =========================================================================
  const curScript = document.currentScript;
  const persona = curScript ? curScript.getAttribute("data-persona") : "";
  const pageName = curScript ? (curScript.getAttribute("data-page") || "home") : "";
  if (!persona) return; // Allow /radio/ to import StarAiHub without mounting floating button

  const isCat = persona === "meow_cat";
  const themeAccent = isCat ? "#FF7EB6" : "#38BDF8";
  const themeGrad = isCat
    ? "linear-gradient(135deg, #FF7EB6 0%, #FFB86C 100%)"
    : "linear-gradient(135deg, #38BDF8 0%, #818CF8 100%)";

  const QUICK_PROMPTS = isCat
    ? [
        "Hello Meow! Let's talk! 🐱",
        "Ask me about yummy food! 🍎",
        "Ask me about cute animals! 🐶",
        "What's the weather like? ☀️"
      ]
    : pageName === "reactor"
      ? [
          "我刚扔进去的元素为什么发这个光？",
          "为什么铁不能用来核聚变发电？",
          "堆芯超温了控制棒怎么救场？",
          "铀和氢哪个威力更猛？"
        ]
      : pageName === "solar"
        ? [
            "木星的大红斑到底是什么？",
            "如果太阳变成黑洞会怎样？",
            "土星的光环能站上去吗？"
          ]
        : [
            "118号元素鿫(Og)有多厉害？",
            "给我讲一个超酷的化学冷知识！",
            "哪种金属放到水里会爆炸？"
          ];

  const style = document.createElement("style");
  style.textContent = `
    .sai-fab {
      position: fixed;
      right: max(14px, env(safe-area-inset-right));
      bottom: calc(16px + env(safe-area-inset-bottom));
      z-index: 950;
      border: 2px solid rgba(255,255,255,0.45);
      border-radius: 999px;
      padding: 10px 15px;
      background: ${themeGrad};
      color: #0B1222;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
      font-size: 13.5px;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0,0,0,0.35), 0 0 18px ${themeAccent}66;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: transform 0.14s ease;
    }
    .sai-fab:active { transform: scale(0.94); }

    .sai-drawer {
      position: fixed;
      right: max(12px, env(safe-area-inset-right));
      bottom: calc(70px + env(safe-area-inset-bottom));
      width: min(370px, calc(100vw - 24px));
      max-height: min(520px, 74vh);
      background: rgba(12, 19, 36, 0.96);
      border: 1.5px solid ${themeAccent}88;
      border-radius: 22px;
      box-shadow: 0 20px 55px rgba(0,0,0,0.65);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      display: none;
      flex-direction: column;
      overflow: hidden;
      z-index: 960;
      color: #F1F6FF;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
    }
    .sai-drawer.open { display: flex; }

    .sai-head {
      padding: 11px 13px;
      background: rgba(255,255,255,0.05);
      border-bottom: 1px solid rgba(255,255,255,0.1);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .sai-head-title { font-size: 14px; font-weight: 900; display: flex; align-items: center; gap: 6px; }
    .sai-head-acts { display: flex; align-items: center; gap: 6px; }
    .sai-mini-link {
      text-decoration: none;
      font-size: 11px;
      font-weight: 800;
      padding: 4px 9px;
      border-radius: 999px;
      background: ${themeAccent}28;
      border: 1px solid ${themeAccent}88;
      color: #FFF;
    }
    .sai-close {
      border: none;
      background: rgba(255,255,255,0.12);
      color: #FFF;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      font-size: 13px;
      font-weight: 900;
      cursor: pointer;
    }

    .sai-msgs {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .sai-msg {
      max-width: 86%;
      padding: 9px 12px;
      border-radius: 15px;
      font-size: 13.5px;
      line-height: 1.55;
      font-weight: 600;
      word-break: break-word;
    }
    .sai-msg.ai {
      align-self: flex-start;
      background: rgba(30, 44, 78, 0.9);
      border: 1px solid rgba(148, 185, 255, 0.22);
      color: #F1F6FF;
    }
    .sai-msg.user {
      align-self: flex-end;
      background: ${themeGrad};
      color: #0B1222;
      font-weight: 800;
    }
    .sai-speak-btn {
      margin-top: 5px;
      display: inline-block;
      border: none;
      background: rgba(255,255,255,0.14);
      color: #BAE6FD;
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }

    .sai-chips {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding: 6px 10px;
      border-top: 1px solid rgba(255,255,255,0.08);
      -webkit-overflow-scrolling: touch;
    }
    .sai-chip {
      flex: 0 0 auto;
      border: 1px solid ${themeAccent}66;
      background: ${themeAccent}1c;
      color: #E2EEFF;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
      font-family: inherit;
    }

    .sai-input-row {
      display: flex;
      gap: 6px;
      padding: 9px 10px;
      background: rgba(6, 10, 22, 0.85);
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    .sai-input {
      flex: 1;
      border: 1.5px solid rgba(148, 185, 255, 0.28);
      background: rgba(18, 27, 48, 0.92);
      color: #FFF;
      border-radius: 12px;
      padding: 8px 10px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
    }
    .sai-send {
      border: none;
      border-radius: 12px;
      padding: 0 14px;
      background: ${themeGrad};
      color: #0B1222;
      font-weight: 900;
      font-size: 13px;
      cursor: pointer;
      font-family: inherit;
    }
    .sai-send:disabled { opacity: 0.45; }

    .sai-gate {
      padding: 24px 18px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .sai-gate input {
      width: 150px;
      text-align: center;
      letter-spacing: 8px;
      font-size: 22px;
      font-weight: 900;
      padding: 8px 12px;
      border-radius: 14px;
      border: 2px solid ${themeAccent};
      background: #081022;
      color: #FFE58F;
      outline: none;
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.className = "sai-fab";
  fab.innerHTML = isCat ? "🐱 喵呜英语陪练" : "🧑‍🔬 小核对讲机";
  document.body.appendChild(fab);

  const drawer = document.createElement("div");
  drawer.className = "sai-drawer";
  document.body.appendChild(drawer);

  const history = [];
  let busy = false;
  let unlocked = /^\d{4}$/.test(getPasscode());

  function speakReply(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}]/gu, ""));
      u.lang = isCat && /^[A-Za-z0-9\s.,!?'"-]+$/.test(text.slice(0, 18)) ? "en-US" : "zh-CN";
      u.rate = isCat ? 0.96 : 1.05;
      u.pitch = isCat ? 1.25 : 1.12;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function gatherContext() {
    const ctx = { page: pageName };
    try {
      if (global.StarElementsHub) {
        ctx.litCount = global.StarElementsHub.getSummary().litCount;
      }
      if (global.StarReactorLiveState) {
        ctx.mw = global.StarReactorLiveState.mw;
        ctx.temp = global.StarReactorLiveState.temp;
        ctx.lastElement = global.StarReactorLiveState.lastElement;
      }
      if(pageName==="reactor"){
        const mw=parseFloat(document.getElementById("mwVal")?.textContent);
        const temp=parseFloat(document.getElementById("tempVal")?.textContent);
        if(Number.isFinite(mw))ctx.mw=mw;
        if(Number.isFinite(temp))ctx.temp=temp;
      }
    } catch {}
    return ctx;
  }

  function renderDrawer() {
    const titleHtml = isCat ? "🐱 喵呜 · 三上英语小猫玩伴" : "🧑‍🔬 小核 · 星星的科学铁哥们";
    if (!unlocked) {
      drawer.innerHTML = `
        <div class="sai-head">
          <div class="sai-head-title">${titleHtml}</div>
          <button class="sai-close" id="saiCloseBtn">✕</button>
        </div>
        <div class="sai-gate">
          <div style="font-size:40px;">${isCat ? "🐱🔐" : "📻🔐"}</div>
          <div style="font-size:15px;font-weight:900;">请输入星星的 4 位电台暗号</div>
          <div style="font-size:12px;color:#94A8CA;">输对一次本机就自动记住啦！</div>
          <input id="saiCodeIn" type="password" inputmode="numeric" maxlength="4" placeholder="••••" />
          <div id="saiGateMsg" style="font-size:12px;color:#FF8593;min-height:18px;font-weight:800;"></div>
          <button class="sai-send" id="saiUnlockBtn" style="padding:9px 26px;">✨ 开启对讲机</button>
        </div>
      `;
      drawer.querySelector("#saiCloseBtn").onclick = () => drawer.classList.remove("open");
      const inp = drawer.querySelector("#saiCodeIn");
      const tryUnlock = async () => {
        const val = inp.value.trim();
        if (!/^\d{4}$/.test(val)) return;
        try {
          const r = await fetch("/api/town-ai/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ passcode: val })
          });
          const d = await r.json();
          if (d.ok) {
            setPasscode(val);
            unlocked = true;
            renderDrawer();
            return;
          }
          drawer.querySelector("#saiGateMsg").textContent = d.msg || "暗号不对哦，再试一次！";
        } catch {
          drawer.querySelector("#saiGateMsg").textContent = "验证暂时没连上，等一会再试哦。";
        }
      };
      drawer.querySelector("#saiUnlockBtn").onclick = tryUnlock;
      inp.onkeydown = e => { if (e.key === "Enter") tryUnlock(); };
      return;
    }

    if (history.length === 0) {
      history.push({
        role: "model",
        text: isCat
          ? "Meow! Hello, Star! 🐱✨ 我是英语实验室的小猫喵呜～快用三上英语跟我打招呼，或者点下面的小气泡咱们聊两句喵！"
          : "喂喂喂！星星站长收到请回答！🧑‍🔬⚡ 我是小核，刚才看你的核电站超帅啊！有什么化学或核物理脑洞，直接问我！"
      });
    }

    drawer.innerHTML = `
      <div class="sai-head">
        <div class="sai-head-title">${titleHtml}</div>
        <div class="sai-head-acts">
          <a class="sai-mini-link" href="../radio/?persona=${persona}">📞 打真电话</a>
          <button class="sai-close" id="saiCloseBtn">✕</button>
        </div>
      </div>
      <div class="sai-msgs" id="saiMsgs"></div>
      <div class="sai-chips" id="saiChips"></div>
      <div class="sai-input-row">
        <input class="sai-input" id="saiMsgIn" placeholder="${isCat ? "用英文或中文跟喵呜聊..." : "问小核任何科学脑洞..."}" />
        <button class="sai-send" id="saiSendBtn">发送</button>
      </div>
    `;
    drawer.querySelector("#saiCloseBtn").onclick = () => drawer.classList.remove("open");

    const chipsEl = drawer.querySelector("#saiChips");
    QUICK_PROMPTS.forEach(q => {
      const b = document.createElement("button");
      b.className = "sai-chip";
      b.textContent = q;
      b.onclick = () => sendMessage(q);
      chipsEl.appendChild(b);
    });

    const inp = drawer.querySelector("#saiMsgIn");
    drawer.querySelector("#saiSendBtn").onclick = () => sendMessage(inp.value);
    inp.onkeydown = e => { if (e.key === "Enter") sendMessage(inp.value); };
    renderMessages();
  }

  function renderMessages() {
    const box = drawer.querySelector("#saiMsgs");
    if (!box) return;
    box.innerHTML = "";
    history.forEach(m => {
      const div = document.createElement("div");
      div.className = `sai-msg ${m.role === "user" ? "user" : "ai"}`;
      div.textContent = m.text;
      if (m.role === "model") {
        const spk = document.createElement("button");
        spk.className = "sai-speak-btn";
        spk.textContent = "🔊 读出来";
        spk.onclick = () => speakReply(m.text);
        div.appendChild(document.createElement("br"));
        div.appendChild(spk);
      }
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
  }

  async function sendMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text || busy) return;
    const inp = drawer.querySelector("#saiMsgIn");
    const btn = drawer.querySelector("#saiSendBtn");
    if (inp) inp.value = "";

    history.push({ role: "user", text });
    history.push({ role: "model", text: isCat ? "喵呜正在竖耳朵想..." : "滋滋——小核正在翻实验笔记..." });
    busy = true;
    if (btn) btn.disabled = true;
    renderMessages();

    try {
      const res = await fetch("/api/town-ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passcode: getPasscode(),
          persona,
          context: gatherContext(),
          history: history.slice(0, -2),
          message: text
        })
      });
      if(res.status===403){setPasscode("");unlocked=false;history.splice(-2);renderDrawer();return;}
      const data = await res.json();
      history[history.length - 1].text = data.ok ? data.reply : (data.msg || "信号稍微断了一下，再试一次吧！");
    } catch {
      history[history.length - 1].text = "信号断了一下，过一会再呼叫小核吧。";
    } finally {
      busy = false;
      if (btn) btn.disabled = false;
      renderMessages();
    }
  }

  fab.onclick = () => {
    drawer.classList.toggle("open");
    if (drawer.classList.contains("open")) renderDrawer();
  };
})(window);
