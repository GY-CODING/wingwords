import React from 'react';

const PATHS = {
  grid: 'M4 4h6v7H4zM14 4h6v7h-6zM4 15h6v5H4zM14 15h6v5h-6z',
  list: 'M4 5h3v4H4zM10 7h10M4 15h3v4H4zM10 17h10',
  timeline: 'M4 6h8M9 12h8M13 18h7',
  calendar: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20 20',
  filter: 'M4 7h16M7 12h10M10 17h4',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  left: 'M14.5 5.5 8 12l6.5 6.5',
  right: 'M9.5 5.5 16 12l-6.5 6.5',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
} as const;

export type LibraryIconName = keyof typeof PATHS;

export const LibraryIcon: React.FC<{
  name: LibraryIconName;
  size?: number;
}> = ({ name, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flexShrink: 0 }}
  >
    <path d={PATHS[name]} />
  </svg>
);
