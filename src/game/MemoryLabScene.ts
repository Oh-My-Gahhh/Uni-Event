import Phaser from 'phaser';
import { GameCallbacks } from './types';

interface CardData {
  pairId: number;
  label: string;
  accent: number;
}

interface CardObj {
  data: CardData;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
  flipped: boolean;
  matched: boolean;
}

const PAIRS: { a: string; b: string; accent: number }[] = [
  { a: 'H₂O', b: 'Water', accent: 0x0ea5e9 },
  { a: 'F = m · a', b: 'Newton 2nd', accent: 0x8b5cf6 },
  { a: 'O(log n)', b: 'Binary Search', accent: 0x10b981 },
  { a: 'V = I · R', b: 'Ohm’s Law', accent: 0xf59e0b },
  { a: 'ATP', b: 'Cell Energy', accent: 0xf43f5e },
  { a: 'sin²+cos²', b: 'Equals 1', accent: 0x6366f1 },
];

export class MemoryLabScene extends Phaser.Scene {
  private callbacks: GameCallbacks;
  private cards: CardObj[] = [];
  private openCards: CardObj[] = [];
  private locked = false;
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private moves = 0;
  private matchedPairs = 0;

  constructor(callbacks: GameCallbacks) {
    super({ key: 'MemoryLabScene' });
    this.callbacks = callbacks;
  }

  create() {
    const w = this.scale.width || 800;
    const h = this.scale.height || 500;
    this.cards = [];
    this.openCards = [];
    this.locked = false;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.moves = 0;
    this.matchedPairs = 0;

    // Bright lab backdrop
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0c4a6e, 0x0f766e, 0x312e81, 0x1e1b4b, 1);
    bg.fillRect(0, 0, w, h);

    // Subtle grid lines
    bg.lineStyle(1, 0xffffff, 0.06);
    for (let x = 0; x < w; x += 40) bg.lineBetween(x, 0, x, h);
    for (let y = 0; y < h; y += 40) bg.lineBetween(0, y, w, y);

    // Header text inside canvas
    this.add
      .text(w / 2, 34, 'MATCH EACH STEM CONCEPT WITH ITS PARTNER', {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#bae6fd',
      })
      .setOrigin(0.5);

    // Prepare deck (12 cards = 6 pairs)
    const deck: CardData[] = [];
    PAIRS.forEach((p, idx) => {
      deck.push({ pairId: idx, label: p.a, accent: p.accent });
      deck.push({ pairId: idx, label: p.b, accent: p.accent });
    });
    deck.sort(() => Math.random() - 0.5);

    const cols = 4;
    const rows = 3;
    const cardW = 152;
    const cardH = 112;
    const gapX = 22;
    const gapY = 20;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const totalH = rows * cardH + (rows - 1) * gapY;
    const startX = (w - totalW) / 2 + cardW / 2;
    const startY = (h - totalH) / 2 + cardH / 2 + 18;

    deck.forEach((data, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const container = this.add.container(x, y);
      const bgCard = this.add.graphics();
      const text = this.add
        .text(0, 0, '?', {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: '34px',
          fontStyle: 'bold',
          color: '#e0f2fe',
          align: 'center',
          wordWrap: { width: cardW - 22 },
        })
        .setOrigin(0.5);

      container.add([bgCard, text]);
      container.setSize(cardW, cardH);
      container.setInteractive({ useHandCursor: true });

      const cardObj: CardObj = {
        data,
        container,
        bg: bgCard,
        text,
        flipped: false,
        matched: false,
      };
      this.drawCardFace(cardObj, false, false, cardW, cardH);

      container.on('pointerdown', () => this.onCardClick(cardObj, cardW, cardH));
      container.on('pointerover', () => {
        if (!cardObj.matched && !this.locked) {
          this.tweens.add({ targets: container, scale: 1.04, duration: 100 });
        }
      });
      container.on('pointerout', () => {
        this.tweens.add({ targets: container, scale: 1, duration: 100 });
      });

      this.cards.push(cardObj);
    });

    this.emitHud('Flip any two glowing cards!');
  }

  private drawCardFace(card: CardObj, open: boolean, matched: boolean, w: number, h: number) {
    card.bg.clear();
    if (matched) {
      card.bg.fillStyle(0x059669, 0.95);
      card.bg.lineStyle(3, 0x6ee7b7, 1);
      card.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
      card.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
      card.text.setText(card.data.label);
      card.text.setFontSize(18);
      card.text.setColor('#ffffff');
    } else if (open) {
      card.bg.fillStyle(0xffffff, 0.98);
      card.bg.lineStyle(4, card.data.accent, 1);
      card.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
      card.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
      card.text.setText(card.data.label);
      card.text.setFontSize(18);
      card.text.setColor('#1e1433');
    } else {
      card.bg.fillGradientStyle(0x4c1d95, 0x6d28d9, 0x0284c7, 0x0ea5e9, 0.95);
      card.bg.lineStyle(2, 0xbae6fd, 0.65);
      card.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
      card.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
      card.text.setText('✦');
      card.text.setFontSize(34);
      card.text.setColor('#fde047');
    }
  }

  private flipCard(card: CardObj, open: boolean, matched: boolean, w: number, h: number) {
    this.tweens.add({
      targets: card.container,
      scaleX: 0.05,
      duration: 110,
      onComplete: () => {
        card.flipped = open;
        card.matched = matched;
        this.drawCardFace(card, open, matched, w, h);
        this.tweens.add({
          targets: card.container,
          scaleX: 1,
          duration: 130,
        });
      },
    });
  }

  private onCardClick(card: CardObj, w: number, h: number) {
    if (this.locked || card.flipped || card.matched) return;
    this.flipCard(card, true, false, w, h);
    this.openCards.push(card);

    if (this.openCards.length === 2) {
      this.locked = true;
      this.moves += 1;
      const [c1, c2] = this.openCards;

      this.time.delayedCall(540, () => {
        if (c1.data.pairId === c2.data.pairId) {
          this.combo += 1;
          this.maxCombo = Math.max(this.maxCombo, this.combo);
          this.matchedPairs += 1;
          const pts = 40 + this.combo * 15;
          this.score += pts;
          this.drawCardFace(c1, true, true, w, h);
          this.drawCardFace(c2, true, true, w, h);
          c1.matched = true;
          c2.matched = true;
          this.sparkle(c1.container.x, c1.container.y);
          this.sparkle(c2.container.x, c2.container.y);
          this.emitHud(`Match! +${pts} pts`);

          if (this.matchedPairs === PAIRS.length) {
            const efficiencyBonus = Math.max(0, 140 - this.moves * 8);
            this.score += efficiencyBonus;
            this.time.delayedCall(450, () => {
              this.callbacks.onGameOver({
                score: this.score,
                maxCombo: this.maxCombo,
                won: true,
                xpEarned: Math.min(230, 80 + Math.round(this.score * 0.35)),
                coinsEarned: Math.min(60, 20 + Math.round(efficiencyBonus * 0.25)),
                summary: `Cleared all 6 STEM pairs in ${this.moves} moves!`,
              });
            });
          }
        } else {
          this.combo = 0;
          this.flipCard(c1, false, false, w, h);
          this.flipCard(c2, false, false, w, h);
          this.emitHud('Not a match — keep going!');
        }
        this.openCards = [];
        this.locked = false;
      });
    }
  }

  private sparkle(x: number, y: number) {
    for (let i = 0; i < 10; i++) {
      const dot = this.add.circle(x, y, 4, i % 2 === 0 ? 0xfef08a : 0x6ee7b7);
      const ang = (Math.PI * 2 * i) / 10;
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(ang) * 48,
        y: y + Math.sin(ang) * 48,
        alpha: 0,
        duration: 420,
        onComplete: () => dot.destroy(),
      });
    }
  }

  private emitHud(feedback?: string) {
    this.callbacks.onHudUpdate({
      score: this.score,
      lives: 3,
      maxLives: 3,
      combo: this.combo,
      level: 1,
      moves: this.moves,
      pairsLeft: PAIRS.length - this.matchedPairs,
      feedback,
    });
  }
}
