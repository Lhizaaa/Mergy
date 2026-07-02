// localStorage helpers for the best score and mute preference.
// Wrapped in try/catch so private-mode / disabled storage never crashes the game.

const BEST_KEY = 'mergy_best_score';
const MUTE_KEY = 'mergy_muted';

export function getBestScore() {
  try {
    const v = parseInt(localStorage.getItem(BEST_KEY), 10);
    return Number.isFinite(v) ? v : 0;
  } catch {
    return 0;
  }
}

export function setBestScore(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    /* ignore */
  }
}

// Returns true if `score` is a new best (and stores it).
export function submitScore(score) {
  const best = getBestScore();
  if (score > best) {
    setBestScore(score);
    return true;
  }
  return false;
}

export function getMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    /* ignore */
  }
}
