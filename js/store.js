import { emptyState, normalize } from './logic.js';

const KEY = 'ten.v1';

export function load() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch { return emptyState(); }
}

/** @returns {boolean} false when the phone refuses the write (storage full or blocked) */
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
