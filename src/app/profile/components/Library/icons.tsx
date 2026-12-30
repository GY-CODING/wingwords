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
  edit: 'M4 20l1-4.5L16 4.5 19.5 8 8.5 19zM14 6.5 17.5 10',
  import: 'M12 15V4M7 9l5-5 5 5M4 15v5h16v-5',
  removeFriend:
    'M10 4a3.8 3.8 0 1 1 0 7.6A3.8 3.8 0 0 1 10 4zM3 20c.6-3.6 3.4-5.6 7-5.6s6.4 2 7 5.6M16.5 9h5',
  friends:
    'M9 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM2.5 19.5c.5-3.2 3-5 6.5-5s6 1.8 6.5 5M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 15c2 .7 3.2 2.2 3.5 4.5',
  read: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM8.2 12.3l2.7 2.7 5-5.5',
  reading:
    'M12 6.5v13M12 6.5C9.5 4.8 6.5 4.5 3 5v13c3.5-.5 6.5-.2 9 1.5M12 6.5c2.5-1.7 5.5-2 9-1.5v13c-3.5-.5-6.5-.2-9 1.5',
  wanted: 'M6.5 4h11v16L12 15.8 6.5 20z',
  dropped: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM9 9l6 6M15 9l-6 6',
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
