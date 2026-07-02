// Small shared UI helpers so buttons look and behave consistently across
// scenes (Game Over, Pause) without repeating style/hover/click boilerplate.

// A rounded pill-style text button with hover feedback.
// onClick fires on pointerup; stopPropagation prevents the click leaking to
// scene-level handlers (e.g. the drop handler in GameScene).
export function makeButton(scene, x, y, label, onClick, opts = {}) {
  const {
    fontSize = '26px',
    color = '#ffffff',
    bg = 'rgba(255,255,255,0.10)',
    bgHover = 'rgba(255,255,255,0.20)',
    paddingX = 30,
    paddingY = 15,
    depth = 50,
  } = opts;

  const btn = scene.add
    .text(x, y, label, {
      fontFamily: 'system-ui, sans-serif',
      fontSize,
      fontStyle: 'bold',
      color,
      backgroundColor: bg,
      padding: { x: paddingX, y: paddingY },
      align: 'center',
    })
    .setOrigin(0.5)
    .setDepth(depth)
    .setInteractive({ useHandCursor: true });

  btn.on('pointerover', () => btn.setBackgroundColor(bgHover));
  btn.on('pointerout', () => btn.setBackgroundColor(bg));
  btn.on('pointerdown', (p, lx, ly, e) => e?.stopPropagation?.());
  btn.on('pointerup', (p, lx, ly, e) => {
    e?.stopPropagation?.();
    onClick?.();
  });

  return btn;
}

// A compact square icon button (used for pause / mute style controls).
export function makeIconButton(scene, x, y, icon, onClick, opts = {}) {
  const { fontSize = '22px', origin = [0.5, 0.5], depth = 30 } = opts;
  const btn = scene.add
    .text(x, y, icon, { fontSize })
    .setOrigin(origin[0], origin[1])
    .setDepth(depth)
    .setInteractive({ useHandCursor: true });
  btn.on('pointerdown', (p, lx, ly, e) => e?.stopPropagation?.());
  btn.on('pointerup', (p, lx, ly, e) => {
    e?.stopPropagation?.();
    onClick?.();
  });
  return btn;
}
