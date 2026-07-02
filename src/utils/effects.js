import Phaser from 'phaser';

// Reusable "juice" effects: particle burst, expanding flash ring, screen shake.
// Kept separate so scenes/managers stay readable.

// Particle burst in the given color at (x, y). Count/spread scale with tier.
export function burst(scene, x, y, color, tierId = 0) {
  const count = 10 + tierId * 3;
  const speed = 90 + tierId * 18;
  const emitter = scene.add.particles(x, y, 'particle_soft', {
    speed: { min: speed * 0.4, max: speed },
    angle: { min: 0, max: 360 },
    scale: { start: 0.5 + tierId * 0.05, end: 0 },
    lifespan: { min: 300, max: 600 },
    quantity: count,
    tint: color,
    blendMode: 'ADD',
    emitting: false,
  });
  emitter.setDepth(20);
  emitter.explode(count);
  scene.time.delayedCall(700, () => emitter.destroy());
}

// Expanding, fading ring at the merge point.
export function flashRing(scene, x, y, color, radius) {
  const ring = scene.add.image(x, y, 'ring_flash').setTint(color).setDepth(19);
  ring.setScale((radius * 0.6) / 64);
  ring.setAlpha(0.9);
  ring.setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({
    targets: ring,
    scale: (radius * 2.4) / 64,
    alpha: 0,
    duration: 420,
    ease: 'Cubic.out',
    onComplete: () => ring.destroy(),
  });
}

// Screen shake scaled to tier size (small merges = tiny shake).
export function shake(scene, tierId = 0) {
  const intensity = 0.0015 + tierId * 0.0009;
  const duration = 90 + tierId * 18;
  scene.cameras.main.shake(duration, Math.min(intensity, 0.012));
}

// Pop / squash-stretch tween on a freshly-merged piece sprite.
export function popIn(scene, sprite) {
  const base = sprite.baseScale ?? sprite.scaleX;
  sprite.setScale(base * 0.35);
  scene.tweens.add({
    targets: sprite,
    scaleX: base * 1.15,
    scaleY: base * 0.9,
    duration: 110,
    ease: 'Quad.out',
    yoyo: false,
    onComplete: () => {
      scene.tweens.add({
        targets: sprite,
        scaleX: base,
        scaleY: base,
        duration: 160,
        ease: 'Back.out',
      });
    },
  });
}
