import type { ReadingSpan } from './readingSpans';

export interface RiverNode {
  span: ReadingSpan;
  /** Centre of the card. */
  x: number;
  /** How far the wave pushes it down, from 0 to `wave`. */
  y: number;
  /** Set on the first book of each year. */
  year: number | null;
}

export interface River {
  nodes: RiverNode[];
  width: number;
  /** SVG path that joins the nodes; its y starts at 0. */
  path: string;
  years: { year: number; x: number }[];
}

/** Books one after another along a wave, in the order they were opened. */
export function layoutRiver(
  spans: ReadingSpan[],
  { step, wave }: { step: number; wave: number }
): River {
  const nodes = spans.map((span, i): RiverNode => {
    const year = span.start.getFullYear();
    return {
      span,
      x: step * (i + 0.5),
      y: Math.round((wave / 2) * (1 - Math.cos(i * 0.9))),
      year: i > 0 && spans[i - 1].start.getFullYear() === year ? null : year,
    };
  });
  const width = step * nodes.length;
  // Flat tangents at every node: the thread flows without corners.
  let path = nodes.length ? `M0,${nodes[0].y}` : '';
  let from = { x: 0, y: nodes[0]?.y ?? 0 };
  for (const { x, y } of nodes) {
    const mid = (from.x + x) / 2;
    path += ` C${mid},${from.y} ${mid},${y} ${x},${y}`;
    from = { x, y };
  }
  if (nodes.length) path += ` L${width},${from.y}`;

  return {
    nodes,
    width,
    path,
    years: nodes.flatMap((n) =>
      n.year === null ? [] : [{ year: n.year, x: n.x - step / 2 }]
    ),
  };
}
