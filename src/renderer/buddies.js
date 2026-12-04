// 六位圣诞桌面伙伴（小狗 / 企鹅 / 麋鹿 / 姜饼人 / 北极熊 / 小精灵）
// 矢量绘制 + Q 弹拖拽、左右巡逻；高抛降落伞在首版以基础果冻拖拽实现。

const BUDDY_KINDS = [
  { id: 'puppy',      name: '小狗',   color: '#c98a4b', accent: '#7a4a22', speed: 46 },
  { id: 'penguin',    name: '企鹅',   color: '#2b3445', accent: '#f2f5fa', speed: 38 },
  { id: 'reindeer',   name: '麋鹿',   color: '#9a6b3f', accent: '#5b3a1e', speed: 48 },
  { id: 'gingerbread',name: '姜饼人', color: '#b87333', accent: '#e8d3a8', speed: 44 },
  { id: 'polarBear',  name: '北极熊', color: '#f4f7fb', accent: '#d7e2ee', speed: 40 },
  { id: 'elf',        name: '小精灵', color: '#3f9e5a', accent: '#e23b3b', speed: 52 }
];

class Buddy {
  constructor(kind, x, y, dir) {
    this.kind = kind;
    this.x = x; this.y = y;
    this.dir = dir;
    this.speed = kind.speed + rnd(-4, 5);
    this.dragging = false;
    this.vx = 0; this.vy = 0;
    this.animPhase = rnd(0, Math.PI * 2);
    this.scale = 1;
    this.parachute = false;
  }

  update(dt, world) {
    if (this.dragging) return;
    this.animPhase += dt * 4;
    this.x += this.dir * this.speed * dt;
    // 左右边界折返
    if (this.x < 40) { this.x = 40; this.dir = 1; }
    if (this.x > world.W - 40) { this.x = world.W - 40; this.dir = -1; }
    // 站在地面 / Dock 积雪上
    const dock = world.dockPile;
    let pile = world.groundPile;
    if (dock && this.x > dock.minX && this.x < dock.minX + dock.width) pile = dock;
    const c = pile.colAt(this.x);
    if (c != null) this.y = pile.surface(c) - 16;
    // 果冻呼吸缩放
    this.scale = 1 + Math.sin(this.animPhase) * 0.04;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.dir * this.scale, this.scale);
    drawBuddyBody(ctx, this.kind);
    ctx.restore();
  }
}

function drawBuddyBody(ctx, kind) {
  const c = kind.color, a = kind.accent;
  ctx.lineWidth = 1.5;
  // 身体
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // 肚子
  ctx.fillStyle = a;
  ctx.beginPath();
  ctx.ellipse(0, 3, 8, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // 头
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(0, -16, 10, 0, Math.PI * 2);
  ctx.fill();

  // 耳朵 / 角 / 帽子，按种类区分
  if (kind.id === 'puppy' || kind.id === 'reindeer') {
    ctx.fillStyle = a;
    ctx.beginPath(); ctx.ellipse(-8, -22, 4, 6, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -22, 4, 6, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  if (kind.id === 'reindeer') {
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(-11, -32); ctx.moveTo(-11, -29); ctx.lineTo(-14, -32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(11, -32); ctx.moveTo(11, -29); ctx.lineTo(14, -32); ctx.stroke();
  }
  if (kind.id === 'penguin') {
    ctx.fillStyle = '#f2f5fa';
    ctx.beginPath(); ctx.ellipse(0, 2, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5a623';
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(-3, -11); ctx.lineTo(3, -11); ctx.closePath(); ctx.fill();
  }
  if (kind.id === 'elf') {
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(0, -32); ctx.lineTo(10, -20); ctx.closePath(); ctx.fill();
  }
  if (kind.id === 'gingerbread') {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-3, -17, 1.2, 0, Math.PI * 2); ctx.arc(3, -17, 1.2, 0, Math.PI * 2); ctx.fill();
  }

  // 眼睛
  ctx.fillStyle = '#1b2230';
  ctx.beginPath(); ctx.arc(-3.5, -17, 1.4, 0, Math.PI * 2); ctx.arc(3.5, -17, 1.4, 0, Math.PI * 2); ctx.fill();
}
