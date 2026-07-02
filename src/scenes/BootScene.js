import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { generateAllTextures } from '../utils/textures.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    // Simple procedural loading state while textures are generated.
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.cameras.main.setBackgroundColor('#0b1026');

    const title = this.add
      .text(cx, cy - 30, 'MERGY', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const bar = this.add.text(cx, cy + 30, 'Loading...', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '18px',
      color: '#9aa3d0',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: title,
      scale: { from: 0.9, to: 1.05 },
      yoyo: true,
      repeat: -1,
      duration: 900,
      ease: 'Sine.inOut',
    });

    // Generate all procedural textures (orbs, particles, ring, bokeh).
    generateAllTextures(this);

    // Brief delay so the loading state is visible, then go to Menu.
    this.time.delayedCall(350, () => {
      bar.setText('Ready');
      this.cameras.main.fadeOut(250, 11, 16, 38);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MenuScene'));
    });
  }
}
