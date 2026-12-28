import Phaser from 'phaser';
import { GameCallbacks } from './types';

interface Asteroid {
  container: Phaser.GameObjects.Container;
  bodyRect: Phaser.GameObjects.Graphics;
  value: number;
  isCorrect: boolean;
  speed: number;
}

interface Star {
  x: number;
  y: number;
  speed: number;
  radius: number;
  alpha: number;
}

export class MathBlasterScene extends Phaser.Scene {
  private callbacks: GameCallbacks;
  private widthPx = 800;
  private heightPx = 500;
  private score = 0;
  private lives = 3;
  private combo = 0;
  private maxCombo = 0;
  private level = 1;
  private currentQuestion = '';
  private currentAnswer = 0;
  private asteroids: Asteroid[] = [];
  private stars: Star[] = [];
  private starGraphics!: Phaser.GameObjects.Graphics;
  private ship!: Phaser.GameObjects.Container;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private questionText!: Phaser.GameObjects.Text;
  private fireCooldown = 0;
  private waveLocked = false;
  private gameEnded = false;

  constructor(callbacks: GameCallbacks) {
    super({ key: 'MathBlasterScene' });
    this.callbacks = callbacks;
  }

  create() {
    this.widthPx = this.scale.width || 800;
    this.heightPx = this.scale.height || 500;
    this.score = 0;
    this.lives = 3;
    this.combo = 0;
    this.maxCombo = 0;
    this.level = 1;
    this.gameEnded = false;
    this.waveLocked = false;
    this.asteroids = [];

    // Cosmic background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x13082e, 0x1e1147, 0x3b1273, 0x240b4d, 1);
    bg.fillRect(0, 0, this.widthPx, this.heightPx);

    // Subtle nebula glow circles
    const nebula = this.add.graphics();
    nebula.fillStyle(0x8135e8, 0.16);
    nebula.fillCircle(this.widthPx * 0.2, this.heightPx * 0.3, 180);
    nebula.fillStyle(0x0ea5e9, 0.13);
    nebula.fillCircle(this.widthPx * 0.82, this.heightPx * 0.25, 160);
    nebula.fillStyle(0xf59e0b, 0.08);
    nebula.fillCircle(this.widthPx * 0.5, this.heightPx * 0.78, 190);

    // Starfield
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: Math.random() * this.widthPx,
        y: Math.random() * this.heightPx,
        speed: 18 + Math.random() * 52,
        radius: Math.random() * 1.9 + 0.6,
        alpha: 0.3 + Math.random() * 0.7,
      });
    }
    this.starGraphics = this.add.graphics();

    // Question Banner inside arena
    const banner = this.add.graphics();
    banner.fillStyle(0x1b0f3f, 0.82);
    banner.lineStyle(2, 0xa855f7, 0.75);
    banner.fillRoundedRect(this.widthPx / 2 - 170, 14, 340, 56, 20);
    banner.strokeRoundedRect(this.widthPx / 2 - 170, 14, 340, 56, 20);

    this.questionText = this.add
      .text(this.widthPx / 2, 42, '', {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(0.5);

    // Player Ship
    this.ship = this.createShip(this.widthPx / 2, this.heightPx - 58);

    // Keyboard & Pointer controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.gameEnded) return;
      this.ship.x = Phaser.Math.Clamp(pointer.x, 48, this.widthPx - 48);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.gameEnded || this.waveLocked) return;
      // Move ship subtly toward pointer and fire!
      this.tweens.add({
        targets: this.ship,
        x: Phaser.Math.Clamp(pointer.x, 48, this.widthPx - 48),
        duration: 90,
      });
      this.fireLaser(pointer.x);
    });

    this.spawnWave();
    this.emitHud('Click or shoot the right answer!');
  }

  private createShip(x: number, y: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const thruster = this.add.graphics();
    thruster.fillStyle(0xf59e0b, 0.9);
    thruster.fillTriangle(-9, 18, 9, 18, 0, 36);
    thruster.fillStyle(0xfef08a, 0.95);
    thruster.fillTriangle(-5, 18, 5, 18, 0, 28);

    const body = this.add.graphics();
    body.fillStyle(0x7c3aed, 1);
    body.fillTriangle(-24, 18, 24, 18, 0, -24);
    body.lineStyle(2, 0xc4b5fd, 1);
    body.strokeTriangle(-24, 18, 24, 18, 0, -24);

    // Wings
    body.fillStyle(0x38bdf8, 1);
    body.fillTriangle(-24, 18, -32, 22, -14, 2);
    body.fillTriangle(24, 18, 32, 22, 14, 2);

    // Cockpit
    body.fillStyle(0x38bdf8, 0.95);
    body.fillCircle(0, 0, 7);
    body.fillStyle(0xffffff, 0.7);
    body.fillCircle(-2, -2, 2.5);

    c.add([thruster, body]);
    this.tweens.add({
      targets: thruster,
      scaleY: 1.35,
      alpha: 0.75,
      duration: 140,
      yoyo: true,
      repeat: -1,
    });
    return c;
  }

  private generateProblem(): { text: string; answer: number; options: number[] } {
    const ops = this.level >= 3 ? ['+', '−', '×', '÷'] : this.level >= 2 ? ['+', '−', '×'] : ['+', '−'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = 0;
    let b = 0;
    let ans = 0;

    if (op === '+') {
      a = 4 + Math.floor(Math.random() * (12 + this.level * 5));
      b = 3 + Math.floor(Math.random() * (12 + this.level * 4));
      ans = a + b;
    } else if (op === '−') {
      b = 2 + Math.floor(Math.random() * (10 + this.level * 3));
      ans = 3 + Math.floor(Math.random() * (12 + this.level * 3));
      a = ans + b;
    } else if (op === '×') {
      a = 2 + Math.floor(Math.random() * Math.min(11, 5 + this.level));
      b = 2 + Math.floor(Math.random() * 9);
      ans = a * b;
    } else {
      b = 2 + Math.floor(Math.random() * 8);
      ans = 2 + Math.floor(Math.random() * 10);
      a = b * ans;
    }

    const set = new Set<number>([ans]);
    while (set.size < 3) {
      const delta = (Math.floor(Math.random() * 5) + 1) * (Math.random() > 0.5 ? 1 : -1);
      const fake = Math.max(0, ans + delta);
      if (fake !== ans) set.add(fake);
    }

    const options = Array.from(set).sort(() => Math.random() - 0.5);
    return { text: `${a} ${op} ${b} = ?`, answer: ans, options };
  }

  private clearAsteroids() {
    for (const ast of this.asteroids) {
      ast.container.destroy();
    }
    this.asteroids = [];
  }

  private spawnWave() {
    this.clearAsteroids();
    const prob = this.generateProblem();
    this.currentQuestion = prob.text;
    this.currentAnswer = prob.answer;
    this.questionText.setText(prob.text);
    this.waveLocked = false;

    const laneXs = [this.widthPx * 0.22, this.widthPx * 0.5, this.widthPx * 0.78];
    const palette = [
      { fill: 0x5b21b6, stroke: 0xd8b4fe },
      { fill: 0x0369a1, stroke: 0x7dd3fc },
      { fill: 0x9d174d, stroke: 0xf9a8d4 },
    ];

    prob.options.forEach((val, i) => {
      const x = laneXs[i];
      const y = 104 + Math.random() * 16;
      const container = this.add.container(x, y);

      const g = this.add.graphics();
      const colors = palette[i % palette.length];
      g.fillStyle(colors.fill, 0.95);
      g.lineStyle(3, colors.stroke, 1);
      g.fillRoundedRect(-56, -32, 112, 64, 24);
      g.strokeRoundedRect(-56, -32, 112, 64, 24);

      const txt = this.add
        .text(0, 0, `${val}`, {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: '26px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      container.add([g, txt]);
      container.setSize(112, 64);
      container.setInteractive({ useHandCursor: true });

      const ast: Asteroid = {
        container,
        bodyRect: g,
        value: val,
        isCorrect: val === prob.answer,
        speed: 26 + this.level * 6.5,
      };

      container.on('pointerdown', () => {
        if (this.gameEnded || this.waveLocked) return;
        this.fireLaserAtAsteroid(ast);
      });

      this.asteroids.push(ast);
    });

    this.emitHud();
  }

  private fireLaser(targetX?: number) {
    if (this.fireCooldown > 0 || this.gameEnded || this.waveLocked) return;
    this.fireCooldown = 180;

    // Pick closest asteroid to ship/target x
    const aimX = targetX ?? this.ship.x;
    let closest: Asteroid | null = null;
    let minDist = Infinity;
    for (const ast of this.asteroids) {
      const d = Math.abs(ast.container.x - aimX);
      if (d < minDist && d < 110) {
        minDist = d;
        closest = ast;
      }
    }

    if (closest) {
      this.fireLaserAtAsteroid(closest);
    } else {
      // Visual laser straight up
      const bolt = this.add.rectangle(this.ship.x, this.ship.y - 26, 6, 26, 0x38bdf8);
      this.tweens.add({
        targets: bolt,
        y: -30,
        duration: 280,
        onComplete: () => bolt.destroy(),
      });
    }
  }

  private fireLaserAtAsteroid(ast: Asteroid) {
    this.waveLocked = true;
    const beam = this.add.graphics();
    beam.lineStyle(5, 0xfef08a, 1);
    beam.lineBetween(this.ship.x, this.ship.y - 22, ast.container.x, ast.container.y);
    beam.lineStyle(10, 0x38bdf8, 0.35);
    beam.lineBetween(this.ship.x, this.ship.y - 22, ast.container.x, ast.container.y);
    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 180,
      onComplete: () => beam.destroy(),
    });

    if (ast.isCorrect) {
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const pts = 50 + Math.min(this.combo, 5) * 15;
      this.score += pts;
      this.level = Math.floor(this.score / 220) + 1;

      this.burstParticles(ast.container.x, ast.container.y, 0xfbbf24, 16);
      this.burstParticles(ast.container.x, ast.container.y, 0x34d399, 10);
      this.showFloatText(ast.container.x, ast.container.y, `+${pts}`, '#4ade80');
      this.cameras.main.shake(90, 0.004);
      this.emitHud(`Boom! ${this.combo}× Combo!`);
    } else {
      this.combo = 0;
      this.lives -= 1;
      this.burstParticles(ast.container.x, ast.container.y, 0xf43f5e, 14);
      this.showFloatText(ast.container.x, ast.container.y, `Ans: ${this.currentAnswer}`, '#fb7185');
      this.cameras.main.shake(180, 0.012);
      this.emitHud(`Oops! Correct answer was ${this.currentAnswer}`);
    }

    ast.container.destroy();
    if (this.lives <= 0) {
      this.finishGame();
      return;
    }

    this.time.delayedCall(480, () => {
      if (!this.gameEnded) this.spawnWave();
    });
  }

  private burstParticles(x: number, y: number, color: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(x, y, 3 + Math.random() * 4, color);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 35 + Math.random() * 55;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 420 + Math.random() * 180,
        onComplete: () => p.destroy(),
      });
    }
  }

  private showFloatText(x: number, y: number, msg: string, color: string) {
    const t = this.add
      .text(x, y, msg, {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color,
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: t,
      y: y - 55,
      alpha: 0,
      duration: 650,
      onComplete: () => t.destroy(),
    });
  }

  private emitHud(feedback?: string) {
    this.callbacks.onHudUpdate({
      score: this.score,
      lives: this.lives,
      maxLives: 3,
      combo: this.combo,
      level: this.level,
      prompt: this.currentQuestion,
      feedback,
    });
  }

  private finishGame() {
    this.gameEnded = true;
    this.clearAsteroids();
    const xpEarned = Math.min(260, 40 + Math.round(this.score * 0.55));
    const coinsEarned = Math.min(70, 12 + Math.round(this.score * 0.14));
    this.callbacks.onGameOver({
      score: this.score,
      maxCombo: this.maxCombo,
      won: this.score >= 200,
      xpEarned,
      coinsEarned,
      summary: `Reached Wave Level ${this.level} with a max ${this.maxCombo}× streak!`,
    });
  }

  update(_time: number, delta: number) {
    const dt = delta / 1000;
    this.fireCooldown = Math.max(0, this.fireCooldown - delta);

    // Animate starfield
    this.starGraphics.clear();
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > this.heightPx) {
        s.y = -4;
        s.x = Math.random() * this.widthPx;
      }
      this.starGraphics.fillStyle(0xffffff, s.alpha);
      this.starGraphics.fillCircle(s.x, s.y, s.radius);
    }

    if (this.gameEnded) return;

    // Keyboard ship movement
    if (this.cursors) {
      if (this.cursors.left?.isDown) {
        this.ship.x = Math.max(48, this.ship.x - 420 * dt);
      } else if (this.cursors.right?.isDown) {
        this.ship.x = Math.min(this.widthPx - 48, this.ship.x + 420 * dt);
      }
    }
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.fireLaser();
    }

    // Move asteroids down
    if (!this.waveLocked) {
      for (const ast of this.asteroids) {
        ast.container.y += ast.speed * dt;
        if (ast.container.y > this.heightPx - 105) {
          this.waveLocked = true;
          this.combo = 0;
          this.lives -= 1;
          this.cameras.main.shake(180, 0.012);
          this.emitHud(`Missed! Answer was ${this.currentAnswer}`);
          if (this.lives <= 0) {
            this.finishGame();
          } else {
            this.time.delayedCall(450, () => {
              if (!this.gameEnded) this.spawnWave();
            });
          }
          break;
        }
      }
    }
  }
}
