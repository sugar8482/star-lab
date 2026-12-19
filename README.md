# 🌟 Star Lab · 星星的奇趣实验室

> **A gift for kids who love chemistry, nuclear power & the cosmos!** ⚛️🚀  
> **送给喜欢化学的小朋友～** ✨

[![Live Demo - English](https://img.shields.io/badge/🌐_Play_English_Edition-GitHub_Pages-6366f1?style=for-the-badge)](https://sugar8482.github.io/star-lab/en/)
[![Live Demo - 中文版](https://img.shields.io/badge/🌐_打开中文版-GitHub_Pages-ec4899?style=for-the-badge)](https://sugar8482.github.io/star-lab/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

An interactive, zero-build, pure-static learning playground that turns **Spelling, Phonics, Chinese Characters & Vocabulary** into a **118-Element Glowing Mechanical Keyboard**, a **3D Nuclear Power Plant & RPG Town**, and an **8-Scale 3D Cosmos Explorer**!

一套把 **118 号元素周期表发光键盘、3D 核电站与星光小镇、8 级星际宇宙探索舱** 和小学英语/语文学习打通的游戏化互动网页——**纯静态零构建，打开即玩，支持中英双语版！**

---

## 🌍 Two Complete Editions / 双语完整版

- **🇬🇧 English Edition (`./en/`)** — Designed for English-speaking kids (ages 7–11):
  - **🐱 Meow Spelling & Phonics Lab (`./en/spelling/`)**: 140+ curated Sight Words, Animals, Space, Chemistry & Spelling Bee words with US/UK voice pronunciation, example sentences, **Word Detective**, and **Phonics Builder** mini-games!
  - **⚛️ 118-Element Glowing Keyboard (`./en/elements/`)**: Unlock all 118 elements with ⭐ Stars, watch Bohr electron shells, fire the Heavy-Ion Particle Collider for UR elements, and upgrade elements to `Lv.3 ★★★`!
  - **☢️ 3D Star Nuclear Power Plant & Starlight Town (`./en/reactor/`)**: Realistic nuclear physics (Hydrogen/Uranium generate power, Boron/Cadmium control rods absorb neutrons to cool 900°C overheats, Iron builds the Steel Sea Bridge!), playable 3D **Chief Star** (virtual joystick / WASD / walkable sea bridge!), and 8 lively town residents with chemical wishes!
  - **🌌 3D Cosmos Explorer (`./en/solar/`)**: Seamless 8-scale cosmic zoom from Earth & ISS to the Milky Way’s Sagittarius A* black hole, Local Group, 93-billion-light-year Observable Universe, and a 3-minute First-Person Rocket Cockpit Tour!
- **🇨🇳 中文原版 (`./`)** — 同步小学三年级上册英语 + 语文生字：
  - **⚛️ 118 元素发光机械键盘 (`./elements/`)**
  - **🐱 喵呜英语单词实验室 (`./english/`)**
  - **✍️ 汉字实验室 2.0 (`./chinese/`)**（统编版三上 8 单元 193 词 + 四大趣味充能游戏 + 1,292 字离线笔顺数据）
  - **🌌 3D 星际宇宙探索舱 (`./solar/`)**
  - **☢️ 3D 星星核电站 & 星光小镇 (`./reactor/`)**（含可操控「🌟 星星厂长」与 8 位小镇身份居民）

---

## ⚡ Dual-Currency Game Economy / 双货币驱动玩法

1. **⭐ Learn New Words ➔ Earn Stars ➔ Unlock & Upgrade 118 Elements**  
   Master a new word cleanly (`3×`) to earn `+1 ⭐ Star` and light up keys on the 118-Element Periodic Keyboard (`Common ⭐1` → `Rare ⭐2` → `Epic ⭐4` → `Legendary ⭐8` → `Collider UR 🌀12`).
2. **⚡ Review & Play Mini-Games ➔ Earn Power ➔ Keep Starlight Town Lit!**  
   Reviewing mastered words or playing Word Detective / Phonics Builder earns `+1 ⚡ Power`. Each fuel drop in the 3D Nuclear Reactor powers Starlight Town for **4 hours**—preventing blackouts and unlocking the Ferris Wheel, Maglev Train, Moon Rocket, and Chemical Fireworks!

---

## 🚀 Quick Start / 本地运行

Zero dependencies, zero build step—serve statically with any HTTP server or enable GitHub Pages on `main`:
```bash
python3 -m http.server 8080
# English Edition: http://localhost:8080/en/
# Chinese Edition: http://localhost:8080/
```

---

## 🙏 Credits & License

- **3D Cosmos Explorer**: Based on [nicks2d/kosmos-3d](https://github.com/nicks2d/kosmos-3d) (© 2026 Nick Aldinger, MIT License), localized & bundled with zero external CDN dependencies.
- **3D Engine**: [Three.js](https://threejs.org/) (MIT License).
- **Chinese Stroke Quiz**: [Hanzi Writer](https://hanziwriter.org/) & [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data).
- Released under the [MIT License](./LICENSE).
