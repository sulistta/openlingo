/**
 * Compute a deterministic unsigned 32-bit FNV-1a hash for a string seed.
 */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Return a deterministically shuffled copy of `items` seeded by `seedStr`.
 */
export function deterministicShuffle<T>(
  items: T[],
  seedStr: string,
  avoidIdentity = false
): T[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  let s = hashSeed(seedStr) || 1337;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (avoidIdentity && arr.every((item, idx) => item === items[idx])) {
    const first = arr.shift();
    if (first !== undefined) arr.push(first);
  }
  return arr;
}

/**
 * Return a randomly shuffled copy of `items` (Fisher–Yates).
 * When `avoidIdentity` is true and there are 2+ items, never returns the
 * original order, so authored data (where the answer is often listed first)
 * can't leak its position.
 */
export function randomShuffle<T>(items: readonly T[], avoidIdentity = false): T[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (avoidIdentity && arr.every((item, idx) => item === items[idx])) {
    const first = arr.shift();
    if (first !== undefined) arr.push(first);
  }
  return arr;
}

/**
 * Format a Date as a local `YYYY-MM-DD` ISO date string.
 */
export function formatLocalIsoDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
