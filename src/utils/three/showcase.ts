/** Distance to the middle of a ring of `n`, the shortest way round. */
export function shortestWay(d: number, n: number): number {
  if (n < 2) return 0;
  const x = ((d % n) + n) % n;
  return x > n / 2 ? x - n : x;
}

/** The book in the middle for a position that keeps counting round the ring. */
export function wrapIndex(position: number, n: number): number {
  return n ? ((Math.round(position) % n) + n) % n : 0;
}
