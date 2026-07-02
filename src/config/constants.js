// Shared game constants in one dependency-free module.
// Kept separate from main.js so scenes/objects can import these without a
// circular dependency on the file that constructs the Phaser.Game.

// ---- Logical (base) resolution -------------------------------------------
// The physics world & container live in these units so the simulation is
// identical on every device; the Scale Manager scales the canvas to fit.
export const GAME_WIDTH = 420;
export const GAME_HEIGHT = 720;

export const WALL_THICKNESS = 16;

// Container geometry (logical units). Open at the top.
export const JAR = {
  top: 190,
  bottom: GAME_HEIGHT - 24,
  left: 40,
  right: GAME_WIDTH - 40,
};
JAR.width = JAR.right - JAR.left;
JAR.height = JAR.bottom - JAR.top;

// Danger line: pieces resting above this for too long => game over.
export const DANGER_Y = JAR.top + 46;
