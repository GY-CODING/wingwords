/** `[0, 1, …, length - 1]`: stable keys for placeholder rows that have no data yet. */
export const range = (length: number): number[] =>
  Array.from({ length }, (_, i) => i);
