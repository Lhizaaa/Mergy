import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  JAR,
  WALL_THICKNESS,
  DANGER_Y,
} from '../config/constants.js';
import { createBackground } from '../utils/background.js';
import { getBestScore } from '../utils/storage.js';
import { sfx } from '../utils/audio.js';
import {
  SPAWNABLE_TIERS,
  getTier,
  tierTextureKey,
} from '../config/tiers.js';
import Piece from '../objects/Piece.js';
import MergeManager from '../objects/MergeManager.js';
import { burst } from '../utils/effects.js';
import { makeIconButton } from '../utils/ui.js';

const DROP_COOLDOWN = 480;      // ms between drops
const DROP_Y = JAR.top - 26;    // hover height above the jar lip
const OVERFLOW_LIMIT = 2000;    // ms above danger line before game over

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.cameras.main.fadeIn(300, 11, 16, 38);
    createBackground(this);

    this.score = 0;
    this.best = getBestScore();
    this.canDrop = false;
    this.isGameOver = false;
    this.overflowTimer = 0;
    this.dropperPiece = null; // sprite (non-physics) that hovers & follows pointer

    this.buildJar();
    this.buildUI();
    this.buildDangerLine();

    this.merger = new MergeManager(this);

    this.setupInput();

    // First piece after a short beat.
    this.rollNext();
    this.time.delayedCall(300, () => this.spawnDropper());

    // Clean up manager on shutdown.
    this.events.once('shutdown', () => this.merger.destroy());
  }

  // ---- Container -----------------------------------------------------------
  buildJar() {
    const g = this.add.graphics().setDepth(1);

    const x = JAR.left - WALL_THICKNESS;
    const y = JAR.top - 10;
    const w = JAR.width + WALL_THICKNESS * 2;
    const h = JAR.height + WALL_THICKNESS + 10;

    // Glass body: translucent fill with a soft inner gradient.
    g.fillStyle(0x9fd6ff, 0.06);
    g.fillRoundedRect(x, y, w, h, 22);
    // Inner shadow-ish darker base.
    g.fillStyle(0x0a0f24, 0.25);
    g.fillRoundedRect(JAR.left, JAR.bottom - 40, JAR.width, 40, 12);

    // Glossy rim highlight (top edges of the walls).
    g.lineStyle(3, 0xffffff, 0.25);
    g.strokeRoundedRect(x, y, w, h, 22);

    // Left/right vertical glass reflections.
    g.fillStyle(0xffffff, 0.08);
    g.fillRoundedRect(JAR.left - WALL_THICKNESS + 4, y + 12, 5, h - 30, 3);
    g.fillStyle(0xffffff, 0.05);
    g.fillRoundedRect(JAR.right + WALL_THICKNESS - 12, y + 24, 8, h - 60, 4);

    // Static Matter walls (invisible; the graphics above are the visuals).
    const wallOpts = { isStatic: true, restitution: 0.1, friction: 0.2, label: 'wall' };

    // Floor
    this.matter.add.rectangle(
      GAME_WIDTH / 2,
      JAR.bottom + WALL_THICKNESS / 2,
      JAR.width + WALL_THICKNESS * 2,
      WALL_THICKNESS,
      wallOpts
    );
    // Left wall
    this.matter.add.rectangle(
      JAR.left - WALL_THICKNESS / 2,
      (JAR.top + JAR.bottom) / 2,
      WALL_THICKNESS,
      JAR.height + WALL_THICKNESS,
      wallOpts
    );
    // Right wall
    this.matter.add.rectangle(
      JAR.right + WALL_THICKNESS / 2,
      (JAR.top + JAR.bottom) / 2,
      WALL_THICKNESS,
      JAR.height + WALL_THICKNESS,
      wallOpts
    );
  }

  // ---- UI ------------------------------------------------------------------
  buildUI() {
    const pad = 16;

    // Score (prominent, centered top).
    this.scoreLabel = this.add
      .text(GAME_WIDTH / 2, 34, 'Score', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        color: '#9aa3d0',
      })
      .setOrigin(0.5)
      .setDepth(30);
    this.scoreText = this.add
      .text(GAME_WIDTH / 2, 62, '0', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(30);
    this.scoreText.setShadow(0, 3, 'rgba(0,0,0,0.5)', 6);

    // Best (top-left).
    this.add
      .text(pad, 24, 'Best', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '13px',
        color: '#9aa3d0',
      })
      .setDepth(30);
    this.bestText = this.add
      .text(pad, 40, String(this.best), {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffd27a',
      })
      .setDepth(30);

    // Next preview (top-right).
    this.add
      .text(GAME_WIDTH - pad, 24, 'Next', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '13px',
        color: '#9aa3d0',
      })
      .setOrigin(1, 0)
      .setDepth(30);
    this.nextPreview = this.add
      .image(GAME_WIDTH - pad - 20, 74, 'particle_soft')
      .setDepth(30)
      .setVisible(false);

    // Mute toggle (below Next).
    this.muteBtn = this.add
      .text(GAME_WIDTH - pad, 108, sfx.isMuted ? '🔇' : '🔊', {
        fontSize: '22px',
      })
      .setOrigin(1, 0)
      .setDepth(30)
      .setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', (p, x, y, e) => {
      e?.stopPropagation?.();
      const muted = sfx.toggleMute();
      this.muteBtn.setText(muted ? '🔇' : '🔊');
    });

    // Pause button (top-left, below Best).
    makeIconButton(this, pad, 100, '⏸', () => this.pauseGame(), {
      fontSize: '24px',
      origin: [0, 0],
    });
  }

  buildDangerLine() {
    this.dangerGfx = this.add.graphics().setDepth(2);
    this.dangerGfx.lineStyle(2, 0xff5b7f, 0.35);
    this.dangerGfx.beginPath();
    this.dangerGfx.moveTo(JAR.left, DANGER_Y);
    this.dangerGfx.lineTo(JAR.right, DANGER_Y);
    this.dangerGfx.strokePath();
    this.dangerAlpha = 0.35;
  }

  // ---- Input ---------------------------------------------------------------
  setupInput() {
    this.input.on('pointermove', (p) => {
      if (this.dropperPiece) this.dropperPiece.x = this.clampX(p.worldX);
    });
    this.input.on('pointerdown', () => {
      sfx.unlock();
      this.dropCurrent();
    });

    const kb = this.input.keyboard;
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyLeft = kb.addKeys('LEFT,A');
    this.keyRight = kb.addKeys('RIGHT,D');
    this.keySpace.on('down', () => {
      sfx.unlock();
      this.dropCurrent();
    });

    // ESC / P to pause.
    kb.on('keydown-ESC', () => this.pauseGame());
    kb.on('keydown-P', () => this.pauseGame());
  }

  // ---- Pause ---------------------------------------------------------------
  pauseGame() {
    if (this.isGameOver || this.scene.isPaused()) return;
    // Launch the overlay first, then pause this scene so its systems freeze.
    this.scene.launch('PauseScene');
    this.scene.pause();
  }

  clampX(x) {
    const r = this.dropperPiece ? this.dropperPiece.tier.radius : 20;
    return Phaser.Math.Clamp(x, JAR.left + r, JAR.right - r);
  }

  // ---- Dropper / spawning --------------------------------------------------
  rollNext() {
    this.nextTierId = Phaser.Utils.Array.GetRandom(SPAWNABLE_TIERS);
    if (this.nextPreview) {
      this.nextPreview
        .setTexture(tierTextureKey(this.nextTierId))
        .setVisible(true)
        .setScale(Math.min(1, 34 / (getTier(this.nextTierId).radius * 2)));
    }
  }

  spawnDropper() {
    if (this.isGameOver) return;
    const tierId = this.nextTierId;
    this.rollNext();

    // Non-physics hovering sprite; becomes a real Piece on drop.
    const tier = getTier(tierId);
    const sprite = this.add.image(GAME_WIDTH / 2, DROP_Y, tierTextureKey(tierId)).setDepth(6);
    sprite.tier = tier;
    sprite.tierId = tierId;
    sprite.baseScale = sprite.scaleX;
    // Gentle idle bob.
    this.dropperPiece = sprite;
    this.dropperPiece.x = this.clampX(this.input.activePointer.worldX || GAME_WIDTH / 2);

    this.tweens.add({
      targets: sprite,
      alpha: { from: 0.4, to: 1 },
      duration: 180,
    });

    this.canDrop = true;
  }

  dropCurrent() {
    if (!this.canDrop || this.isGameOver || !this.dropperPiece) return;
    this.canDrop = false;

    const { x, tierId } = this.dropperPiece;
    this.dropperPiece.destroy();
    this.dropperPiece = null;

    const piece = new Piece(this, x, DROP_Y, tierId);
    piece.markDropped();
    sfx.drop();

    // Cooldown before next dropper appears.
    this.time.delayedCall(DROP_COOLDOWN, () => this.spawnDropper());
  }

  // ---- Scoring -------------------------------------------------------------
  addScore(points, x, y) {
    this.score += points;
    this.scoreText.setText(String(this.score));

    // Pop on the score.
    this.tweens.add({
      targets: this.scoreText,
      scale: { from: 1.25, to: 1 },
      duration: 220,
      ease: 'Back.out',
    });

    // Floating "+points".
    const fl = this.add
      .text(x, y, `+${points}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(25);
    this.tweens.add({
      targets: fl,
      y: y - 46,
      alpha: 0,
      duration: 700,
      ease: 'Cubic.out',
      onComplete: () => fl.destroy(),
    });

    if (this.score > this.best) {
      this.best = this.score;
      this.bestText.setText(String(this.best));
    }
  }

  celebrateTopTier(x, y, tier) {
    for (let i = 0; i < 3; i++) {
      this.time.delayedCall(i * 120, () => burst(this, x, y, tier.glow, 10));
    }
    const txt = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Amazing!', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(40);
    this.tweens.add({
      targets: txt,
      scale: { from: 0.5, to: 1.2 },
      alpha: { from: 1, to: 0 },
      duration: 1100,
      ease: 'Cubic.out',
      onComplete: () => txt.destroy(),
    });
  }

  // ---- Loop ----------------------------------------------------------------
  update(time, delta) {
    if (this.isGameOver) return;

    // Fine keyboard aim.
    if (this.dropperPiece) {
      const step = 4;
      if (this.keyLeft.LEFT.isDown || this.keyLeft.A.isDown) {
        this.dropperPiece.x = this.clampX(this.dropperPiece.x - step);
      }
      if (this.keyRight.RIGHT.isDown || this.keyRight.D.isDown) {
        this.dropperPiece.x = this.clampX(this.dropperPiece.x + step);
      }
      this.drawAimGuide();
    } else {
      this.aimGfx?.clear();
    }

    this.checkOverflow(delta);
  }

  drawAimGuide() {
    if (!this.aimGfx) this.aimGfx = this.add.graphics().setDepth(3);
    this.aimGfx.clear();
    const x = this.dropperPiece.x;
    this.aimGfx.lineStyle(2, 0xffffff, 0.18);
    // Dashed vertical guide.
    const top = DROP_Y + this.dropperPiece.tier.radius;
    for (let yy = top; yy < JAR.bottom; yy += 16) {
      this.aimGfx.beginPath();
      this.aimGfx.moveTo(x, yy);
      this.aimGfx.lineTo(x, Math.min(yy + 8, JAR.bottom));
      this.aimGfx.strokePath();
    }
  }

  checkOverflow(delta) {
    const bodies = this.matter.world.localWorld.bodies;
    let danger = false;
    let anyAbove = false;

    for (const body of bodies) {
      const piece = body.gamePiece;
      if (!piece || !piece.isDropped || piece.isMerging) continue;
      const topEdge = piece.y - piece.tier.radius;

      // Warn as pieces approach the line.
      if (topEdge < DANGER_Y + 40) danger = true;

      // Only settled pieces resting above the line count toward overflow.
      const speed = body.speed ?? 0;
      if (topEdge < DANGER_Y && speed < 1.4) anyAbove = true;
    }

    if (anyAbove) {
      this.overflowTimer += delta;
      if (this.overflowTimer >= OVERFLOW_LIMIT) {
        this.triggerGameOver();
        return;
      }
    } else {
      this.overflowTimer = Math.max(0, this.overflowTimer - delta * 1.5);
    }

    // Pulse the danger line red as it heats up.
    const heat = Phaser.Math.Clamp(this.overflowTimer / OVERFLOW_LIMIT, 0, 1);
    const pulse = danger || heat > 0
      ? 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(this.time.now / 120))
      : 0.35;
    this.redrawDanger(0.35 + heat * 0.4 + (pulse - 0.35));
  }

  redrawDanger(alpha) {
    this.dangerGfx.clear();
    this.dangerGfx.lineStyle(2 + (alpha - 0.35) * 4, 0xff5b7f, Phaser.Math.Clamp(alpha, 0.2, 1));
    this.dangerGfx.beginPath();
    this.dangerGfx.moveTo(JAR.left, DANGER_Y);
    this.dangerGfx.lineTo(JAR.right, DANGER_Y);
    this.dangerGfx.strokePath();
  }

  triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.canDrop = false;
    if (this.dropperPiece) {
      this.dropperPiece.destroy();
      this.dropperPiece = null;
    }
    this.aimGfx?.clear();
    sfx.gameOver();

    this.cameras.main.shake(300, 0.008);
    this.cameras.main.fadeOut(500, 11, 16, 38);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameOverScene', { score: this.score });
    });
  }
}
