import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './config/constants.js';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import PauseScene from './scenes/PauseScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#0b1026',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  render: {
    antialias: true,
    roundPixels: false,
    powerPreference: 'high-performance',
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { x: 0, y: 1.0 },
      // debug: true,
      enableSleeping: true,
      setBounds: false, // we build our own walls
    },
  },
  scene: [BootScene, MenuScene, GameScene, GameOverScene, PauseScene],
};

const game = new Phaser.Game(config);

// Expose for debugging / automated smoke tests (harmless in production).
if (typeof window !== 'undefined') window.__MERGY__ = game;

// Remove the plain HTML loading text once Phaser is up.
window.addEventListener('load', () => {
  const el = document.getElementById('loading');
  if (el) el.style.display = 'none';
});

// Extra guard against mobile scroll / zoom gestures on the canvas.
['touchmove', 'gesturestart'].forEach((evt) => {
  document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
});

export default game;
