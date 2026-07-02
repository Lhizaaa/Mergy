import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

// Builds a soft gradient background with gently drifting bokeh dots.
// Returns nothing — everything is added to the scene at low depth.
export function createBackground(scene) {
  // Gradient fill via a full-screen graphics + a couple of glow blobs.
  const g = scene.add.graphics().setDepth(-100);
  g.fillGradientStyle(0x141a3a, 0x141a3a, 0x0a0f24, 0x0a0f24, 1);
  g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Ambient color blobs (blurred look via large low-alpha bokeh sprites).
  const blobA = scene.add
    .image(GAME_WIDTH * 0.2, GAME_HEIGHT * 0.15, 'bokeh')
    .setScale(9)
    .setTint(0x6a5acd)
    .setAlpha(0.35)
    .setDepth(-99);
  const blobB = scene.add
    .image(GAME_WIDTH * 0.85, GAME_HEIGHT * 0.85, 'bokeh')
    .setScale(10)
    .setTint(0x2a86c8)
    .setAlpha(0.3)
    .setDepth(-99);

  scene.tweens.add({
    targets: blobA,
    x: GAME_WIDTH * 0.3,
    y: GAME_HEIGHT * 0.25,
    duration: 9000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.inOut',
  });
  scene.tweens.add({
    targets: blobB,
    x: GAME_WIDTH * 0.7,
    y: GAME_HEIGHT * 0.75,
    duration: 11000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.inOut',
  });

  // Floating bokeh particles drifting slowly upward, fading out as they rise.
  const particles = scene.add.particles(0, 0, 'bokeh', {
    x: { min: 0, max: GAME_WIDTH },
    y: GAME_HEIGHT + 20,
    lifespan: 9000,
    speedY: { min: -30, max: -14 },
    speedX: { min: -8, max: 8 },
    scale: { min: 0.15, max: 0.7 },
    alpha: { start: 0.4, end: 0 },
    tint: [0x9aa3ff, 0x7dd3fc, 0xc9a6ff],
    frequency: 700,
    quantity: 1,
  });
  particles.setDepth(-98);
}
