// Procedural texture generation. No image assets required — every visual
// (glossy orbs, soft particle, glow ring) is drawn to a canvas and registered
// as a Phaser texture. This keeps the game a single self-contained bundle.

import { TIERS, tierTextureKey } from '../config/tiers.js';

function toCss(color, alpha = 1) {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  return `rgba(${r},${g},${b},${alpha})`;
}

function lighten(color, amt) {
  const r = Math.min(255, ((color >> 16) & 0xff) + amt);
  const g = Math.min(255, ((color >> 8) & 0xff) + amt);
  const b = Math.min(255, (color & 0xff) + amt);
  return (r << 16) | (g << 8) | b;
}

function darken(color, amt) {
  const r = Math.max(0, ((color >> 16) & 0xff) - amt);
  const g = Math.max(0, ((color >> 8) & 0xff) - amt);
  const b = Math.max(0, (color & 0xff) - amt);
  return (r << 16) | (g << 8) | b;
}

// Draws one candy-like glossy orb texture for a tier.
// Padding leaves room for the drop shadow / soft glow so it isn't clipped.
function drawOrb(scene, tier) {
  const r = tier.radius;
  const pad = Math.ceil(r * 0.35) + 6;
  const size = Math.ceil((r + pad) * 2);
  const cx = size / 2;
  const cy = size / 2;

  const tex = scene.textures.createCanvas(tierTextureKey(tier.id), size, size);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, size, size);

  // Soft drop shadow beneath the orb.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.62, r * 0.82, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.filter = 'blur(4px)';
  ctx.fill();
  ctx.restore();

  // Main body: radial gradient from a lit upper-left toward a darker rim.
  const grad = ctx.createRadialGradient(
    cx - r * 0.35, cy - r * 0.4, r * 0.15,
    cx, cy, r
  );
  grad.addColorStop(0, toCss(lighten(tier.color, 70)));
  grad.addColorStop(0.45, toCss(tier.color));
  grad.addColorStop(1, toCss(darken(tier.color, 55)));

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner rim shading for a rounded, tactile feel.
  const rim = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r);
  rim.addColorStop(0, 'rgba(0,0,0,0)');
  rim.addColorStop(1, toCss(darken(tier.color, 80), 0.55));
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = rim;
  ctx.fill();

  // Thin outline.
  ctx.beginPath();
  ctx.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = toCss(lighten(tier.color, 40), 0.6);
  ctx.stroke();

  // Big soft specular highlight (upper-left).
  const specR = r * 0.55;
  const sg = ctx.createRadialGradient(
    cx - r * 0.34, cy - r * 0.42, 1,
    cx - r * 0.34, cy - r * 0.42, specR
  );
  sg.addColorStop(0, 'rgba(255,255,255,0.9)');
  sg.addColorStop(0.5, 'rgba(255,255,255,0.25)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.34, cy - r * 0.42, specR * 0.9, specR, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = sg;
  ctx.fill();

  // Tiny sharp glint.
  ctx.beginPath();
  ctx.arc(cx - r * 0.42, cy - r * 0.48, Math.max(1.5, r * 0.09), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();

  tex.refresh();
}

// Soft round particle used for merge bursts.
function drawParticle(scene) {
  const size = 32;
  const tex = scene.textures.createCanvas('particle_soft', size, size);
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  tex.refresh();
}

// Small bokeh dot for the ambient background.
function drawBokeh(scene) {
  const size = 64;
  const tex = scene.textures.createCanvas('bokeh', size, size);
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.4, 'rgba(200,210,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  tex.refresh();
}

// Expanding ring flash used on merge.
function drawRing(scene) {
  const size = 128;
  const tex = scene.textures.createCanvas('ring_flash', size, size);
  const ctx = tex.getContext();
  ctx.strokeStyle = 'rgba(255,255,255,1)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
  ctx.stroke();
  tex.refresh();
}

// Generate everything. Called from BootScene.
export function generateAllTextures(scene) {
  for (const tier of TIERS) drawOrb(scene, tier);
  drawParticle(scene);
  drawBokeh(scene);
  drawRing(scene);
}
