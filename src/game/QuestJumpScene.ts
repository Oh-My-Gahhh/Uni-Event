import Phaser from 'phaser';
import { GameCallbacks } from './types';

interface PlatformObj {
  x: number;
  y: number;
  w: number;
  h: number;
  g: Phaser.GameObjects.Graphics;
}

interface Collectible {
  x: number;
  y: number;
  type: 'star' | 'gem' | 'spike';
  obj: Phaser.GameObjects.GameObject;
  taken?: boolean;
}

export class QuestJumpScene extends Phaser.Scene {
  private callbacks: GameCallbacks;
  private widthPx = 800;
  private heightPx = 500;
  private player!: Phaser.GameObjects.Container;
  private playerY = 260;
  private playerVy = 0;
  private readonly playerX = 160;
  private readonly gravity = 1580;
  private jumpsUsed = 0;
  private platforms: PlatformObj[] = [];
  private items: Collectible[] = [];
  private clouds: Phaser.GameObjects.Container[] = [];
  private score = 0;
  private lives = 3;
  private combo = 0;
  private maxCombo = 0;
  private speed = 250;
  private invulnTimer = 0;
  private gameEnded = false;
  private distScore = 0;
  private lastGrounded = false;
  private jumpKey!: Phaser.Input.Keyboard.Key;
  private upKey!: Phaser.Input.Keyboard.Key;

  constructor(callbacks: GameCallbacks) {
    super({ key: 'QuestJumpScene' });
    this.callbacks = callbacks;
  }

  create() {
    this.widthPx = this.scale.width || 800;
    this.heightPx = this.scale.height || 500;
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.maxCombo = 0;
    this.speed = 255;
    this.invulnTimer = 0;
    this.gameEnded = false;
    this.distScore = 0;
    this.platforms = [];
    this.items = [];
    this.clouds = [];

    // Vibrant sky gradient
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x4c1d95, 0x6d28d9, 0x0ea5e9, 0x38bdf8, 1);
    bg.fillRect(0, 0, this.widthPx, this.heightPx);

    // Sun glow
    const sun = this.add.graphics();
    sun.fillStyle(0xfef08a, 0.25);
    sun.fillCircle(this.widthPx - 120, 95, 78);
    sun.fillStyle(0xfde047, 0.85);
    sun.fillCircle(this.widthPx - 120, 95, 42);

    // Parallax clouds
    for (let i = 0; i < 6; i++) {
      const c = this.add.container(Math.random() * this.widthPx, 60 + Math.random() * 140);
      const cg = this.add.graphics();
      cg.fillStyle(0xffffff, 0.22);
      cg.fillCircle(0, 0, 26);
      cg.fillCircle(24, -6, 30);
      cg.fillCircle(50, 2, 22);
      c.add(cg);
      this.clouds.push(c);
    }

    // Starting wide island
    this.spawnPlatform(0, 390, 420);
    this.spawnPlatform(480, 355, 210);
    this.spawnPlatform(750, 315, 200);

    // Player character (QuestLearn hero orb)
    this.playerY = 300;
    this.playerVy = 0;
    this.player = this.createHero(this.playerX, this.playerY);

    // Hint text inside sky
    this.add
      .text(this.widthPx / 2, 34, 'SPACE / ↑ / CLICK TO JUMP & DOUBLE-JUMP!', {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fef9c3',
      })
      .setOrigin(0.5);

    if (this.input.keyboard) {
      this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.upKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    }

    this.input.on('pointerdown', () => this.tryJump());
    this.emitHud('Grab gold stars & double-jump hazards!');
  }

  private createHero(x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    // Cape
    g.fillStyle(0xf43f5e, 1);
    g.fillTriangle(-6, -2, -28, 12, -16, 20);
    // Body circle
    g.fillStyle(0xfbbf24, 1);
    g.lineStyle(3, 0xffffff, 1);
    g.fillCircle(0, 0, 20);
    g.strokeCircle(0, 0, 20);
    // Eyes
    g.fillStyle(0x1e1433, 1);
    g.fillCircle(7, -4, 3.2);
    g.fillCircle(14, -4, 2.8);
    // Smile
    g.lineStyle(2.5, 0x1e1433, 1);
    g.beginPath();
    g.arc(9, 2, 6, 0.2, Math.PI - 0.5);
    g.strokePath();
    c.add(g);
    return c;
  }

  private spawnPlatform(x: number, y: number, w: number) {
    const h = 28;
    const g = this.add.graphics();
    // Island rock base
    g.fillStyle(0x5b21b6, 1);
    g.fillRoundedRect(0, 10, w, h + 16, 14);
    // Lush emerald top grass
    g.fillStyle(0x10b981, 1);
    g.fillRoundedRect(0, 0, w, 18, 9);
    g.fillStyle(0x6ee7b7, 0.65);
    g.fillRoundedRect(6, 2, w - 12, 5, 3);
    g.x = x;
    g.y = y;

    this.platforms.push({ x, y, w, h, g });

    // Populate with stars / bonus gems / occasional hazard
    if (x > 300) {
      const starCount = Math.random() > 0.35 ? 2 : 1;
      for (let i = 0; i < starCount; i++) {
        const sx = x + w * (0.28 + i * 0.42);
        const sy = y - 42 - (i % 2) * 28;
        const isGem = Math.random() > 0.78;
        const txt = this.add
          .text(sx, sy, isGem ? '💎' : '⭐', { fontSize: isGem ? '26px' : '24px' })
          .setOrigin(0.5);
        this.items.push({ x: sx, y: sy, type: isGem ? 'gem' : 'star', obj: txt });
      }
      if (w >= 190 && Math.random() > 0.55) {
        const hx = x + w * 0.52;
        const hy = y - 14;
        const spike = this.add.text(hx, hy, '🔺', { fontSize: '24px' }).setOrigin(0.5);
        this.items.push({ x: hx, y: hy, type: 'spike', obj: spike });
      }
    }
  }

  private tryJump() {
    if (this.gameEnded) return;
    if (this.jumpsUsed < 2) {
      this.playerVy = this.jumpsUsed === 0 ? -590 : -520;
      this.jumpsUsed += 1;
      this.burst(this.playerX, this.playerY + 18, this.jumpsUsed === 1 ? 0xffffff : 0xfde047, 6);
    }
  }

  private burst(x: number, y: number, color: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(x, y, 4, color);
      this.tweens.add({
        targets: p,
        x: x + (Math.random() - 0.5) * 60,
        y: y + Math.random() * 35,
        alpha: 0,
        duration: 320,
        onComplete: () => p.destroy(),
      });
    }
  }

  private takeDamage(msg: string) {
    if (this.invulnTimer > 0) return;
    this.lives -= 1;
    this.combo = 0;
    this.invulnTimer = 1.2;
    this.cameras.main.shake(170, 0.012);
    this.emitHud(msg);
    if (this.lives <= 0) {
      this.gameEnded = true;
      this.callbacks.onGameOver({
        score: this.score,
        maxCombo: this.maxCombo,
        won: this.score >= 200,
        xpEarned: Math.min(280, 45 + Math.round(this.score * 0.6)),
        coinsEarned: Math.min(75, 14 + Math.round(this.score * 0.16)),
        summary: `Soared across the sky islands with ${this.score} points!`,
      });
    }
  }

  private emitHud(feedback?: string) {
    this.callbacks.onHudUpdate({
      score: this.score,
      lives: this.lives,
      maxLives: 3,
      combo: this.combo,
      level: Math.floor(this.score / 180) + 1,
      feedback,
    });
  }

  update(_time: number, delta: number) {
    if (this.gameEnded) return;
    const dt = Math.min(0.05, delta / 1000);

    if (
      (this.jumpKey && Phaser.Input.Keyboard.JustDown(this.jumpKey)) ||
      (this.upKey && Phaser.Input.Keyboard.JustDown(this.upKey))
    ) {
      this.tryJump();
    }

    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.player.alpha = this.invulnTimer > 0 ? (Math.floor(this.invulnTimer * 12) % 2 === 0 ? 0.35 : 1) : 1;

    // Gradually ramp speed
    this.speed = Math.min(410, 255 + this.distScore * 0.18);
    this.distScore += dt * 12;

    // Move clouds
    for (const c of this.clouds) {
      c.x -= this.speed * 0.18 * dt;
      if (c.x < -80) c.x = this.widthPx + 80;
    }

    // Move platforms
    let rightmostEnd = 0;
    for (const p of this.platforms) {
      p.x -= this.speed * dt;
      p.g.x = p.x;
      if (p.x + p.w > rightmostEnd) rightmostEnd = p.x + p.w;
    }
    // Destroy offscreen
    while (this.platforms.length > 0 && this.platforms[0].x + this.platforms[0].w < -60) {
      const removed = this.platforms.shift();
      removed?.g.destroy();
    }
    if (rightmostEnd < this.widthPx + 180) {
      const gap = 82 + Math.random() * 88;
      const nextY = Phaser.Math.Clamp(260 + Math.random() * 145, 250, 415);
      const nextW = 165 + Math.random() * 115;
      this.spawnPlatform(rightmostEnd + gap, nextY, nextW);
    }

    // Physics
    const prevY = this.playerY;
    this.playerVy += this.gravity * dt;
    this.playerY += this.playerVy * dt;

    let grounded = false;
    if (this.playerVy >= 0) {
      for (const p of this.platforms) {
        const withinX = this.playerX + 14 > p.x && this.playerX - 14 < p.x + p.w;
        const crossedTop = prevY + 20 <= p.y + 12 && this.playerY + 20 >= p.y;
        if (withinX && crossedTop) {
          this.playerY = p.y - 20;
          this.playerVy = 0;
          this.jumpsUsed = 0;
          grounded = true;
          break;
        }
      }
    }
    this.lastGrounded = grounded;
    void this.lastGrounded;

    this.player.y = this.playerY;
    this.player.angle = grounded ? 0 : Phaser.Math.Clamp(this.playerVy * 0.04, -18, 22);

    // Fell off screen
    if (this.playerY > this.heightPx + 50) {
      this.playerY = 180;
      this.playerVy = 0;
      this.jumpsUsed = 0;
      this.takeDamage('Fell off the islands! Watch the gap.');
    }

    // Move & collect items
    for (const item of this.items) {
      item.x -= this.speed * dt;
      (item.obj as Phaser.GameObjects.Text).x = item.x;
      if (!item.taken) {
        const dist = Phaser.Math.Distance.Between(this.playerX, this.playerY, item.x, item.y);
        if (dist < 34) {
          if (item.type === 'spike') {
            item.taken = true;
            this.takeDamage('Ouch! Double-jump over red spikes.');
          } else {
            item.taken = true;
            item.obj.destroy();
            this.combo += 1;
            this.maxCombo = Math.max(this.maxCombo, this.combo);
            const pts = item.type === 'gem' ? 50 : 25;
            this.score += pts;
            this.burst(item.x, item.y, item.type === 'gem' ? 0x38bdf8 : 0xfde047, 8);
            this.emitHud(item.type === 'gem' ? 'Knowledge Gem +50!' : `Star +${pts}!`);
          }
        }
      }
    }
    this.items = this.items.filter((i) => {
      if (i.x < -60) {
        if (!i.taken) i.obj.destroy();
        return false;
      }
      return true;
    });
  }
}
