// 渲染主循环：组装雪花、积雪、雪球、伙伴、节日元素，处理鼠标拖拽与面板交互。

const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');

const world = {
  W: 0, H: 0,
  flakes: [],
  balls: [],
  buddies: [],
  groundPile: null,
  dockPile: null,
  garland: null,
  trees: [],
  plow: null,
  sleigh: null,
  bursts: [],
  lastPlow: 0,
  lastSleigh: 0,
  taskbar: { top: 0, left: 0, right: 0, bottom: 0, edge: 'bottom', height: 0, width: 0 }
};

function resize() {
  world.W = canvas.width = window.innerWidth;
  world.H = canvas.height = window.innerHeight;
  const onWin = window.desktop && window.desktop.platform === 'win32';
  const tb = world.taskbar;

  if (onWin) {
    // Windows：只在原生任务栏上沿保留一条薄雪，不再单独画地面积雪带，避免出现悬空白边
    const barTop = tb.edge === 'bottom' && tb.height > 0 ? world.H - tb.height : world.H;
    world.groundPile = new Pile(0, barTop, world.W, 1);
    if (tb.edge === 'bottom' && tb.height > 0) {
      // 任务栏积雪：最大厚度限制为一条薄边，不覆盖任务栏内部
      world.dockPile = new Pile(0, barTop, world.W, Math.min(14, Cfg.dockPileMax));
    } else {
      world.dockPile = new Pile(0, world.H, world.W, 1);
    }
    world.garland = new Garland(world.W);
    world.trees = [
      new ChristmasTree(world.W * 0.12, barTop),
      new ChristmasTree(world.W * 0.88, barTop)
    ];
    world.plow = new Plow(world.W, barTop);
  } else {
    // macOS：底部地面积雪 + 居中程序坞积雪
    world.groundPile = new Pile(0, world.H, world.W, Cfg.groundPileMax);
    const dockH = Math.max(56, Math.round(world.H * 0.08));
    const dockW = world.W * 0.5;
    world.dockPile = new Pile((world.W - dockW) / 2, world.H - dockH, dockW, Cfg.dockPileMax);
    world.garland = new Garland(world.W);
    world.trees = [
      new ChristmasTree(world.W * 0.12, world.H - dockH),
      new ChristmasTree(world.W * 0.88, world.H - dockH)
    ];
    world.plow = new Plow(world.W, world.H - dockH);
  }

  world.sleigh = new SantaSleigh(world.W, world.H);
  seedBuddies();
}

// 启动时先取真实任务栏几何，再建场景
async function init() {
  if (window.desktop && window.desktop.getTaskbar) {
    try { world.taskbar = await window.desktop.getTaskbar(); } catch (e) { /* 忽略，回退默认 */ }
  }
  resize();
  requestAnimationFrame(frame);
}

// ---------- 雪花维护 ----------
function syncFlakes() {
  const target = Cfg.targetFlakes;
  while (world.flakes.length < target) {
    const li = Math.floor(rnd(0, Cfg.layers.length));
    world.flakes.push(new Flake(world.W, world.H, li));
  }
  if (world.flakes.length > target) world.flakes.length = target;
}

// ---------- 伙伴 ----------
function seedBuddies() {
  world.buddies = [];
  if (!Cfg.buddiesEnabled) return;
  BUDDY_KINDS.forEach((kind, idx) => {
    for (let n = 0; n < 1; n++) {
      const x = world.W * (0.2 + idx * 0.12) + rnd(-20, 20);
      const b = new Buddy(kind, x, world.H - 60, n % 2 === 0 ? 1 : -1);
      world.buddies.push(b);
    }
  });
}

// ---------- 粒子 ----------
function spawnBurst(x, y, n) {
  for (let i = 0; i < n; i++) {
    world.bursts.push({
      x, y,
      vx: rnd(-60, 60),
      vy: rnd(-80, -10),
      life: rnd(0.4, 0.9),
      color: 'rgba(255,255,255,0.9)'
    });
  }
}

// ---------- 鼠标交互：滚雪球 / 拖拽 ----------
let pointer = { x: 0, y: 0, down: false, draggingBall: null, draggingBuddy: null };

function hitBall(x, y) {
  for (let i = world.balls.length - 1; i >= 0; i--) {
    const b = world.balls[i];
    if (Math.hypot(x - b.x, y - b.y) < b.r + 6) return b;
  }
  return null;
}
function hitBuddy(x, y) {
  for (const b of world.buddies) {
    if (Math.hypot(x - b.x, y - b.y) < 22) return b;
  }
  return null;
}

canvas.addEventListener('mousedown', (e) => {
  pointer.down = true;
  pointer.x = e.clientX; pointer.y = e.clientY;
  if (!Cfg.snowballsEnabled) return;
  const ball = hitBall(e.clientX, e.clientY);
  if (ball) {
    pointer.draggingBall = ball;
    ball.dragging = true;
    ball.falling = false;
    return;
  }
  const buddy = hitBuddy(e.clientX, e.clientY);
  if (buddy) {
    pointer.draggingBuddy = buddy;
    buddy.dragging = true;
    return;
  }
  // 空白处按下：生成一颗雪球
  const nb = new Snowball(e.clientX, e.clientY, Cfg.ballStartRadius);
  nb.dragging = true;
  world.balls.push(nb);
  pointer.draggingBall = nb;
});

window.addEventListener('mousemove', (e) => {
  const px = e.clientX, py = e.clientY;
  const dx = px - pointer.x, dy = py - pointer.y;
  pointer.x = px; pointer.y = py;
  if (pointer.draggingBall) {
    const b = pointer.draggingBall;
    b.x = px; b.y = py;
    b.vx = dx * 8; b.vy = dy * 8;
    b.grow(0.016);
  }
  if (pointer.draggingBuddy) {
    const b = pointer.draggingBuddy;
    b.x = px; b.y = py;
  }
});

window.addEventListener('mouseup', () => {
  pointer.down = false;
  if (pointer.draggingBall) {
    const b = pointer.draggingBall;
    b.dragging = false;
    b.drop(b.vx, b.vy);
    // 尝试叠放
    b.tryStack(world.balls, world);
    pointer.draggingBall = null;
  }
  if (pointer.draggingBuddy) {
    pointer.draggingBuddy.dragging = false;
    pointer.draggingBuddy = null;
  }
});

// ---------- 面板 ----------
const panel = document.getElementById('panel');
const trigger = document.getElementById('panel-trigger');

function refreshMouseMode() {
  // 面板打开时需要接收鼠标；仅面板关闭时把鼠标事件穿透到桌面
  const interactive = !panel.classList.contains('hidden');
  if (window.desktop) window.desktop.setIgnoreMouse(!interactive);
}

document.getElementById('panel-trigger').addEventListener('click', (e) => {
  e.stopPropagation();
  panel.classList.toggle('hidden');
  refreshMouseMode();
});
document.getElementById('panel-close').addEventListener('click', () => {
  panel.classList.add('hidden');
  refreshMouseMode();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { panel.classList.add('hidden'); refreshMouseMode(); }
});

function bindRange(id, valId, key, fmt = (v) => v) {
  const el = document.getElementById(id);
  const val = document.getElementById(valId);
  el.addEventListener('input', () => {
    Cfg[key] = parseFloat(el.value);
    val.textContent = fmt(Cfg[key]);
  });
}
bindRange('flake-count', 'flake-val', 'targetFlakes', (v) => Math.round(v));
bindRange('flake-size', 'size-val', 'flakeSizeScale', (v) => v.toFixed(2));
bindRange('wind', 'wind-val', 'windBias', (v) => v.toFixed(2));
bindRange('drift', 'drift-val', 'driftDepth', (v) => Math.round(v));

document.getElementById('snowballs-on').addEventListener('change', (e) => Cfg.snowballsEnabled = e.target.checked);
document.getElementById('buddies-on').addEventListener('change', (e) => { Cfg.buddiesEnabled = e.target.checked; seedBuddies(); });
document.getElementById('plow-on').addEventListener('change', (e) => Cfg.plowEnabled = e.target.checked);
document.getElementById('garland-on').addEventListener('change', (e) => Cfg.garlandsEnabled = e.target.checked);
document.getElementById('music-on').addEventListener('change', (e) => {
  Cfg.musicOn = e.target.checked;
  AudioBox.toggle(Cfg.musicOn, document.getElementById('music-track').value);
});
document.getElementById('music-track').addEventListener('change', (e) => {
  if (Cfg.musicOn) AudioBox.play(e.target.value);
});

// 托盘菜单唤起面板
if (window.desktop) {
  window.desktop.onTogglePanel(() => {
    panel.classList.toggle('hidden');
    refreshMouseMode();
  });
}

// ---------- 主循环 ----------
let last = performance.now();
let tSec = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tSec += dt;

  syncFlakes();

  ctx.clearRect(0, 0, world.W, world.H);

  // 1. 积雪（地面 + Dock）
  world.groundPile.relax();
  world.dockPile.relax();

  // 2. 雪花更新与落地
  for (const f of world.flakes) {
    f.update(dt, tSec, world.W, world.H);
    const onDock = world.dockPile.colAt(f.x) != null;
    const pile = onDock ? world.dockPile : world.groundPile;
    const c = pile.colAt(f.x);
    const surfaceY = c != null ? pile.surface(c) : world.groundPile.topY;
    if (f.y >= surfaceY) {
      if (c != null) {
        pile.add(c, onDock ? 0.06 * Cfg.dockGain : 0.06);
        worldStats.flakesLanded++;
      }
      f.y = rnd(-40, -10);
      f.x = rnd(0, world.W);
    }
  }

  // 3. 铲雪车自动出动（按任务栏积雪填充度判断）
  if (Cfg.plowEnabled && !world.plow.active) {
    const pile = world.dockPile.maxH > 1 ? world.dockPile : world.groundPile;
    const fill = pile.total() / (pile.maxH * pile.count);
    if (fill > Cfg.cleanupThreshold || tSec - world.lastPlow > Cfg.sweepInterval) {
      world.plow.start();
      world.lastPlow = tSec;
    }
  }
  world.plow.update(dt, world);

  // 4. 驯鹿雪橇定时飞过
  if (!world.sleigh.active && tSec - world.lastSleigh > Cfg.reindeerInterval) {
    world.sleigh.launch();
    world.lastSleigh = tSec;
  }
  world.sleigh.update(dt);

  // 5. 伙伴
  for (const b of world.buddies) b.update(dt, world);

  // 6. 雪球物理
  for (let i = world.balls.length - 1; i >= 0; i--) {
    const b = world.balls[i];
    b.update(dt, world);
    if (b.dead) { world.balls.splice(i, 1); }
  }
  // 限制停放雪球数量
  const resting = world.balls.filter(b => !b.falling && !b.dragging);
  if (resting.length > Cfg.maxBalls) resting[0].dead = true;

  // 7. 粒子
  for (let i = world.bursts.length - 1; i >= 0; i--) {
    const p = world.bursts[i];
    p.vy += 300 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) world.bursts.splice(i, 1);
  }

  // ---- 绘制顺序：积雪 -> 彩灯/树 -> 雪球 -> 伙伴 -> 雪花 -> 节日载具 -> 粒子 ----
  world.groundPile.draw(ctx);
  world.dockPile.draw(ctx);
  world.garland.draw(ctx, tSec);
  for (const tree of world.trees) tree.draw(ctx);
  for (const b of world.balls) b.draw(ctx);
  for (const b of world.buddies) b.draw(ctx);
  for (const f of world.flakes) f.draw(ctx);
  world.plow.draw(ctx);
  world.sleigh.draw(ctx);

  for (const p of world.bursts) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
init();
