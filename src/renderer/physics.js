// 飘雪、积雪高度图、雪球 / 雪人物理（Web Canvas 重写，参数对齐原 SnowPhysics.swift / SnowScene.swift）

// ---------- 积雪堆（高度图） ----------
class Pile {
  constructor(minX, topY, width, maxH) {
    this.minX = minX;
    this.topY = topY;
    this.width = width;
    this.maxH = maxH;
    const n = Math.max(1, Math.ceil(width / Cfg.colW));
    this.h = new Array(n).fill(0);
    this.caps = Pile.makeCaps(n, maxH);
  }

  static makeCaps(n, maxH) {
    const caps = new Array(n);
    for (let i = 0; i < n; i++) {
      const edgeDist = Math.min(i + 0.5, n - i - 0.5) * Cfg.colW;
      const t = Math.min(1, edgeDist / (maxH * 2.2));
      caps[i] = maxH * Math.sqrt(t);
    }
    return caps;
  }

  get count() { return this.h.length; }
  colAt(x) {
    const c = Math.floor((x - this.minX) / Cfg.colW);
    return (c >= 0 && c < this.count) ? c : null;
  }
  colX(c) { return this.minX + (c + 0.5) * Cfg.colW; }
  surface(c) { return this.topY + this.h[c]; }
  total() { return this.h.reduce((a, b) => a + b, 0); }

  add(c, amount) {
    const spread = [[0, 1], [-1, 0.75], [1, 0.75], [-2, 0.45], [2, 0.45], [-3, 0.2], [3, 0.2]];
    for (const [o, w] of spread) {
      const i = c + o;
      if (i < 0 || i >= this.count) continue;
      this.h[i] = Math.min(this.caps[i], this.h[i] + amount * w);
    }
  }

  relax() {
    let moved = false;
    for (let i = 0; i < this.count - 1; i++) {
      const d = this.h[i] - this.h[i + 1];
      if (Math.abs(d) > 1.0) {
        const m = (Math.abs(d) - 1.0) * 0.3 * (d > 0 ? 1 : -1);
        this.h[i] = Math.max(0, Math.min(this.caps[i], this.h[i] - m));
        this.h[i + 1] = Math.max(0, Math.min(this.caps[i + 1], this.h[i + 1] + m));
        if (Math.abs(m) > 0.02) moved = true;
      }
    }
    return moved;
  }

  clear() { this.h.fill(0); }

  draw(ctx) {
    if (this.total() < 0.5) return;
    // 夜蓝底影
    ctx.beginPath();
    ctx.moveTo(this.minX, this.topY);
    for (let c = 0; c < this.count; c++) {
      ctx.lineTo(this.colX(c), this.topY + this.h[c] - 1.5);
    }
    ctx.lineTo(this.minX + this.width, this.topY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(133, 158, 219, 0.9)';
    ctx.fill();

    // 暖白雪体
    ctx.beginPath();
    ctx.moveTo(this.minX, this.topY);
    const topPath = [];
    for (let c = 0; c < this.count; c++) {
      ctx.lineTo(this.colX(c), this.topY + this.h[c]);
      topPath.push({ x: this.colX(c), y: this.topY + this.h[c] });
    }
    ctx.lineTo(this.minX + this.width, this.topY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 252, 244, 0.97)';
    ctx.fill();

    // 顶部暖金边
    ctx.beginPath();
    let started = false;
    for (const p of topPath) {
      if (this.h[topPath.indexOf(p)] > 0.6) {
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      } else started = false;
    }
    ctx.strokeStyle = 'rgba(255, 219, 133, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

// ---------- 雪花 ----------
class Flake {
  constructor(W, H, layerIdx) {
    const L = Cfg.layers[layerIdx];
    this.layer = layerIdx;
    this.x = rnd(0, W);
    this.y = rnd(-H, 0);
    this.size = rnd(L.size[0], L.size[1]) * Cfg.flakeSizeScale;
    this.vy = rnd(L.speed[0], L.speed[1]) * Cfg.fallSpeed;
    this.alpha = rnd(L.alpha[0], L.alpha[1]);
    this.swayAmp = rnd(L.sway[0], L.sway[1]);
    this.swayFreq = rnd(0.6, 1.4);
    this.phase = rnd(0, Math.PI * 2);
    this.windFactor = L.wind;
    this.sparkle = Math.random() < 0.12;
    this.inFront = layerIdx === 2 && Math.random() < 0.45;
  }

  update(dt, t, W, H) {
    const gust = Math.sin(t * 0.7 + this.phase) * Cfg.gustScale;
    const wx = (Cfg.windBias * 40 + gust * 12) * this.windFactor;
    this.x += (wx + Math.sin(t * this.swayFreq + this.phase) * this.swayAmp * 0.4) * dt;
    this.y += this.vy * dt;
    if (this.x < -20) this.x = W + 20;
    if (this.x > W + 20) this.x = -20;
  }

  draw(ctx) {
    ctx.globalAlpha = this.alpha;
    if (this.sparkle) {
      drawCrystalFlake(ctx, this.x, this.y, this.size);
    } else {
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
      g.addColorStop(0, 'rgba(255,255,252,1)');
      g.addColorStop(0.6, 'rgba(255,246,224,0.72)');
      g.addColorStop(1, 'rgba(255,214,133,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawCrystalFlake(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(255,255,248,0.98)';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, r * 0.32);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const dx = Math.cos(a), dy = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx * r, dy * r);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------- 雪球 / 雪人 ----------
class Snowball {
  constructor(x, y, r) {
    this.x = x; this.y = y; this.r = r || Cfg.ballStartRadius;
    this.vx = 0; this.vy = 0;
    this.falling = false;
    this.dragging = false;
    this.restPile = null;     // 承托面
    this.below = null;        // 雪人下层球
    this.isSnowman = false;
    this.roll = rnd(0, Math.PI * 2);
    this.slideVx = 0;
    this.dead = false;
    this.spin = 0;
  }

  grow(dt) {
    if (this.r < Cfg.ballMaxRadius) this.r = Math.min(Cfg.ballMaxRadius, this.r + dt * 2.2);
  }

  drop(vx, vy) {
    this.falling = true;
    this.dragging = false;
    this.restPile = null;
    this.below = null;
    this.vx = vx; this.vy = vy;
  }

  update(dt, world) {
    if (this.dragging) return;
    if (this.falling) {
      this.vy += Cfg.gravity * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.spin += this.vx * dt / Math.max(4, this.r);

      const groundY = world.groundPile.surface(world.groundPile.colAt(this.x) ?? 0);
      const dockY = world.dockPile && world.dockPile.colAt(this.x) != null
        ? world.dockPile.surface(world.dockPile.colAt(this.x)) : -Infinity;
      const restY = Math.max(groundY, dockY);

      if (this.y + this.r >= restY) {
        this.y = restY - this.r;
        this.falling = false;
        this.restPile = this.y === groundY ? world.groundPile : world.dockPile;
        // 高速坠落碎裂
        if (this.vy > 420) { this.dead = true; world.spawnBurst(this.x, this.y, 10); return; }
        this.vx *= 0.6;
      }
      if (this.x < this.r || this.x > world.W - this.r) { this.vx *= -0.7; this.x = clamp(this.x, this.r, world.W - this.r); }
    } else {
      // 在承托面上滚动
      const pile = this.restPile || world.groundPile;
      const c = pile.colAt(this.x);
      if (c != null) {
        const sy = pile.surface(c);
        this.y = sy - this.r;
      }
      this.x += this.slideVx * dt;
      this.slideVx *= Math.pow(0.2, dt);
      this.spin += this.slideVx * dt / Math.max(4, this.r);
    }
  }

  tryStack(balls, world) {
    if (this.isSnowman || this.below) return false;
    for (const other of balls) {
      if (other === this || other.isSnowman || other.below) continue;
      const dx = this.x - other.x;
      const dy = this.y - other.y;
      const dist = Math.hypot(dx, dy);
      if (dist < (this.r + other.r) * 0.9 && dy < -other.r * 0.4) {
        this.below = other;
        this.falling = false;
        this.y = other.y - other.r - this.r * 0.7;
        other.onTop = this;
        this.checkSnowman(balls, world);
        return true;
      }
    }
    return false;
  }

  checkSnowman(balls, world) {
    // 三颗叠放 -> 合成雪人
    const bottom = this.below ? this.below.below || this.below : null;
    if (this.below && bottom) {
      this.isSnowman = true;
      this.below.isSnowman = true;
      bottom.isSnowman = true;
      worldStats.snowmenBuilt++;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    // 球体受光
    const g = ctx.createRadialGradient(-this.r * 0.3, -this.r * 0.35, 0, 0, 0, this.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#eff4ff');
    g.addColorStop(1, '#aebddd');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, Math.PI * 2);
    ctx.fill();

    // 滚动斑点
    ctx.save();
    ctx.rotate(this.spin);
    ctx.fillStyle = 'rgba(105,120,150,0.35)';
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * this.r * 0.5, Math.sin(a) * this.r * 0.5, this.r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 雪人装饰：胡萝卜鼻 + 红围巾（顶层球）
    if (this.isSnowman && this.below) {
      ctx.fillStyle = '#e23b3b';
      ctx.fillRect(-this.r * 0.7, this.r * 0.1, this.r * 1.4, this.r * 0.35);
      ctx.fillStyle = '#f5822a';
      ctx.beginPath();
      ctx.moveTo(this.r * 0.2, -this.r * 0.1);
      ctx.lineTo(this.r * 0.9, -this.r * 0.02);
      ctx.lineTo(this.r * 0.2, this.r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(-this.r * 0.25, -this.r * 0.2, this.r * 0.08, 0, Math.PI * 2);
      ctx.arc(this.r * 0.25, -this.r * 0.2, this.r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

const worldStats = { flakesLanded: 0, snowmenBuilt: 0, plowTrips: 0 };
