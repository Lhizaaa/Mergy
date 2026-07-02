import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { createBackground } from '../utils/background.js';
import { getBestScore } from '../utils/storage.js';
import { sfx } from '../utils/audio.js';
import { SPAWNABLE_TIERS, tierTextureKey } from '../config/tiers.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.cameras.main.fadeIn(300, 11, 16, 38);
    createBackground(this);

    const cx = GAME_WIDTH / 2;

    // Floating preview orbs above the title for flavor.
    this.previewOrbs = SPAWNABLE_TIERS.slice(0, 4).map((id, i) => {
      const orb = this.add
        .image(cx - 90 + i * 60, 160, tierTextureKey(id))
        .setScale(0.85);
      this.tweens.add({
        targets: orb,
        y: orb.y - 14,
        duration: 1400 + i * 180,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      return orb;
    });

    // Title
    const title = this.add
      .text(cx, 300, 'Mergy', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '80px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    title.setShadow(0, 6, 'rgba(0,0,0,0.5)', 12);
    this.tweens.add({
      targets: title,
      y: title.y - 10,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    // How-to line
    this.add
      .text(cx, 372, 'Drop & merge matching pieces to grow the chain', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        color: '#b9c0ee',
        align: 'center',
        wordWrap: { width: GAME_WIDTH - 70 },
      })
      .setOrigin(0.5);

    // Best score
    this.add
      .text(cx, 440, `Best: ${getBestScore()}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffd27a',
      })
      .setOrigin(0.5);

    // Pulsing Tap to Start
    const start = this.add
      .text(cx, 560, 'Tap to Start', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: 'rgba(255,255,255,0.08)',
        padding: { x: 26, y: 14 },
      })
      .setOrigin(0.5);
    start.setStyle({ ...start.style, borderRadius: 16 });
    this.tweens.add({
      targets: start,
      scale: { from: 1, to: 1.08 },
      alpha: { from: 0.85, to: 1 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    // Any input starts the game.
    // Watermark (bottom of the menu).
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 28, 'created by lhizaa', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        color: '#8089b8',
      })
      .setOrigin(0.5)
      .setAlpha(0.75);

    const begin = () => {
      sfx.unlock();
      sfx.drop();
      this.cameras.main.fadeOut(250, 11, 16, 38);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('GameScene'));
    };
    this.input.once('pointerdown', begin);
    this.input.keyboard.once('keydown', begin);
  }
}
