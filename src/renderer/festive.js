// 节日元素：彩灯串、圣诞树、铲雪车、圣诞老人驯鹿雪橇、礼物（首版基础实现）

// ---------- 彩灯串 ----------
const GARLAND_COLORS = [
  ['#ff5a5a', '#ffd166', '#7dd3fc', '#8ce99a'],
  ['#ffd9a0', '#ffb86b', '#fff1d6'],
  ['#cbe7ff', '#9fd6ff', '#ffffff'],
  ['#ffb3d1', '#ffd6e7', '#fff0f5']
];

class Garland {
  constructor(W) {
    this.w = W;
    this.bulbs = [];
    const count = Math.floor(W / 46);
    for (let i = 0; i < count; i++) {
      this.bulbs.push({
        x: (i + 0.5) * (W / count),
        phase: rnd(0, Math.PI * 2),
        colorIdx: i % 4
      });
    }
  }
  draw(ctx, t) {
    if (!Cfg.garlandsEnabled) return;
    const palette = GARLAND_COLORS[Cfg.garlandPreset];
    ctx.strokeStyle = 'rgba(40,60,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < this.bulbs.length; i++) {
      const b = this.bulbs[i];
      const y = 14 + Math.sin(i * 0.6) * 6;
      if (i === 0) ctx.moveTo(b.x, y); else ctx.lineTo(b.x, y);
    }
    ctx.stroke();

    for (const b of this.bulbs) {
      const tw = 0.5 + 0.5 * Math.sin(t * (2 + Cfg.garlandTwinkle * 6) + b.phase);
      const y = 14 + Math.sin(this.bulbs.indexOf(b) * 0.6) * 6;
      const color = palette[b.colorIdx % palette.length];
      ctx.globalAlpha = 0.4 + tw * 0.6;
      const g = ctx.createRadialGradient(b.x, y, 0, b.x, y, 9);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(b.x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(b.x, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// ---------- 圣诞树 ----------
class ChristmasTree {
  constructor(x, baseY) { this.x = x; this.baseY = baseY; this.gifts = 0; }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.baseY);
    // 树干
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-4, -10, 8, 10);
    // 三层枝叶
    ctx.fillStyle = '#1f7a4d';
    for (let i = 0; i < 3; i++) {
      const w = 34 - i * 7;
      const y = -10 - i * 16;
      ctx.beginPath();
      ctx.moveTo(0, y - 18);
      ctx.lineTo(-w / 2, y);
      ctx.lineTo(w / 2, y);
      ctx.closePath();
      ctx.fill();
    }
    // 装饰球
    const dots = ['#ff5a5a', '#ffd166', '#7dd3fc'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = dots[i % 3];
      ctx.beginPath();
      ctx.arc(rnd(-10, 10), rnd(-38, -12), 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // 顶部星
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -46, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---------- 铲雪车 ----------
const PLOW_STYLES = [
  { body: '#f4b400', cabin: '#ffe08a' },
  { body: '#d94141', cabin: '#ffb3b3' },
  { body: '#e8a2c0', cabin: '#fff0f6' },
  { body: '#9fd6ff', cabin: '#e8f6ff' }
];

class Plow {
  constructor(W, groundY) {
    this.W = W; this.groundY = groundY;
    this.x = -80;
    this.dir = 1;
    this.active = false;
    this.speed = 120 * Cfg.plowSpeedScale;
  }
  start() { this.active = true; this.dir = 1; this.x = -80; worldStats.plowTrips++; }
  update(dt, world) {
    if (!this.active) return;
    this.x += this.dir * this.speed * dt;
    // 经过处清雪
    const pile = world.groundPile;
    const c0 = pile.colAt(this.x - 40);
    const c1 = pile.colAt(this.x + 40);
    if (c0 != null && c1 != null) {
      for (let c = c0; c <= c1; c++) pile.h[c] *= 0.85;
    }
    if (this.x > this.W + 80) this.active = false;
  }
  draw(ctx) {
    if (!this.active) return;
    const s = PLOW_STYLES[Cfg.plowStyle];
    const y = this.groundY;
    ctx.save();
    ctx.translate(this.x, y);
    // 车身
    ctx.fillStyle = s.body;
    ctx.fillRect(-28, -26, 44, 20);
    ctx.fillStyle = s.cabin;
    ctx.fillRect(6, -36, 22, 30);
    // 铲雪板
    ctx.fillStyle = '#5b6472';
    ctx.beginPath();
    ctx.moveTo(-28, -26); ctx.lineTo(-44, -4); ctx.lineTo(-28, -4);
    ctx.closePath(); ctx.fill();
    // 轮子
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(-16, -4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ---------- 圣诞老人驯鹿雪橇 ----------
class SantaSleigh {
  constructor(W, H) {
    this.W = W; this.H = H;
    this.active = false;
    this.x = -200;
    this.y = 90;
    this.t = 0;
  }
  launch() { this.active = true; this.x = -200; this.t = 0; }
  update(dt) {
    if (!this.active) return;
    this.t += dt;
    this.x += (this.W + 400) / Cfg.reindeerFlightDuration * dt;
    this.y = 90 + Math.sin(this.t * 2) * 12;
    if (this.x > this.W + 200) this.active = false;
  }
  draw(ctx) {
    if (!this.active) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    // 雪橇
    ctx.fillStyle = '#b23a3a';
    ctx.fillRect(-10, -6, 40, 8);
    // 圣诞老人
    ctx.fillStyle = '#d94141';
    ctx.beginPath(); ctx.arc(0, -16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, -20, 4, 0, Math.PI * 2); ctx.fill();
    // 驯鹿（简化两只）
    ctx.fillStyle = '#7a4a22';
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.ellipse(-30 - i * 22, -10, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-24 - i * 22, -16, 4, 0, Math.PI * 2); ctx.fill();
    }
    // 礼物抛撒
    if (Math.random() < 0.3) {
      worldBursts.push({ x: this.x + rnd(-20, 10), y: this.y + 6, vy: rnd(20, 50), life: 1, color: ['#ffd166', '#ff5a5a', '#8ce99a'][Math.floor(rnd(0, 3))] });
    }
    ctx.restore();
  }
}

// 礼物 / 碎屑粒子
const worldBursts = [];
