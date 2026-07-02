import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { createBackground } from '../utils/background.js';
import { submitScore, getBestScore } from '../utils/storage.js';
import { sfx } from '../utils/audio.js';
import { makeButton } from '../utils/ui.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.finalScore = data?.score ?? 0;
  }

  create() {
    this.cameras.main.fadeIn(350, 11, 16, 38);
    createBackground(this);

    const cx = GAME_WIDTH / 2;
    const isNewBest = submitScore(this.finalScore);
    const best = getBestScore();

    this.add
      .text(cx, 210, 'Game Over', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setShadow(0, 4, 'rgba(0,0,0,0.5)', 8);

    // Score panel
    this.add
      .text(cx, 320, 'Score', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        color: '#9aa3d0',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, 356, String(this.finalScore), {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '56px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 418, `Best: ${best}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffd27a',
      })
      .setOrigin(0.5);

    if (isNewBest) {
      const nb = this.add
        .text(cx, 462, '★ New Best! ★', {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#4ade80',
        })
        .setOrigin(0.5);
      this.tweens.add({
        targets: nb,
        scale: { from: 1, to: 1.12 },
        yoyo: true,
        repeat: -1,
        duration: 600,
        ease: 'Sine.inOut',
      });
      sfx.newBest();
    }

    const fadeTo = (sceneKey) => {
      this.cameras.main.fadeOut(250, 11, 16, 38);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(sceneKey));
    };

    // Play Again + Menu buttons.
    const playBtn = makeButton(this, cx, 560, 'Play Again', () => fadeTo('GameScene'), {
      fontSize: '28px',
    });
    const menuBtn = makeButton(this, cx, 638, 'Menu', () => fadeTo('MenuScene'), {
      fontSize: '24px',
      bg: 'rgba(255,255,255,0.06)',
    });

    this.tweens.add({
      targets: playBtn,
      scale: { from: 1, to: 1.06 },
      yoyo: true,
      repeat: -1,
      duration: 800,
      ease: 'Sine.inOut',
    });

    // Brief input lockout (~700ms) so the player doesn't skip the screen.
    playBtn.disableInteractive();
    menuBtn.disableInteractive();
    playBtn.setAlpha(0.4);
    menuBtn.setAlpha(0.4);
    this.time.delayedCall(700, () => {
      playBtn.setInteractive({ useHandCursor: true }).setAlpha(1);
      menuBtn.setInteractive({ useHandCursor: true }).setAlpha(1);
      this.input.keyboard.once('keydown-SPACE', () => fadeTo('GameScene'));
      this.input.keyboard.once('keydown-ENTER', () => fadeTo('GameScene'));
    });
  }
}
