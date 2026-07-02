import Piece from './Piece.js';
import { MAX_TIER, getTier } from '../config/tiers.js';
import { burst, flashRing, shake, popIn } from '../utils/effects.js';
import { sfx } from '../utils/audio.js';

// Handles same-tier collisions -> merge into the next tier at the midpoint,
// with a hard double-merge guard and scoring. Also drives the merge "juice".
export default class MergeManager {
  constructor(scene) {
    this.scene = scene;
    // Queue merges found during a physics step; resolve them once, after the
    // step, so we never mutate the world mid-collision-iteration.
    this.pending = [];

    scene.matter.world.on('collisionstart', this.onCollisionStart, this);
    scene.matter.world.on('afterupdate', this.resolvePending, this);
  }

  onCollisionStart(event) {
    for (const pair of event.pairs) {
      const a = pair.bodyA.gamePiece;
      const b = pair.bodyB.gamePiece;
      if (!a || !b) continue;
      if (a === b) continue;
      // Both must be real dropped pieces of the same tier, not already merging.
      if (a.isMerging || b.isMerging) continue;
      if (!a.isDropped || !b.isDropped) continue;
      if (a.tierId !== b.tierId) continue;
      if (a.tierId >= MAX_TIER) continue; // top tier does not merge further

      // Flag immediately so neither can pair with a third body this tick.
      a.isMerging = true;
      b.isMerging = true;
      this.pending.push([a, b]);
    }
  }

  resolvePending() {
    if (this.pending.length === 0) return;
    const merges = this.pending;
    this.pending = [];

    for (const [a, b] of merges) {
      // Guard: a piece could have been destroyed by another pathway.
      if (!a.body || !b.body) continue;

      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const newTierId = a.tierId + 1;
      const newTier = getTier(newTierId);

      a.destroy();
      b.destroy();

      const merged = new Piece(this.scene, mx, my, newTierId);
      merged.markDropped();
      // Give the new piece a tiny upward nudge so it feels alive.
      merged.setVelocity(0, -1.5);

      // Juice
      popIn(this.scene, merged);
      burst(this.scene, mx, my, newTier.glow, newTierId);
      flashRing(this.scene, mx, my, newTier.glow, newTier.radius);
      shake(this.scene, newTierId);
      sfx.merge(newTierId);

      // Scoring + top-tier celebration.
      this.scene.addScore(newTier.score, mx, my);
      if (newTierId >= MAX_TIER) {
        this.scene.celebrateTopTier(mx, my, newTier);
      }
    }
  }

  destroy() {
    // On scene shutdown the Matter plugin may have already torn down its world
    // (setting it to null). Guard so we don't throw here — an uncaught error
    // during shutdown aborts the scene transition and leaves a blank screen.
    const world = this.scene?.matter?.world;
    if (world) {
      world.off('collisionstart', this.onCollisionStart, this);
      world.off('afterupdate', this.resolvePending, this);
    }
  }
}
