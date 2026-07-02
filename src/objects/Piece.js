import Phaser from 'phaser';
import { getTier, tierTextureKey } from '../config/tiers.js';

// A single merge-able body: a Matter circle wrapped by a glossy orb sprite.
// The sprite texture is padded (shadow/glow) so we scale it to match 2*radius.
export default class Piece extends Phaser.Physics.Matter.Sprite {
  constructor(scene, x, y, tierId) {
    const tier = getTier(tierId);
    super(scene.matter.world, x, y, tierTextureKey(tierId));

    this.scene = scene;
    this.tierId = tierId;
    this.tier = tier;
    this.isMerging = false;   // double-merge guard
    this.isDropped = false;   // becomes true once released by the dropper

    // Scale the padded texture so the visible orb == 2*radius.
    const frameW = this.frame.width;
    this.setDisplaySize(frameW, frameW); // keep 1:1, we sized texture around radius
    this.baseScale = this.scaleX;

    scene.add.existing(this);

    // Circular physics body matching the orb radius.
    this.setCircle(tier.radius);
    this.setFriction(0.15, 0.001, 0.02);
    this.setBounce(0.12);
    this.setDensity(0.0018);
    this.setDepth(5);

    // Tag the underlying Matter body so MergeManager can identify pieces.
    this.body.label = 'piece';
    this.body.gamePiece = this;
  }

  markDropped() {
    this.isDropped = true;
  }

  // Killing tweens BEFORE the body is removed is critical: a running pop tween
  // sets scaleX, which rescales the Matter body. If the piece is destroyed
  // mid-tween (e.g. a chain merge), the tween would touch a freed body and
  // throw, freezing the whole game loop.
  destroy(fromScene) {
    if (this.scene) this.scene.tweens.killTweensOf(this);
    super.destroy(fromScene);
  }
}
