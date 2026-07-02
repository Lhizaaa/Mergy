import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { makeButton } from '../utils/ui.js';
import { sfx } from '../utils/audio.js';

// Overlay scene launched on top of a paused GameScene.
// Offers Resume / Restart / Menu. Controls GameScene by key via the plugin.
export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  create() {
    const cx = GAME_WIDTH / 2;

    // Dim backdrop over the frozen game.
    this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b1026, 0.74)
      .setOrigin(0)
      .setDepth(0);

    this.add
      .text(cx, 190, 'Paused', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setShadow(0, 4, 'rgba(0,0,0,0.5)', 8)
      .setDepth(1);

    makeButton(this, cx, 320, 'Resume', () => this.resumeGame(), { fontSize: '28px' });
    makeButton(this, cx, 400, 'Restart', () => this.restartGame(), { fontSize: '28px' });
    makeButton(this, cx, 480, 'Menu', () => this.gotoMenu(), { fontSize: '28px' });

    // ESC / P also resumes.
    this.input.keyboard.on('keydown-ESC', () => this.resumeGame());
    this.input.keyboard.on('keydown-P', () => this.resumeGame());

    this.cameras.main.fadeIn(150, 11, 16, 38);
  }

  resumeGame() {
    sfx.unlock();
    this.scene.resume('GameScene');
    this.scene.stop();
  }

  restartGame() {
    // Stop the (paused) game, then start it fresh.
    this.scene.stop('GameScene');
    this.scene.start('GameScene');
    this.scene.stop();
  }

  gotoMenu() {
    this.scene.stop('GameScene');
    this.scene.start('MenuScene');
    this.scene.stop();
  }
}
