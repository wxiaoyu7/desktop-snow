// 全局可调参数（对应原项目 ConfigAndStats.swift 的 Cfg）
// 跨平台重写：参数取值与手感对齐原 SnowTale，逻辑用 Web Canvas 重新实现。

const Cfg = {
  targetFlakes: 340,          // 同时飘落雪花数量 40...950
  flakeSizeScale: 1.0,        // 雪花大小倍率 0.55...1.65
  windBias: 0,                // 风向 -1 左 ... +1 右
  driftDepth: 24,             // 底部最大积雪厚度 10...48
  colW: 3,                    // 积雪高度图每列宽度（px）
  gravity: 900,               // 雪团滑落重力
  maxClumps: 900,
  ballStartRadius: 3,
  ballMaxRadius: 28,
  maxBalls: 20,
  dockGain: 3.0,

  snowOnWindows: true,
  snowOnDock: true,
  snowballsEnabled: true,
  buddiesEnabled: true,
  plowEnabled: true,
  garlandsEnabled: true,
  musicOn: false,

  plowStyle: 0,               // 0 黄 / 1 红 / 2 姜饼 / 3 冰晶
  plowSpeedScale: 1.0,
  cleanupThreshold: 0.8,
  sweepDuration: 7.0,
  sweepInterval: 180,

  garlandPreset: 0,
  garlandTwinkle: 0.45,

  reindeerInterval: 600,
  santaWithReindeer: true,
  reindeerFlightDuration: 9.0,

  // 三层景深参数（对齐原 SnowPhysics.swift layers）
  layers: [
    { size: [2.0, 3.3], speed: [24, 40],  alpha: [0.36, 0.56], sway: [5, 10],  wind: 0.5 },
    { size: [3.4, 5.2], speed: [44, 70],  alpha: [0.65, 0.85], sway: [9, 16],  wind: 0.85 },
    { size: [5.2, 8.2], speed: [75, 115], alpha: [0.88, 1.00], sway: [14, 24], wind: 1.15 }
  ],

  get intensityFraction() {
    return Math.max(0, Math.min(1, (this.targetFlakes - 40) / 910));
  },
  get fallSpeed() {
    return 1.15 + this.intensityFraction * 1.95;
  },
  get gustScale() {
    return 0.75 + this.intensityFraction * 1.10;
  },
  get groundPileMax() { return this.driftDepth; },
  get dockPileMax() { return Math.max(10, this.driftDepth * 0.85); }
};

function rnd(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
