/* 星光小镇 · 可操控星星厂长 & 小镇身份居民系统 (town-residents.js)
 * -------------------------------------------------------------------------
 * 1 位可自由操控主角：🌟 星星厂长（支持虚拟摇杆 / WASD 方向键 / 点击寻路 / 跨海大桥通行）
 * 8 位带专属身份、驻地、外观道具、巡逻路线与电网状态台词的星光小镇居民（与心愿单联动）
 */
(function () {
  "use strict";

  var FX = (window.__TownFX = window.__TownFX || {});
  var RES = (window.__TownResidents = window.__TownResidents || {});
  var T = null;

  var TAU = Math.PI * 2;
  var HERO_RADIUS = 0.52;
  var NPC_RADIUS = 0.48;

  /* ------------------------------------------------------------------ 角色档案库 */
  var HERO_DEF = {
    id: "xingxing",
    name: "Chief Star",
    icon: "🌟",
    role: "Chief Nuclear Engineer · Town Guardian",
    place: "Power Plant & Starlight Town",
    bio: "Young chemistry & nuclear hero! Powers the whole town with chemical elements and patrols across the sea bridge.",
    skin: 0xffdfc4,
    outfit: 0x38bdf8,
    pants: 0x1e3a8a,
    hatType: "hardhat_gold",
    hatColor: 0xfacc15,
    propType: "badge_atom",
    scale: 1.04,
    startX: -24.0,
    startZ: 0.0,
    lines: {
      normal: [
        "Core output is rock steady—Starlight Town is shining bright! ⚡",
        "Should we visit the Ferris wheel or walk across the bridge to inspect the reactor?",
        "Boron control rods standing by—safest power plant in the galaxy!"
      ],
      high: [
        "400 MW reached! Let’s head to the Launchpad for rocket liftoff! 🚀",
        "Full neon skyline! Fireworks and Maglev train at top speed!"
      ],
      blackout: [
        "Blackout! Hard-hat headlamp ON—let’s drop fuel or earn ⚡ in Spelling Lab! 🔦",
        "Don’t worry everyone, Chief Star is rebooting the grid!"
      ],
      hot: [
        "Alert! Core is hot—insert Boron (B) or Cadmium (Cd) control rods! 🧯"
      ]
    }
  };

  var NPC_DEFS = [
    {
      id: "ayu",
      wishResident: "Captain Nova",
      name: "Captain Nova",
      icon: "🚀",
      role: "Space Commander · Star Rocket Captain",
      place: "Northeast · Rocket Launchpad",
      bio: "Commands the Star Moon Rocket. Reach 400 MW on the grid and he’s ready to blast off!",
      skin: 0xf5cfa8,
      outfit: 0xf1f5f9,
      pants: 0xcbd5e1,
      hatType: "astro",
      hatColor: 0x38bdf8,
      propType: "jetpack",
      scale: 1.06,
      waypoints: [[23.2, 25.4], [25.6, 22.8], [22.0, 22.0], [20.5, 25.0]],
      speed: 2.1,
      lines: {
        normal: [
          "Thrusters checked, Chief! Hit 400 MW and we’re cleared for liftoff! 🚀",
          "Last night I spotted Sagittarius A* at the heart of the Milky Way!"
        ],
        high: [
          "400 MW online! Tap Launch to send Star Rocket to the Moon! 🔥",
          "Fusion and fission power are off the charts—countdown ready!"
        ],
        blackout: [
          "Launch control went dark! Drop fuel in the reactor, Chief! 🆘",
          "Waiting for grid power to charge the launch pad…"
        ],
        hot: [
          "I can see the red heat glow from here—insert control rods, Chief!"
        ]
      }
    },
    {
      id: "lele",
      wishResident: "Director Joy",
      name: "Director Joy",
      icon: "🎡",
      role: "Theme Park Director · Fireworks Master",
      place: "South · Ferris Wheel & Carousel Plaza",
      bio: "Loves metal flame tests! Sodium gold, Strontium red, Barium green, Copper emerald!",
      skin: 0xffdfc4,
      outfit: 0xec4899,
      pants: 0x6d28d9,
      hatType: "tophat",
      hatColor: 0xa855f7,
      propType: "balloon",
      scale: 1.02,
      waypoints: [[6.5, 14.5], [0.0, 17.5], [-6.5, 14.5], [0.0, 11.8]],
      speed: 2.3,
      lines: {
        normal: [
          "Welcome to the park, Chief! 150 MW powers the Ferris wheel and carousel! 🎡",
          "Fun fact: Strontium (Sr) makes fireworks crimson red, and Barium (Ba) makes them green!"
        ],
        high: [
          "So magical! Full-speed Ferris wheel and chemical fireworks! 🎆",
          "Free unlimited carousel rides for Chief Star!"
        ],
        blackout: [
          "Oh no, blackout! The Ferris wheel stopped in the dark… 🌑",
          "Once power is back, we’re throwing the biggest firework show ever!"
        ],
        hot: [
          "Reactor is getting toasty—cool it down safely, Chief!"
        ]
      }
    },
    {
      id: "doudou",
      wishResident: "Dr. Spark",
      name: "Dr. Spark",
      icon: "🔬",
      role: "Science Hall Curator · Chief Chemist",
      place: "Southeast · Science Hall & Maker Towers",
      bio: "Carries a glowing flask everywhere and knows the secret personality of all 118 elements.",
      skin: 0xfde2c8,
      outfit: 0xf8fafc,
      pants: 0x334155,
      hatType: "hair_prof",
      hatColor: 0xe2e8f0,
      propType: "flask",
      scale: 1.0,
      waypoints: [[9.5, -7.2], [14.8, -7.5], [16.5, -17.5], [8.8, -14.8]],
      speed: 1.85,
      lines: {
        normal: [
          "Hello Chief! Iron (Fe) is the final stop of star fusion, so it gives 0 MW! 🧪",
          "Boron (B) and Cadmium (Cd) gobble up neutrons—real nuclear reactor brakes!"
        ],
        high: [
          "The Science Hall particle collider is humming at max power! ⚛️",
          "Look at those neon lights—every noble gas glows its own signature color!"
        ],
        blackout: [
          "Science Hall power is out—chip experiments on hold until you restart the grid! 🔋",
          "Good thing my flask has a tiny bit of glowing Phosphorus!"
        ],
        hot: [
          "Core overheat! Drop Boron (B) or Cadmium (Cd) rods to absorb neutrons!"
        ]
      }
    },
    {
      id: "tangtang",
      wishResident: "Chef Sugar",
      name: "Chef Sugar",
      icon: "🍰",
      role: "Starlight Bakery & Neon Burger Chef",
      place: "South Ring Avenue · Food Street",
      bio: "Crafts -196 °C liquid-nitrogen gelato under blazing orange Neon signs!",
      skin: 0xffe4d0,
      outfit: 0xfb7185,
      pants: 0x4c1d95,
      hatType: "chef",
      hatColor: 0xffffff,
      propType: "cake",
      scale: 0.98,
      waypoints: [[-8.0, 23.8], [0.0, 24.2], [8.5, 23.6], [0.0, 23.5]],
      speed: 2.0,
      lines: {
        normal: [
          "Great work, Chief! Try my fresh liquid-nitrogen strawberry gelato! 🍦",
          "Our glowing orange signs are filled with element #10, Neon gas!"
        ],
        high: [
          "Food Street is sparkling bright—free burgers and fries for everyone! 🍔",
          "Gold, Silver, and Copper are champion conductors!"
        ],
        blackout: [
          "The oven shut off and the gelato is melting—help us, Chief! 🕯️",
          "First hot cheeseburger goes straight to Chief Star once power returns!"
        ],
        hot: [
          "Need to borrow my liquid Nitrogen tank to chill the reactor? ❄️"
        ]
      }
    },
    {
      id: "xiaoxing",
      wishResident: "Sunny",
      name: "Sunny",
      icon: "👧",
      role: "Star Academy Class Captain · Best Buddy",
      place: "Northwest · Star Academy & Track",
      bio: "Practices Spelling Bee every day and thinks running a nuclear town is the coolest job ever!",
      skin: 0xffe2c6,
      outfit: 0xfbbf24,
      pants: 0x2563eb,
      hatType: "twintails",
      hatColor: 0x27272a,
      propType: "schoolbag",
      scale: 0.88,
      waypoints: [[-8.2, -9.2], [-10.5, -20.5], [-20.5, -18.5], [-19.5, -9.5]],
      speed: 2.6,
      lines: {
        normal: [
          "Hi Chief! I just mastered a new word in Spelling Lab and earned +1 ⭐ Star!",
          "Playing Word Detective and Phonics Builder earns ⚡ Power super fast!"
        ],
        high: [
          "Whoa! The glowing school track and clock tower are all lit up! 🏫✨",
          "Our whole class is watching the colorful power pulses from the window!"
        ],
        blackout: [
          "Can’t see the chalkboard in the dark! Go earn ⚡ in Spelling Lab! 📚",
          "Just a few quick word reviews and the lights will be right back on!"
        ],
        hot: [
          "Look Chief! The reactor temp gauge turned red—hit Cool!"
        ]
      }
    },
    {
      id: "tiedan",
      wishResident: "Conductor Bolt",
      name: "Conductor Bolt",
      icon: "🚆",
      role: "Maglev Express Chief Conductor",
      place: "West Gate · Maglev Station & Bridge",
      bio: "Keeps the elevated Maglev train and Steel Sea Bridge running smoothly at 250 MW!",
      skin: 0xf1c29b,
      outfit: 0x1d4ed8,
      pants: 0x0f172a,
      hatType: "cap_conductor",
      hatColor: 0x1e3a8a,
      propType: "baton",
      scale: 1.05,
      waypoints: [[-24.2, -8.5], [-24.0, 0.0], [-24.2, 8.5], [-33.0, 0.5]],
      speed: 2.15,
      lines: {
        normal: [
          "Hello Chief! 250 MW runs the Maglev—head west across the bridge to reach the plant! 🌉",
          "Iron (#26) built our sea bridge and Copper (#29) powers our rails!"
        ],
        high: [
          "250 MW achieved! Look up—the 4-car Maglev is gliding at top speed! 🚄",
          "Superconducting grid is rock solid—100% on time!"
        ],
        blackout: [
          "Grid down—the Maglev train stopped on the skyway! 🚨",
          "Passengers are cheering for you to relight the reactor!"
        ],
        hot: [
          "Dispatch received a high-temp alert—cool down the core, Chief!"
        ]
      }
    },
    {
      id: "dazhuang",
      wishResident: "",
      name: "Chief Shield",
      icon: "👷",
      role: "Nuclear Safety Officer · Dome Inspector",
      place: "Nuclear Island · Unit 1 & Unit 2 Domes",
      bio: "Watches over both armored containment domes and cooling towers 24/7.",
      skin: 0xebb990,
      outfit: 0xf97316,
      pants: 0x1f2937,
      hatType: "hardhat",
      hatColor: 0xfef08a,
      propType: "wrench",
      scale: 1.06,
      waypoints: [[-66.5, 1.5], [-71.0, 9.2], [-83.5, 10.5], [-71.5, -3.5]],
      speed: 2.0,
      lines: {
        normal: [
          "Salute, Chief! Unit 1 and Unit 2 containment domes are 100% secure! 🫡",
          "Golden rule: Light atoms fuse, heavy atoms split, Boron/Cadmium brake, Lead shields!"
        ],
        high: [
          "Transmission towers at full load—sending clean power to Starlight Town! ⚡",
          "Look at that clean white water vapor rising from the cooling towers!"
        ],
        blackout: [
          "Core fuel depleted—standing by for your next element drop, Chief! ☢️",
          "All containment valves are safely locked during the outage!"
        ],
        hot: [
          "EMERGENCY! Core temp critical—insert B / Cd control rods or flush water! 🚨"
        ]
      }
    },
    {
      id: "wangcai",
      wishResident: "",
      name: "Sparky Robo-Dog",
      icon: "🐕",
      role: "Central Fountain Robo-Pup",
      place: "Town Center · Pearl Tower Fountain",
      bio: "Built by Dr. Spark from Titanium and Lithium batteries—wags its glowing tail whenever you walk near!",
      isDog: true,
      outfit: 0xf59e0b,
      pants: 0xf8fafc,
      hatColor: 0x38bdf8,
      scale: 0.95,
      waypoints: [[9.8, 0.0], [0.0, 9.8], [-9.8, 0.0], [0.0, -9.8]],
      speed: 3.1,
      lines: {
        normal: [
          "Woof! ⚛️ Chief Star detected! Fountain plaza all clear—tail wagging! 🐾",
          "Arf! My element #3 Lithium battery lets me patrol all day long!"
        ],
        high: [
          "WOOF!! The musical fountain and Pearl Tower are glowing! ✨🐶"
        ],
        blackout: [
          "Arf… fountain paused in the dark, keeping my chest night-light on! 💡"
        ],
        hot: [
          "BARK BARK! (Heat sensor alert: reactor island is super hot!) 🚨"
        ]
      }
    }
  ];

  /* ------------------------------------------------------------------ 内部状态 */
  var hero = null;
  var npcs = [];
  var allActors = [];
  var colliders = [];

  var controlling = false;
  var selectedActor = null;
  var keys = {};
  var joy = { active: false, id: null, dx: 0, dy: 0, ox: 0, oy: 0 };
  var walkTarget = null; // 地面点击寻路目标 { x, z, actor }

  // 相机跟随平滑向量
  var camOffset = null;
  var tmpV1 = null, tmpV2 = null, projV = null;

  // DOM 元素
  var labelLayer = null;
  var joyWrap = null, joyKnob = null;
  var actionWrap = null;
  var profileCard = null;
  var ctrlChip = null;

  /* ------------------------------------------------------------------ 地形与碰撞（含跨海拱桥！） */
  function groundHeightAt(x, z) {
    // 跨海拱桥：x 从 -61.5 到 -49.2，桥面宽 z ∈ [-1.8, 1.8]，拱高 0.25 + 1.6*sin(pi*c) + 半厚 0.2
    if (x >= -63.0 && x <= -47.8 && Math.abs(z) <= 1.85) {
      if (x < -61.5) {
        var kL = (x - (-63.0)) / 1.5;
        return 0.03 + kL * 0.42;
      }
      if (x > -49.2) {
        var kR = (-47.8 - x) / 1.4;
        return 0.03 + kR * 0.42;
      }
      var c = (x - (-61.5)) / (-49.2 - (-61.5));
      return 0.45 + 1.6 * Math.sin(Math.PI * c);
    }
    return 0.03;
  }

  function clampToWalkableWorld(pos) {
    var x = pos.x, z = pos.z;
    // 1. 跨海大桥走廊 (-63.5 <= x <= -47.5 且 |z| <= 2.4 时吸附在桥面栏杆内)
    var rTown = Math.hypot(x, z);
    var rPlant = Math.hypot(x + 80, z);
    var inTown = rTown <= 48.0;
    var inPlant = rPlant <= 16.6;
    var inBridgeX = x >= -63.6 && x <= -47.4;

    if (inBridgeX && Math.abs(z) <= 1.55) {
      // 在桥面上完全畅通！
      pos.x = x;
      pos.z = z;
      return;
    }
    if (inTown || inPlant) {
      return;
    }
    // 若在桥区间但超出桥栏杆 z > 1.55，优先限制在桥栏杆内（如果刚刚从桥上走偏）
    if (x > -62.2 && x < -48.6 && Math.abs(z) < 4.5) {
      pos.z = Math.max(-1.52, Math.min(1.52, z));
      return;
    }
    // 否则按最近岛屿圆形边界平滑滑行（并在桥口留出豁口）
    if (x < -55.5) {
      // 核电站岛 (-80, 0), 半径 16.6
      if (x > -64.5 && Math.abs(z) <= 1.55) return;
      var dxP = x + 80, dP = Math.hypot(dxP, z) || 1;
      if (dP > 16.6) {
        pos.x = -80 + (dxP / dP) * 16.6;
        pos.z = (z / dP) * 16.6;
      }
    } else {
      // 星光小镇主岛 (0, 0), 半径 48.0
      if (x < -47.0 && Math.abs(z) <= 1.55) return;
      var dT = rTown || 1;
      if (dT > 48.0) {
        pos.x = (x / dT) * 48.0;
        pos.z = (z / dT) * 48.0;
      }
    }
  }

  function buildColliders() {
    colliders = [];
    var raw = (T && T.obstacles) || [];
    for (var i = 0; i < raw.length; i++) {
      var o = raw[i];
      // 跳过核电站整岛种树排除圈 (-80, 0, r=19)，改为精细建筑碰撞圈
      if (Math.abs(o.x + 80) < 1 && o.r >= 18) continue;
      colliders.push({ x: o.x, z: o.z, r: o.r });
    }
    // 核电站岛精细建筑碰撞圈（与刚修好的二号安全壳精确对齐）
    colliders.push(
      { x: -77.0, z: 3.0, r: 6.75 },   // 一号主安全壳
      { x: -80.8, z: 12.6, r: 3.15 },  // 二号安全壳
      { x: -76.0, z: 12.2, r: 2.15 },  // 二号副控厂房
      { x: -88.0, z: -6.0, r: 4.85 },  // 一号冷却塔
      { x: -89.5, z: 5.5, r: 4.85 },   // 二号冷却塔
      { x: -76.5, z: -8.0, r: 2.85 },  // 汽轮机厂房西段
      { x: -71.5, z: -9.0, r: 2.85 },  // 汽轮机厂房东段
      { x: -46.5, z: 3.4, r: 0.55 },   // 星光小镇拱门柱
      { x: -46.5, z: -3.4, r: 0.55 }
    );
  }

  function resolveObstacles(pos, radius, ignoreActor) {
    clampToWalkableWorld(pos);
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < colliders.length; i++) {
        var c = colliders[i];
        var dx = pos.x - c.x, dz = pos.z - c.z;
        var minR = c.r + radius;
        if (Math.abs(dx) > minR || Math.abs(dz) > minR) continue;
        var d = Math.hypot(dx, dz);
        if (d < minR) {
          if (d < 0.001) { dx = 1; dz = 0; d = 1; }
          pos.x = c.x + (dx / d) * minR;
          pos.z = c.z + (dz / d) * minR;
        }
      }
      // 角色之间轻柔推开，不叠罗汉
      for (var j = 0; j < allActors.length; j++) {
        var other = allActors[j];
        if (other === ignoreActor) continue;
        var ax = pos.x - other.pos.x, az = pos.z - other.pos.z;
        var mr = radius + (other.isHero ? HERO_RADIUS : NPC_RADIUS) * 0.85;
        if (Math.abs(ax) > mr || Math.abs(az) > mr) continue;
        var ad = Math.hypot(ax, az);
        if (ad < mr && ad > 0.001) {
          pos.x = other.pos.x + (ax / ad) * mr;
          pos.z = other.pos.z + (az / ad) * mr;
        }
      }
      clampToWalkableWorld(pos);
    }
    pos.y = groundHeightAt(pos.x, pos.z);
  }

  /* ------------------------------------------------------------------ 3D Q版小人与小机器狗建模 */
  function matStd(hex, rough, metal, extra) {
    return T.Standard ? T.Standard(hex, rough == null ? 0.48 : rough, metal == null ? 0.05 : metal, extra || {}) : new T.Basic({ color: hex });
  }
  function matGlow(hex, mult) {
    var c = new T.Color(hex);
    if (mult) c.multiplyScalar(mult);
    return new T.Basic({ color: c, toneMapped: false });
  }
  function addMesh(geo, mat, x, y, z, parent, cast) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = cast !== false;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function buildDogModel(def) {
    var root = new T.Group();
    var bodyG = new T.Group();
    root.add(bodyG);

    var mWhite = matStd(def.pants, 0.35, 0.2);
    var mOrange = matStd(def.outfit, 0.4, 0.15);
    var mDark = matStd(0x1e293b, 0.3, 0.4);
    var mCyan = matGlow(def.hatColor, 2.0);

    // 圆润身体与胸口锂电发光环
    var torso = addMesh(new T.Capsule(0.24, 0.42, 6, 14), mWhite, 0, 0.48, 0, bodyG);
    torso.rotation.x = Math.PI / 2;
    var saddle = addMesh(new T.Cyl(0.25, 0.25, 0.26, 16), mOrange, 0, 0.5, -0.02, bodyG);
    saddle.rotation.x = Math.PI / 2;
    addMesh(new T.Sphere(0.08, 12, 10), mCyan, 0, 0.48, 0.38, bodyG, false);

    // 脑袋 + 电子双眼 + 竖耳朵
    var head = new T.Group();
    head.position.set(0, 0.78, 0.34);
    bodyG.add(head);
    addMesh(new T.Sphere(0.24, 18, 14), mWhite, 0, 0, 0, head);
    addMesh(new T.Sphere(0.11, 12, 10), mOrange, 0, -0.03, 0.2, head);
    addMesh(new T.Sphere(0.045, 10, 8), mDark, 0, 0.01, 0.29, head, false);
    addMesh(new T.Sphere(0.042, 10, 8), mCyan, -0.09, 0.06, 0.21, head, false);
    addMesh(new T.Sphere(0.042, 10, 8), mCyan, 0.09, 0.06, 0.21, head, false);
    var earL = addMesh(new T.Cone(0.08, 0.22, 10), mOrange, -0.14, 0.25, -0.02, head);
    earL.rotation.z = 0.25;
    var earR = addMesh(new T.Cone(0.08, 0.22, 10), mOrange, 0.14, 0.25, -0.02, head);
    earR.rotation.z = -0.25;

    // 四条小短腿
    var legs = [];
    [[-0.14, 0.22], [0.14, 0.22], [-0.14, -0.22], [0.14, -0.22]].forEach(function (p) {
      var lg = new T.Group();
      lg.position.set(p[0], 0.3, p[1]);
      bodyG.add(lg);
      addMesh(new T.Capsule(0.06, 0.18, 4, 8), mDark, 0, -0.12, 0, lg);
      legs.push(lg);
    });

    // 发光摇摆小尾巴
    var tail = new T.Group();
    tail.position.set(0, 0.62, -0.34);
    bodyG.add(tail);
    addMesh(new T.Cyl(0.03, 0.04, 0.24, 8), mOrange, 0, 0.12, -0.06, tail).rotation.x = -0.5;
    addMesh(new T.Sphere(0.065, 10, 8), mCyan, 0, 0.24, -0.12, tail, false);

    root.scale.setScalar(def.scale || 1);
    return { root: root, bodyG: bodyG, head: head, legs: legs, tail: tail, isDog: true };
  }

  function buildChibiModel(def, isHero) {
    if (def.isDog) return buildDogModel(def);

    var root = new T.Group();
    var bodyG = new T.Group();
    root.add(bodyG);

    var mSkin = matStd(def.skin || 0xffdfc4, 0.55, 0.02);
    var mOutfit = matStd(def.outfit || 0x38bdf8, 0.45, 0.08);
    var mPants = matStd(def.pants || 0x1e3a8a, 0.6, 0.05);
    var mShoe = matStd(0x1e293b, 0.5, 0.1);
    var mEye = matStd(0x0f172a, 0.2, 0.2);
    var mBlush = new T.Basic({ color: 0xff8fab });

    // 双腿
    var legL = new T.Group(), legR = new T.Group();
    legL.position.set(-0.14, 0.44, 0);
    legR.position.set(0.14, 0.44, 0);
    bodyG.add(legL, legR);
    addMesh(new T.Capsule(0.085, 0.22, 5, 10), mPants, 0, -0.18, 0, legL);
    addMesh(new T.Capsule(0.085, 0.22, 5, 10), mPants, 0, -0.18, 0, legR);
    addMesh(new T.Box(0.16, 0.1, 0.23), mShoe, 0, -0.37, 0.03, legL);
    addMesh(new T.Box(0.16, 0.1, 0.23), mShoe, 0, -0.37, 0.03, legR);

    // 圆润上衣躯干
    addMesh(new T.Cyl(0.24, 0.3, 0.54, 20), mOutfit, 0, 0.68, 0, bodyG);
    // 领口白色小装饰
    addMesh(new T.Torus(0.18, 0.04, 8, 20), matStd(0xffffff, 0.4, 0.05), 0, 0.94, 0, bodyG, false).rotation.x = Math.PI / 2;

    // 双臂
    var armL = new T.Group(), armR = new T.Group();
    armL.position.set(-0.31, 0.88, 0);
    armR.position.set(0.31, 0.88, 0);
    bodyG.add(armL, armR);
    addMesh(new T.Capsule(0.07, 0.24, 5, 10), mOutfit, 0, -0.16, 0, armL);
    addMesh(new T.Capsule(0.07, 0.24, 5, 10), mOutfit, 0, -0.16, 0, armR);
    addMesh(new T.Sphere(0.075, 10, 8), mSkin, 0, -0.33, 0, armL, false);
    addMesh(new T.Sphere(0.075, 10, 8), mSkin, 0, -0.33, 0, armR, false);

    // Q版大脑袋 + 眼睛 + 腮红
    var head = new T.Group();
    head.position.set(0, 1.26, 0);
    bodyG.add(head);
    addMesh(new T.Sphere(0.31, 24, 18), mSkin, 0, 0, 0, head);
    // 灵动黑眼睛 + 高光点
    addMesh(new T.Sphere(0.045, 10, 8), mEye, -0.11, 0.02, 0.28, head, false);
    addMesh(new T.Sphere(0.045, 10, 8), mEye, 0.11, 0.02, 0.28, head, false);
    addMesh(new T.Sphere(0.016, 8, 6), matGlow(0xffffff, 1.5), -0.095, 0.038, 0.318, head, false);
    addMesh(new T.Sphere(0.016, 8, 6), matGlow(0xffffff, 1.5), 0.125, 0.038, 0.318, head, false);
    // 粉红小腮红
    addMesh(new T.Sphere(0.036, 8, 6), mBlush, -0.18, -0.05, 0.25, head, false).scale.set(1.2, 0.7, 0.5);
    addMesh(new T.Sphere(0.036, 8, 6), mBlush, 0.18, -0.05, 0.25, head, false).scale.set(1.2, 0.7, 0.5);

    // 专属帽子 / 发型
    var mHat = matStd(def.hatColor || 0xfacc15, 0.32, 0.18);
    var headlamp = null;
    if (def.hatType === "hardhat_gold" || def.hatType === "hardhat") {
      // 核电厂长/工程师安全帽
      addMesh(new T.Sphere(0.33, 24, 14, 0, TAU, 0, Math.PI * 0.54), mHat, 0, 0.04, 0, head);
      var brim = addMesh(new T.Cyl(0.38, 0.39, 0.04, 24), mHat, 0, 0.05, 0.03, head);
      brim.scale.set(0.95, 1, 1.08);
      addMesh(new T.Box(0.08, 0.12, 0.34), mHat, 0, 0.25, 0, head, false);
      // 厂长安全帽前方的发光探照头灯
      addMesh(new T.Cyl(0.06, 0.06, 0.06, 14), matGlow(0xfef08a, 2.4), 0, 0.17, 0.31, head, false).rotation.x = Math.PI / 2;
      if (isHero && T.PointLight) {
        headlamp = new T.PointLight(0xfff3c4, 0, 18, 1.4);
        headlamp.position.set(0, 0.22, 0.6);
        head.add(headlamp);
      }
    } else if (def.hatType === "astro") {
      // 宇航员透明感蓝面罩头盔
      addMesh(new T.Sphere(0.35, 24, 18), matStd(0xffffff, 0.25, 0.2), 0, 0.02, -0.02, head);
      addMesh(new T.Sphere(0.27, 20, 14), matStd(0x0284c7, 0.15, 0.7), 0, 0.03, 0.11, head, false);
    } else if (def.hatType === "tophat") {
      // 游乐园园长魔术高礼帽
      addMesh(new T.Cyl(0.42, 0.42, 0.04, 24), mHat, 0, 0.22, 0, head);
      addMesh(new T.Cyl(0.26, 0.24, 0.36, 24), mHat, 0, 0.41, 0, head);
      addMesh(new T.Cyl(0.255, 0.25, 0.07, 24), matGlow(0xfde047, 1.4), 0, 0.27, 0, head, false);
    } else if (def.hatType === "chef") {
      // 甜品店长高厨师帽
      addMesh(new T.Cyl(0.27, 0.26, 0.18, 20), mHat, 0, 0.28, 0, head);
      addMesh(new T.Sphere(0.31, 20, 14), mHat, 0, 0.45, 0, head);
    } else if (def.hatType === "hair_prof") {
      // 豆豆博士蓬松白发 + 眼镜框
      addMesh(new T.Sphere(0.32, 18, 14, 0, TAU, 0, Math.PI * 0.6), mHat, 0, 0.05, -0.03, head);
      addMesh(new T.Sphere(0.14, 12, 10), mHat, -0.28, 0.06, -0.02, head, false);
      addMesh(new T.Sphere(0.14, 12, 10), mHat, 0.28, 0.06, -0.02, head, false);
      addMesh(new T.Torus(0.075, 0.015, 6, 16), mEye, -0.11, 0.02, 0.29, head, false);
      addMesh(new T.Torus(0.075, 0.015, 6, 16), mEye, 0.11, 0.02, 0.29, head, false);
    } else if (def.hatType === "twintails") {
      // 小星星同学双马尾 + 红领巾
      addMesh(new T.Sphere(0.325, 20, 14, 0, TAU, 0, Math.PI * 0.55), mHat, 0, 0.05, -0.02, head);
      addMesh(new T.Sphere(0.12, 12, 10), mHat, -0.33, 0.04, -0.05, head, false);
      addMesh(new T.Sphere(0.12, 12, 10), mHat, 0.33, 0.04, -0.05, head, false);
      addMesh(new T.Cone(0.14, 0.24, 8), matStd(0xef4444, 0.5, 0), 0, 0.85, 0.22, bodyG, false).rotation.x = Math.PI;
    } else if (def.hatType === "cap_conductor") {
      // 列车长大盖帽
      addMesh(new T.Cyl(0.32, 0.28, 0.16, 22), mHat, 0, 0.27, 0, head);
      addMesh(new T.Cyl(0.34, 0.34, 0.03, 20), matStd(0x0f172a, 0.3, 0.3), 0, 0.2, 0.08, head);
      addMesh(new T.Sphere(0.045, 10, 8), matGlow(0xfacc15, 1.8), 0, 0.28, 0.3, head, false);
    }

    // 专属手持/背负身份小道具
    var prop = null;
    if (def.propType === "badge_atom") {
      // 星星厂长科技小背包 + 胸前发光原子徽章
      addMesh(new T.Box(0.34, 0.36, 0.18), matStd(0xf59e0b, 0.4, 0.2), 0, 0.72, -0.26, bodyG);
      prop = addMesh(new T.Sphere(0.075, 12, 10), matGlow(0x7dd3fc, 2.5), 0, 0.78, 0.26, bodyG, false);
    } else if (def.propType === "jetpack") {
      addMesh(new T.Cyl(0.09, 0.09, 0.4, 12), matStd(0xf97316, 0.4, 0.3), -0.11, 0.72, -0.27, bodyG);
      addMesh(new T.Cyl(0.09, 0.09, 0.4, 12), matStd(0xf97316, 0.4, 0.3), 0.11, 0.72, -0.27, bodyG);
    } else if (def.propType === "balloon") {
      // 发光彩色气球挂在右手上
      var bg = new T.Group();
      bg.position.set(0, -0.32, 0.05);
      armR.add(bg);
      addMesh(new T.Cyl(0.012, 0.012, 0.95, 6), matStd(0xffffff, 0.5, 0), 0, 0.48, 0, bg, false);
      prop = addMesh(new T.Sphere(0.24, 16, 12), matGlow(0xff6bd6, 1.7), 0, 1.05, 0, bg, false);
    } else if (def.propType === "flask") {
      // 发光实验烧瓶
      var fg = new T.Group();
      fg.position.set(0, -0.32, 0.12);
      armR.add(fg);
      prop = addMesh(new T.Cone(0.13, 0.24, 14), matGlow(0x34d399, 2.1), 0, 0.05, 0, fg, false);
      addMesh(new T.Cyl(0.04, 0.04, 0.12, 10), matStd(0xe2e8f0, 0.2, 0.3), 0, 0.18, 0, fg, false);
    } else if (def.propType === "cake") {
      var cg = new T.Group();
      cg.position.set(0, -0.3, 0.14);
      armR.add(cg);
      addMesh(new T.Cyl(0.14, 0.14, 0.03, 14), matStd(0xffffff, 0.3, 0.1), 0, 0, 0, cg, false);
      addMesh(new T.Cyl(0.1, 0.1, 0.11, 14), matStd(0xfda4af, 0.4, 0), 0, 0.07, 0, cg, false);
      addMesh(new T.Sphere(0.035, 8, 6), matGlow(0xef4444, 1.6), 0, 0.14, 0, cg, false);
    } else if (def.propType === "schoolbag") {
      addMesh(new T.Box(0.32, 0.34, 0.18), matStd(0xf472b6, 0.45, 0.05), 0, 0.7, -0.24, bodyG);
    } else if (def.propType === "baton") {
      prop = addMesh(new T.Cyl(0.028, 0.028, 0.38, 8), matGlow(0x38bdf8, 2.2), 0, -0.34, 0.16, armR, false);
      prop.rotation.x = Math.PI / 3;
    } else if (def.propType === "wrench") {
      var wg = addMesh(new T.Box(0.05, 0.34, 0.08), matStd(0x94a3b8, 0.3, 0.8), 0, -0.34, 0.14, armR, false);
      wg.rotation.x = Math.PI / 3;
    }

    // 星星厂长脚下专属金色导航光圈 + 朝向小三角
    var heroRing = null;
    if (isHero) {
      heroRing = new T.Group();
      heroRing.position.y = 0.05;
      root.add(heroRing);
      var ringM = addMesh(new T.Torus(0.54, 0.035, 8, 36), matGlow(0xfacc15, 2.2), 0, 0, 0, heroRing, false);
      ringM.rotation.x = Math.PI / 2;
      var arrow = addMesh(new T.Cone(0.11, 0.22, 3), matGlow(0xfef08a, 2.5), 0, 0.02, 0.68, heroRing, false);
      arrow.rotation.x = Math.PI / 2;
    }

    root.scale.setScalar(def.scale || 1);
    return {
      root: root,
      bodyG: bodyG,
      head: head,
      legL: legL,
      legR: legR,
      armL: armL,
      armR: armR,
      prop: prop,
      heroRing: heroRing,
      headlamp: headlamp,
      isDog: false
    };
  }

  /* ------------------------------------------------------------------ 角色状态与行为 */
  function createActor(def, isHero) {
    var model = buildChibiModel(def, isHero);
    var sx = isHero ? def.startX : def.waypoints[0][0];
    var sz = isHero ? def.startZ : def.waypoints[0][1];
    var pos = new T.Vec(sx, groundHeightAt(sx, sz), sz);
    model.root.position.copy(pos);
    T.scene.add(model.root);

    var actor = {
      id: def.id,
      def: def,
      isHero: !!isHero,
      model: model,
      pos: pos,
      yaw: isHero ? Math.PI * 0.5 : Math.random() * TAU,
      walkPhase: Math.random() * TAU,
      moving: false,
      speed: 0,
      jumpY: 0,
      jumpV: 0,
      waveTimer: 0,
      wpIdx: isHero ? 0 : 1 % def.waypoints.length,
      pauseTimer: isHero ? 2.5 : Math.random() * 2.5,
      bubbleText: "",
      bubbleUntil: 0,
      greetCooldown: 0,
      hasWish: false,
      labelEl: null,
      bubbleEl: null,
      wishBadgeEl: null
    };
    resolveObstacles(actor.pos, isHero ? HERO_RADIUS : NPC_RADIUS, actor);
    model.root.position.copy(actor.pos);
    return actor;
  }

  function pickLineForActor(actor) {
    var hub = window.StarElementsHub;
    var social = hub && hub.getTownSocialState ? hub.getTownSocialState() : null;
    var live = T.getState ? T.getState() : { mw: 0, temp: 28 };

    // 如果该居民正好是当前心愿单的发信人，直接亲口向星星厂长说出心愿！
    if (!actor.isHero && social && social.wish && actor.def.wishResident && social.wish.resident === actor.def.wishResident) {
      return "💌 " + social.wish.text + "（" + (social.wish.hint || "") + "）";
    }
    var bucket = "normal";
    if (live.temp >= 700 && actor.def.lines.hot && actor.def.lines.hot.length) bucket = "hot";
    else if (social && social.isBlackout && actor.def.lines.blackout && actor.def.lines.blackout.length) bucket = "blackout";
    else if (live.mw >= 250 && actor.def.lines.high && actor.def.lines.high.length) bucket = "high";

    var arr = actor.def.lines[bucket] || actor.def.lines.normal;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function sayBubble(actor, customText, durMs) {
    actor.bubbleText = customText || pickLineForActor(actor);
    actor.bubbleUntil = performance.now() + (durMs || 5200);
    actor.waveTimer = 1.6;
    if (actor.jumpY <= 0.01) actor.jumpV = 4.2;
    if (actor.bubbleEl) {
      actor.bubbleEl.textContent = actor.bubbleText;
      actor.bubbleEl.classList.add("on");
    }
  }

  /* ------------------------------------------------------------------ 界面 UI（顶栏按钮、虚拟摇杆、头顶名牌、居民档案卡） */
  function injectStyles() {
    var st = document.createElement("style");
    st.textContent = [
      "#resLabels{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:4}",
      ".r-tag{position:absolute;left:0;top:0;transform:translate(-50%,-100%);pointer-events:auto;cursor:pointer;",
      "  display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;",
      "  background:rgba(15,12,38,.72);border:1px solid rgba(255,255,255,.22);color:#f8f5ff;",
      "  font-size:11px;font-weight:800;white-space:nowrap;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);",
      "  box-shadow:0 4px 12px rgba(0,0,0,.35);transition:opacity .2s}",
      ".r-tag.hero{background:linear-gradient(90deg,rgba(250,204,21,.88),rgba(245,158,11,.88));color:#1e1b4b;border-color:#fef08a;box-shadow:0 0 14px rgba(250,204,21,.55)}",
      ".r-tag .wbadge{background:#ec4899;color:#fff;border-radius:999px;padding:0 5px;font-size:10px;animation:rBounce .9s infinite alternate}",
      "@keyframes rBounce{from{transform:translateY(0)}to{transform:translateY(-3px)}}",
      ".r-bub{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%) scale(.92);opacity:0;pointer-events:none;",
      "  width:max-content;max-width:210px;white-space:normal;text-align:left;line-height:1.42;",
      "  padding:7px 10px;border-radius:13px;background:rgba(255,255,255,.95);color:#1e1b4b;font-size:11.5px;font-weight:700;",
      "  box-shadow:0 8px 24px rgba(0,0,0,.4);border:1.5px solid #c084fc;transition:opacity .22s,transform .22s}",
      ".r-bub.on{opacity:1;transform:translateX(-50%) scale(1)}",
      ".r-bub::after{content:'';position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:rgba(255,255,255,.95)}",

      /* 虚拟摇杆与动作按钮（操控星星模式专用） */
      "#heroJoy{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:calc(214px + env(safe-area-inset-bottom));",
      "  width:108px;height:108px;border-radius:50%;background:radial-gradient(circle,rgba(56,189,248,.18),rgba(15,23,42,.58));",
      "  border:2px solid rgba(250,204,21,.55);box-shadow:0 8px 28px rgba(0,0,0,.45),inset 0 0 18px rgba(250,204,21,.22);",
      "  display:none;z-index:7;touch-action:none;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}",
      "body.ctrl-hero #heroJoy{display:block}",
      "#heroJoy .knob{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;",
      "  background:linear-gradient(135deg,#fde047,#f59e0b);box-shadow:0 4px 14px rgba(245,158,11,.65);display:grid;place-items:center;font-size:18px;pointer-events:none}",
      "#heroJoy .jhint{position:absolute;left:50%;bottom:-20px;transform:translateX(-50%);white-space:nowrap;font-size:10.5px;color:#fde68a;font-weight:800;text-shadow:0 1px 4px #000}",

      "#heroActs{position:fixed;left:calc(max(16px,env(safe-area-inset-left)) + 120px);bottom:calc(222px + env(safe-area-inset-bottom));",
      "  display:none;flex-direction:column;gap:7px;z-index:7}",
      "body.ctrl-hero #heroActs{display:flex}",
      ".h-act{border:1px solid rgba(250,204,21,.5);background:rgba(20,16,52,.78);color:#fef08a;padding:7px 12px;border-radius:999px;",
      "  font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:0 6px 18px rgba(0,0,0,.4);backdrop-filter:blur(10px);white-space:nowrap}",
      ".h-act:active{transform:scale(.94)}",

      /* 操控星星开启时，将左下角心愿箱自动移至左上角顶栏下方并紧凑化，避免与虚拟摇杆重叠 */
      "body.ctrl-hero #wishBox{bottom:auto!important;top:calc(104px + env(safe-area-inset-top))!important}",

      /* 居民身份档案卡 */
      "#resCard{position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(104px + env(safe-area-inset-top));",
      "  width:min(300px,calc(100vw - 24px));padding:13px 15px;z-index:8;display:none;color:#f8f5ff;font-size:12.5px;line-height:1.5}",
      "#resCard.open{display:block;animation:rPop .2s ease}",
      "@keyframes rPop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}",
      "#resCard .rc-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}",
      "#resCard .rc-who{display:flex;align-items:center;gap:9px}",
      "#resCard .rc-av{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.12);display:grid;place-items:center;font-size:21px;border:1px solid rgba(255,255,255,.2)}",
      "#resCard .rc-nm{font-size:15px;font-weight:900;color:#fde68a}",
      "#resCard .rc-rl{font-size:11px;color:#c4b5fd;font-weight:700}",
      "#resCard .rc-x{border:0;background:rgba(255,255,255,.12);color:#fff;width:26px;height:26px;border-radius:50%;cursor:pointer;font-weight:900}",
      "#resCard .rc-loc{margin-top:8px;padding:4px 9px;border-radius:8px;background:rgba(56,189,248,.14);border:1px solid rgba(56,189,248,.3);color:#bae6fd;font-size:11.5px;font-weight:700}",
      "#resCard .rc-bio{margin-top:7px;color:#e9d5ff;font-size:12px}",
      "#resCard .rc-quote{margin-top:8px;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.08);color:#fff;font-weight:700;font-size:12px;border-left:3px solid #facc15}",
      "#resCard .rc-btns{margin-top:10px;display:flex;gap:7px}",
      "#resCard .rc-btn{flex:1;border:1px solid rgba(250,204,21,.45);background:linear-gradient(135deg,rgba(250,204,21,.28),rgba(168,85,247,.3));color:#fef08a;padding:6px 10px;border-radius:10px;font-size:11.5px;font-weight:800;cursor:pointer;font-family:inherit}",

      "@media (max-width:780px){",
      "  #heroJoy{width:94px;height:94px;bottom:calc(204px + env(safe-area-inset-bottom));left:10px}",
      "  #heroJoy .knob{width:38px;height:38px;margin:-19px 0 0 -19px;font-size:16px}",
      "  #heroActs{left:114px;bottom:calc(210px + env(safe-area-inset-bottom));gap:5px}",
      "  .h-act{padding:5px 10px;font-size:11px}",
      "  body.ctrl-hero #wishBox{top:calc(94px + env(safe-area-inset-top))!important}",
      "  #resCard{top:calc(94px + env(safe-area-inset-top));right:8px;width:min(272px,calc(100vw - 16px));padding:11px 12px}",
      "}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function buildUI() {
    injectStyles();

    // 1. 头顶名牌层
    labelLayer = document.createElement("div");
    labelLayer.id = "resLabels";
    document.body.appendChild(labelLayer);

    allActors.forEach(function (a) {
      var el = document.createElement("div");
      el.className = "r-tag" + (a.isHero ? " hero" : "");
      el.innerHTML = '<span>' + a.def.icon + " " + a.def.name + '</span><span class="wbadge" style="display:none">💌Wish</span>';
      var bub = document.createElement("div");
      bub.className = "r-bub";
      el.appendChild(bub);
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        onActorClicked(a);
      });
      labelLayer.appendChild(el);
      a.labelEl = el;
      a.bubbleEl = bub;
      a.wishBadgeEl = el.querySelector(".wbadge");
    });

    // 2. 顶栏 #views 加入「🌟 Play Hero」与「👥 居民名册」按钮
    var viewsEl = document.getElementById("views");
    if (viewsEl) {
      ctrlChip = document.createElement("button");
      ctrlChip.className = "chip";
      ctrlChip.id = "ctrlHeroBtn";
      ctrlChip.innerHTML = "🌟 Play Hero";
      ctrlChip.title = "Walk around Starlight Town and cross the sea bridge as Chief Star!";
      ctrlChip.onclick = function () { setControlMode(!controlling); };
      viewsEl.insertBefore(ctrlChip, viewsEl.firstChild);

      var rosterChip = document.createElement("button");
      rosterChip.className = "chip";
      rosterChip.innerHTML = "👥 Residents";
      rosterChip.title = "Meet every resident in Starlight Town";
      var rIdx = 0;
      rosterChip.onclick = function () {
        var target = npcs[rIdx % npcs.length];
        rIdx++;
        onActorClicked(target, true);
      };
      viewsEl.insertBefore(rosterChip, ctrlChip.nextSibling);
    }

    // 3. 虚拟摇杆
    joyWrap = document.createElement("div");
    joyWrap.id = "heroJoy";
    joyWrap.innerHTML = '<div class="knob">🌟</div><div class="jhint">Drag Stick / WASD</div>';
    document.body.appendChild(joyWrap);
    joyKnob = joyWrap.querySelector(".knob");

    joyWrap.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      e.preventDefault();
      var rect = joyWrap.getBoundingClientRect();
      joy.active = true;
      joy.id = e.pointerId;
      joy.ox = rect.left + rect.width / 2;
      joy.oy = rect.top + rect.height / 2;
      updateJoystick(e.clientX, e.clientY, rect.width * 0.36);
      try { joyWrap.setPointerCapture(e.pointerId); } catch (err) {}
    });
    joyWrap.addEventListener("pointermove", function (e) {
      if (!joy.active || e.pointerId !== joy.id) return;
      var rect = joyWrap.getBoundingClientRect();
      updateJoystick(e.clientX, e.clientY, rect.width * 0.36);
    });
    function endJoy(e) {
      if (!joy.active || (e && e.pointerId != null && e.pointerId !== joy.id)) return;
      joy.active = false;
      joy.id = null;
      joy.dx = 0;
      joy.dy = 0;
      joyKnob.style.transform = "translate(0px,0px)";
    }
    joyWrap.addEventListener("pointerup", endJoy);
    joyWrap.addEventListener("pointercancel", endJoy);

    // 4. 快捷互动按钮组（打招呼 + 过桥回核电站/去小镇）
    actionWrap = document.createElement("div");
    actionWrap.id = "heroActs";
    actionWrap.innerHTML = [
      '<button class="h-act" id="actGreet">👋 Wave / Jump</button>',
      '<button class="h-act" id="actTeleport">🌉 Go to Plant</button>'
    ].join("");
    document.body.appendChild(actionWrap);

    document.getElementById("actGreet").onclick = function (e) {
      e.stopPropagation();
      heroGreetNearby();
    };
    document.getElementById("actTeleport").onclick = function (e) {
      e.stopPropagation();
      if (!hero) return;
      var inPlant = hero.pos.x < -56;
      if (inPlant) {
        teleportHeroTo(-22.5, 0, Math.PI * 0.5, "🌟 Chief Star arrived at Starlight Town West Gate!");
      } else {
        teleportHeroTo(-68.0, 2.0, -Math.PI * 0.5, "☢️ Chief Star arrived at the Nuclear Island!");
      }
      syncTeleportBtnLabel();
    };

    // 5. 居民身份档案卡
    profileCard = document.createElement("div");
    profileCard.id = "resCard";
    profileCard.className = "glass";
    profileCard.innerHTML = [
      '<div class="rc-hd"><div class="rc-who"><div class="rc-av" id="rcAv">🌟</div><div><div class="rc-nm" id="rcNm"></div><div class="rc-rl" id="rcRl"></div></div></div><button class="rc-x" id="rcClose">×</button></div>',
      '<div class="rc-loc" id="rcLoc"></div>',
      '<div class="rc-bio" id="rcBio"></div>',
      '<div class="rc-quote" id="rcQuote"></div>',
      '<div class="rc-btns"><button class="rc-btn" id="rcGoBtn">🏃 Meet Resident</button><button class="rc-btn" id="rcTalkBtn">💬 Chat Again</button></div>'
    ].join("");
    document.body.appendChild(profileCard);

    document.getElementById("rcClose").onclick = function () {
      profileCard.classList.remove("open");
      selectedActor = null;
    };
    document.getElementById("rcTalkBtn").onclick = function () {
      if (!selectedActor) return;
      sayBubble(selectedActor);
      document.getElementById("rcQuote").textContent = "“" + selectedActor.bubbleText + "”";
    };
    document.getElementById("rcGoBtn").onclick = function () {
      if (!selectedActor) return;
      if (selectedActor.isHero) {
        setControlMode(true);
        return;
      }
      // 把星星瞬移到该居民面前 2.2 米处并进入操控模式互动！
      var tx = selectedActor.pos.x + Math.sin(selectedActor.yaw) * 2.2;
      var tz = selectedActor.pos.z + Math.cos(selectedActor.yaw) * 2.2;
      setControlMode(true);
      teleportHeroTo(tx, tz, Math.atan2(selectedActor.pos.x - tx, selectedActor.pos.z - tz));
      selectedActor.yaw = Math.atan2(hero.pos.x - selectedActor.pos.x, hero.pos.z - selectedActor.pos.z);
      selectedActor.pauseTimer = 5.0;
      sayBubble(selectedActor);
      sayBubble(hero, "Hi " + selectedActor.def.name + "! Came to say hello! 👋", 3800);
      document.getElementById("rcQuote").textContent = "“" + selectedActor.bubbleText + "”";
      syncTeleportBtnLabel();
    };

    // 6. 键盘 WASD / 方向键 / 空格互动
    window.addEventListener("keydown", function (e) {
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      var c = e.code || e.key;
      if (c === "KeyW" || c === "ArrowUp" || c === "KeyS" || c === "ArrowDown" || c === "KeyA" || c === "ArrowLeft" || c === "KeyD" || c === "ArrowRight") {
        keys[c] = true;
        if (!controlling) setControlMode(true);
        e.preventDefault();
      } else if (c === "Space" && controlling) {
        heroGreetNearby();
        e.preventDefault();
      }
    });
    window.addEventListener("keyup", function (e) {
      keys[e.code || e.key] = false;
    });
    window.addEventListener("blur", function () { keys = {}; });

    // 7. 画布轻点检测（点击 3D 小人打开档案卡，或在操控模式下轻点地面让星星跑过去）
    if (T.canvas) {
      var downPt = null;
      T.canvas.addEventListener("pointerdown", function (e) {
        downPt = { x: e.clientX, y: e.clientY, t: performance.now() };
      });
      T.canvas.addEventListener("pointerup", function (e) {
        if (!downPt) return;
        var dist = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
        var dt = performance.now() - downPt.t;
        downPt = null;
        if (dist > 7 || dt > 500) return;

        // 优先检测是否点中了某个 3D 小人
        var hit = pickActorOnScreen(e.clientX, e.clientY);
        if (hit) {
          onActorClicked(hit);
          return;
        }
        // 在操控模式下，点击地面可让星星自动小跑过去
        if (controlling) {
          var gp = screenToGround(e.clientX, e.clientY);
          if (gp) {
            walkTarget = { x: gp.x, z: gp.z };
            if (T.spark) {
              T.spark(new T.Vec(gp.x, groundHeightAt(gp.x, gp.z) + 0.15, gp.z), {
                color: new T.Color(0xfacc15),
                size: 1.4,
                max: 0.65,
                grow: 1.2,
                op: 0.9
              });
            }
          }
        }
      });
    }

    // 顶栏视角预设点击时：退出第三人称跟随，回到全景/定点视角
    document.querySelectorAll("[data-v]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (controlling) setControlMode(false, true);
      });
    });
  }

  function updateJoystick(cx, cy, maxR) {
    var dx = cx - joy.ox, dy = cy - joy.oy;
    var d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    joy.dx = dx / maxR;
    joy.dy = dy / maxR;
    joyKnob.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
    walkTarget = null;
  }

  function syncTeleportBtnLabel() {
    var btn = document.getElementById("actTeleport");
    if (!btn || !hero) return;
    btn.innerHTML = hero.pos.x < -56 ? "🏙️ Go to Town" : "🌉 Go to Plant";
  }

  function teleportHeroTo(x, z, yaw, msg) {
    if (!hero) return;
    walkTarget = null;
    hero.pos.set(x, groundHeightAt(x, z), z);
    resolveObstacles(hero.pos, HERO_RADIUS, hero);
    hero.model.root.position.copy(hero.pos);
    if (yaw != null) hero.yaw = yaw;
    hero.jumpV = 4.0;
    // 相机同步平移过去
    var lookY = hero.pos.y + 1.3;
    var backX = -Math.sin(hero.yaw) * 11.5;
    var backZ = -Math.cos(hero.yaw) * 11.5;
    T.controls.target.set(hero.pos.x, lookY, hero.pos.z);
    T.camera.position.set(hero.pos.x + backX, hero.pos.y + 7.2, hero.pos.z + backZ);
    camOffset.copy(T.camera.position).sub(T.controls.target);
    if (msg) sayBubble(hero, msg, 4000);
  }

  function setControlMode(on, keepPresetCam) {
    controlling = !!on;
    walkTarget = null;
    document.body.classList.toggle("ctrl-hero", controlling);
    if (ctrlChip) {
      ctrlChip.classList.toggle("on", controlling);
      ctrlChip.innerHTML = controlling ? "🕹️ Exit Hero" : "🌟 Play Hero";
    }
    if (controlling && hero) {
      document.querySelectorAll("[data-v]").forEach(function (n) { n.classList.remove("on"); });
      if (T.cancelCamAnim) T.cancelCamAnim();
      if (T.setAutoRotate) T.setAutoRotate(false);
      // 镜头平滑切到星星身后第三人称视角
      var lookY = hero.pos.y + 1.3;
      var dirX = -Math.sin(hero.yaw), dirZ = -Math.cos(hero.yaw);
      T.controls.target.set(hero.pos.x, lookY, hero.pos.z);
      T.camera.position.set(hero.pos.x + dirX * 11.5, hero.pos.y + 7.2, hero.pos.z + dirZ * 11.5);
      camOffset.copy(T.camera.position).sub(T.controls.target);
      sayBubble(hero, "Let’s explore Starlight Town! Use the joystick, WASD, or tap the ground! 🌟", 4600);
      syncTeleportBtnLabel();
    } else if (!keepPresetCam) {
      joy.active = false;
      joy.dx = joy.dy = 0;
      if (joyKnob) joyKnob.style.transform = "translate(0px,0px)";
    }
  }

  function heroGreetNearby() {
    if (!hero) return;
    hero.jumpV = 5.2;
    hero.waveTimer = 1.8;
    // 寻找 6 米内最近的居民互动打招呼
    var nearest = null, bestD = 6.8;
    for (var i = 0; i < npcs.length; i++) {
      var n = npcs[i];
      var d = Math.hypot(n.pos.x - hero.pos.x, n.pos.z - hero.pos.z);
      if (d < bestD) { bestD = d; nearest = n; }
    }
    if (nearest) {
      hero.yaw = Math.atan2(nearest.pos.x - hero.pos.x, nearest.pos.z - hero.pos.z);
      nearest.yaw = Math.atan2(hero.pos.x - nearest.pos.x, hero.pos.z - nearest.pos.z);
      nearest.pauseTimer = 5.0;
      sayBubble(hero, "Hey " + nearest.def.name + "! How is it going today? 👋", 3500);
      sayBubble(nearest, null, 5500);
      openProfileCard(nearest);
    } else {
      sayBubble(hero, null, 4200);
    }
  }

  function openProfileCard(actor) {
    selectedActor = actor;
    document.getElementById("rcAv").textContent = actor.def.icon;
    document.getElementById("rcNm").textContent = actor.def.name;
    document.getElementById("rcRl").textContent = actor.def.role;
    document.getElementById("rcLoc").textContent = "📍 Home: " + actor.def.place;
    document.getElementById("rcBio").textContent = actor.def.bio;
    document.getElementById("rcQuote").textContent = "“" + (actor.bubbleText || pickLineForActor(actor)) + "”";
    var goBtn = document.getElementById("rcGoBtn");
    goBtn.textContent = actor.isHero ? (controlling ? "🕹️ Playing Hero" : "🕹️ Play as Chief Star") : "🏃 Meet Resident";
    profileCard.classList.add("open");
  }

  function onActorClicked(actor, flyCam) {
    sayBubble(actor);
    openProfileCard(actor);
    if (actor.isHero && !controlling) {
      setControlMode(true);
      return;
    }
    if (!controlling || flyCam) {
      if (controlling) setControlMode(false, true);
      if (T.cancelCamAnim) T.cancelCamAnim();
      if (T.setAutoRotate) T.setAutoRotate(false);
      var tx = actor.pos.x, ty = actor.pos.y + 1.2, tz = actor.pos.z;
      var fx = tx + Math.sin(actor.yaw) * 8.5 + 3.0;
      var fz = tz + Math.cos(actor.yaw) * 8.5 + 3.0;
      T.controls.target.set(tx, ty, tz);
      T.camera.position.set(fx, actor.pos.y + 5.8, fz);
    }
  }

  /* ------------------------------------------------------------------ 屏幕拾取与地面投影 */
  function pickActorOnScreen(cx, cy) {
    var best = null, bestD = 34;
    for (var i = 0; i < allActors.length; i++) {
      var a = allActors[i];
      if (!a.onScreen) continue;
      var d = Math.hypot(cx - a.sx, cy - (a.sy + 18));
      if (d < bestD) { bestD = d; best = a; }
    }
    return best;
  }

  function screenToGround(cx, cy) {
    var ndcX = (cx / innerWidth) * 2 - 1;
    var ndcY = -(cy / innerHeight) * 2 + 1;
    tmpV1.set(ndcX, ndcY, 0.5).unproject(T.camera);
    tmpV2.copy(tmpV1).sub(T.camera.position).normalize();
    if (tmpV2.y >= -0.03) return null;
    var planeY = hero ? hero.pos.y : 0.03;
    var t = (planeY - T.camera.position.y) / tmpV2.y;
    if (t <= 0 || t > 260) return null;
    var hit = new T.Vec(
      T.camera.position.x + tmpV2.x * t,
      planeY,
      T.camera.position.z + tmpV2.z * t
    );
    clampToWalkableWorld(hit);
    return hit;
  }

  /* ------------------------------------------------------------------ 每帧动画与跟随主循环 */
  function lerpAngle(a, b, k) {
    var d = b - a;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return a + d * k;
  }

  function animateActorModel(a, dt, elapsed) {
    var m = a.model;
    // 跳跃重力
    if (a.jumpY > 0 || a.jumpV !== 0) {
      a.jumpY += a.jumpV * dt;
      a.jumpV -= 15.0 * dt;
      if (a.jumpY <= 0) { a.jumpY = 0; a.jumpV = 0; }
    }
    if (a.waveTimer > 0) a.waveTimer = Math.max(0, a.waveTimer - dt);

    m.root.position.set(a.pos.x, a.pos.y + a.jumpY, a.pos.z);
    m.root.rotation.y = a.yaw;

    if (m.isDog) {
      if (a.moving) {
        a.walkPhase += dt * a.speed * 4.2;
        var s = Math.sin(a.walkPhase);
        m.legs[0].rotation.x = s * 0.65;
        m.legs[1].rotation.x = -s * 0.65;
        m.legs[2].rotation.x = -s * 0.65;
        m.legs[3].rotation.x = s * 0.65;
        m.bodyG.position.y = Math.abs(Math.cos(a.walkPhase)) * 0.06;
      } else {
        for (var k = 0; k < 4; k++) m.legs[k].rotation.x *= 0.85;
        m.bodyG.position.y = Math.sin(elapsed * 3) * 0.02;
      }
      m.tail.rotation.z = Math.sin(elapsed * (a.waveTimer > 0 ? 18 : 8)) * 0.45;
      return;
    }

    if (a.moving) {
      a.walkPhase += dt * a.speed * 3.1;
      var sw = Math.sin(a.walkPhase);
      m.legL.rotation.x = sw * 0.68;
      m.legR.rotation.x = -sw * 0.68;
      m.armL.rotation.x = -sw * 0.55;
      m.armR.rotation.x = a.waveTimer > 0 ? -2.4 + Math.sin(elapsed * 14) * 0.35 : sw * 0.55;
      m.bodyG.position.y = Math.abs(Math.cos(a.walkPhase)) * 0.07;
      m.bodyG.rotation.z = Math.sin(a.walkPhase) * 0.04;
    } else {
      m.legL.rotation.x *= 0.84;
      m.legR.rotation.x *= 0.84;
      m.armL.rotation.x *= 0.84;
      if (a.waveTimer > 0) {
        m.armR.rotation.x = -2.45;
        m.armR.rotation.z = -0.35 + Math.sin(elapsed * 14) * 0.32;
      } else {
        m.armR.rotation.x *= 0.84;
        m.armR.rotation.z *= 0.84;
      }
      m.bodyG.position.y = Math.sin(elapsed * 2.4 + a.walkPhase) * 0.025;
      m.bodyG.rotation.z *= 0.85;
    }

    if (m.heroRing) {
      m.heroRing.visible = controlling;
      m.heroRing.position.y = 0.04 - a.jumpY * 0.6;
    }
    if (m.headlamp) {
      var hub = window.StarElementsHub;
      var isDark = hub && hub.getReactorGridState ? hub.getReactorGridState().isBlackout : false;
      m.headlamp.intensity = isDark ? 16 : (controlling ? 3 : 0);
    }
  }

  var heroAutoWps = [[-24, 0], [-14, 9], [0, 12], [11, 8], [8, -10], [-11, -9]];

  function updateHero(dt) {
    if (!hero) return;
    if (controlling) {
      // 保存上一帧 target，吸收用户手动旋转 OrbitControls 的偏移角
      var prevTargetY = hero.pos.y + 1.3;
      camOffset.copy(T.camera.position).sub(T.controls.target);

      var ix = 0, iy = 0;
      if (joy.active) {
        ix = joy.dx;
        iy = joy.dy;
      } else {
        if (keys.KeyW || keys.ArrowUp) iy -= 1;
        if (keys.KeyS || keys.ArrowDown) iy += 1;
        if (keys.KeyA || keys.ArrowLeft) ix -= 1;
        if (keys.KeyD || keys.ArrowRight) ix += 1;
      }

      var mag = Math.hypot(ix, iy);
      if (mag > 0.06) {
        walkTarget = null;
        if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }
        // 按当前相机水平朝向换算移动方向
        var fX = T.controls.target.x - T.camera.position.x;
        var fZ = T.controls.target.z - T.camera.position.z;
        var fL = Math.hypot(fX, fZ) || 1;
        fX /= fL; fZ /= fL;
        var rX = -fZ, rZ = fX;

        var moveX = rX * ix + fX * (-iy);
        var moveZ = rZ * ix + fZ * (-iy);
        var spd = 7.6 * mag;
        hero.pos.x += moveX * spd * dt;
        hero.pos.z += moveZ * spd * dt;
        resolveObstacles(hero.pos, HERO_RADIUS, hero);
        hero.yaw = lerpAngle(hero.yaw, Math.atan2(moveX, moveZ), Math.min(1, dt * 14));
        hero.moving = true;
        hero.speed = spd;
        syncTeleportBtnLabel();
      } else if (walkTarget) {
        var dx = walkTarget.x - hero.pos.x, dz = walkTarget.z - hero.pos.z;
        var dist = Math.hypot(dx, dz);
        if (dist < 0.45) {
          walkTarget = null;
          hero.moving = false;
          hero.speed = 0;
        } else {
          var wspd = Math.min(7.2, Math.max(3.2, dist * 2.4));
          hero.pos.x += (dx / dist) * wspd * dt;
          hero.pos.z += (dz / dist) * wspd * dt;
          resolveObstacles(hero.pos, HERO_RADIUS, hero);
          hero.yaw = lerpAngle(hero.yaw, Math.atan2(dx, dz), Math.min(1, dt * 12));
          hero.moving = true;
          hero.speed = wspd;
          syncTeleportBtnLabel();
        }
      } else {
        hero.moving = false;
        hero.speed = 0;
      }

      // 走近居民 3.4 米内时，居民自动热情挥手打招呼（有冷却，不刷屏）
      var now = performance.now();
      for (var i = 0; i < npcs.length; i++) {
        var n = npcs[i];
        if (now < n.greetCooldown) continue;
        var nd = Math.hypot(n.pos.x - hero.pos.x, n.pos.z - hero.pos.z);
        if (nd < 3.5) {
          n.greetCooldown = now + 22000;
          n.pauseTimer = 4.2;
          n.yaw = Math.atan2(hero.pos.x - n.pos.x, hero.pos.z - n.pos.z);
          sayBubble(n, null, 5000);
        }
      }

      // 第三人称相机丝滑跟随（保留玩家双指缩放与单指旋转视角自由！）
      prevTargetY = hero.pos.y + 1.3;
      var desiredTargetX = hero.pos.x, desiredTargetZ = hero.pos.z;
      var kFollow = Math.min(1, dt * 9.5);
      T.controls.target.x += (desiredTargetX - T.controls.target.x) * kFollow;
      T.controls.target.y += (prevTargetY - T.controls.target.y) * kFollow;
      T.controls.target.z += (desiredTargetZ - T.controls.target.z) * kFollow;

      // 限制跟随距离在舒服的 5 ~ 28 米之间
      var camLen = camOffset.length();
      if (camLen < 5.0) camOffset.multiplyScalar(5.0 / (camLen || 1));
      else if (camLen > 28.0) camOffset.multiplyScalar(28.0 / camLen);
      if (camOffset.y < 1.8) camOffset.y = 1.8;

      T.camera.position.copy(T.controls.target).add(camOffset);
    } else {
      // 未操控时，星星厂长也会悠闲地在小镇里巡视散步
      updatePatrol(hero, heroAutoWps, 2.2, dt);
    }
  }

  function updatePatrol(a, wps, baseSpeed, dt) {
    if (a.pauseTimer > 0) {
      a.pauseTimer -= dt;
      a.moving = false;
      a.speed = 0;
      return;
    }
    var wp = wps[a.wpIdx % wps.length];
    var dx = wp[0] - a.pos.x, dz = wp[1] - a.pos.z;
    var dist = Math.hypot(dx, dz);
    if (dist < 0.55) {
      a.wpIdx = (a.wpIdx + 1) % wps.length;
      a.pauseTimer = 1.6 + Math.random() * 2.8;
      a.moving = false;
      a.speed = 0;
      return;
    }
    a.pos.x += (dx / dist) * baseSpeed * dt;
    a.pos.z += (dz / dist) * baseSpeed * dt;
    resolveObstacles(a.pos, a.isHero ? HERO_RADIUS : NPC_RADIUS, a);
    a.yaw = lerpAngle(a.yaw, Math.atan2(dx, dz), Math.min(1, dt * 7));
    a.moving = true;
    a.speed = baseSpeed;
  }

  var wishSyncAcc = 0;
  function syncWishBadges(dt) {
    wishSyncAcc -= dt;
    if (wishSyncAcc > 0) return;
    wishSyncAcc = 1.2;
    var hub = window.StarElementsHub;
    var sc = hub && hub.getTownSocialState ? hub.getTownSocialState() : null;
    var wishRes = sc && sc.wish ? sc.wish.resident : "";
    for (var i = 0; i < npcs.length; i++) {
      var n = npcs[i];
      var match = Boolean(wishRes && n.def.wishResident === wishRes);
      if (match !== n.hasWish) {
        n.hasWish = match;
        if (n.wishBadgeEl) n.wishBadgeEl.style.display = match ? "" : "none";
      }
    }
  }

  function updateLabels() {
    var now = performance.now();
    var w = innerWidth, h = innerHeight;
    for (var i = 0; i < allActors.length; i++) {
      var a = allActors[i];
      if (a.bubbleText && now > a.bubbleUntil) {
        a.bubbleText = "";
        if (a.bubbleEl) a.bubbleEl.classList.remove("on");
      }
      var headH = a.def.isDog ? 1.25 : 2.05;
      projV.set(a.pos.x, a.pos.y + a.jumpY + headH, a.pos.z);
      var dist = T.camera.position.distanceTo(projV);
      projV.project(T.camera);
      var inFront = projV.z < 1;
      var sx = (projV.x * 0.5 + 0.5) * w;
      var sy = (-projV.y * 0.5 + 0.5) * h;
      var maxDist = a.isHero || a.hasWish || a.bubbleText ? 145 : 88;
      var vis = inFront && dist < maxDist && sx > -40 && sx < w + 40 && sy > 30 && sy < h - 90;
      a.onScreen = vis;
      a.sx = sx;
      a.sy = sy;
      if (!a.labelEl) continue;
      if (!vis) {
        a.labelEl.style.opacity = "0";
        a.labelEl.style.pointerEvents = "none";
      } else {
        var fade = a.isHero || a.bubbleText ? 1 : Math.min(1, Math.max(0.35, (maxDist - dist) / 28));
        a.labelEl.style.opacity = fade.toFixed(2);
        a.labelEl.style.pointerEvents = "auto";
        a.labelEl.style.transform = "translate3d(" + sx.toFixed(1) + "px," + sy.toFixed(1) + "px,0) translate(-50%,-100%)";
      }
    }
  }

  /* ------------------------------------------------------------------ 初始化与主循环挂载 */
  RES.tick = function (dt, elapsed) {
    if (!T || !hero) return;
    updateHero(dt);
    for (var i = 0; i < npcs.length; i++) {
      updatePatrol(npcs[i], npcs[i].def.waypoints, npcs[i].def.speed, dt);
    }
    for (var j = 0; j < allActors.length; j++) {
      animateActorModel(allActors[j], dt, elapsed);
    }
    syncWishBadges(dt);
    updateLabels();
  };

  function init() {
    if (T || !FX.api || !FX.api.Capsule) return;
    T = FX.api;
    camOffset = new T.Vec(0, 7, 12);
    tmpV1 = new T.Vec();
    tmpV2 = new T.Vec();
    projV = new T.Vec();

    buildColliders();
    hero = createActor(HERO_DEF, true);
    allActors.push(hero);
    for (var i = 0; i < NPC_DEFS.length; i++) {
      var npc = createActor(NPC_DEFS[i], false);
      npcs.push(npc);
      allActors.push(npc);
    }
    buildUI();
  }

  RES.ready = init;
  init();
})();
