/** Well-known books of every genre for the landing shelf, with their Hardcover ids
 *  (same list as the iOS login). `from`/`to` paint the cover until it loads. */
export interface LandingBook {
  id: string;
  title: string;
  author: string;
  from: string;
  to: string;
}

export const LANDING_BOOKS: LandingBook[] = [
  {
    id: '369692',
    title: 'Mistborn',
    author: 'Brandon Sanderson',
    from: '#3b0764',
    to: '#9333ea',
  },
  {
    id: '386446',
    title: 'The Way of Kings',
    author: 'Brandon Sanderson',
    from: '#1e3a8a',
    to: '#60a5fa',
  },
  {
    id: '139773',
    title: 'The Fellowship of the Ring',
    author: 'J. R. R. Tolkien',
    from: '#14532d',
    to: '#4ade80',
  },
  {
    id: '77104',
    title: 'The Eye of the World',
    author: 'Robert Jordan',
    from: '#422006',
    to: '#d97706',
  },
  {
    id: '428290',
    title: 'A Court of Thorns and Roses',
    author: 'Sarah J. Maas',
    from: '#831843',
    to: '#f472b6',
  },
  {
    id: '714600',
    title: 'Fourth Wing',
    author: 'Rebecca Yarros',
    from: '#1c1917',
    to: '#f59e0b',
  },
  {
    id: '379217',
    title: 'The Name of the Wind',
    author: 'Patrick Rothfuss',
    from: '#7c2d12',
    to: '#fb923c',
  },
  {
    id: '328491',
    title: "Harry Potter and the Sorcerer's Stone",
    author: 'J. K. Rowling',
    from: '#7f1d1d',
    to: '#f87171',
  },
  {
    id: '312460',
    title: 'Dune',
    author: 'Frank Herbert',
    from: '#9a3412',
    to: '#fdba74',
  },
  {
    id: '379760',
    title: '1984',
    author: 'George Orwell',
    from: '#111827',
    to: '#ef4444',
  },
  {
    id: '188628',
    title: 'Foundation',
    author: 'Isaac Asimov',
    from: '#0c0a09',
    to: '#a8a29e',
  },
  {
    id: '427578',
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    from: '#0f172a',
    to: '#38bdf8',
  },
  {
    id: '748391',
    title: 'Don Quixote',
    author: 'Miguel de Cervantes',
    from: '#78350f',
    to: '#fcd34d',
  },
  {
    id: '379647',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    from: '#164e63',
    to: '#a5f3fc',
  },
  {
    id: '428657',
    title: 'Dracula',
    author: 'Bram Stoker',
    from: '#450a0a',
    to: '#dc2626',
  },
  {
    id: '28722',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    from: '#1a2e05',
    to: '#84cc16',
  },
  {
    id: '98094',
    title: 'The Pillars of the Earth',
    author: 'Ken Follett',
    from: '#292524',
    to: '#d6d3d1',
  },
  {
    id: '473869',
    title: 'The Count of Monte Cristo',
    author: 'Alexandre Dumas',
    from: '#172554',
    to: '#93c5fd',
  },
  {
    id: '300042',
    title: 'The Book Thief',
    author: 'Markus Zusak',
    from: '#18181b',
    to: '#a1a1aa',
  },
  {
    id: '365331',
    title: 'The Name of the Rose',
    author: 'Umberto Eco',
    from: '#431407',
    to: '#ea580c',
  },
  {
    id: '187993',
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    from: '#1f2937',
    to: '#e5e7eb',
  },
  {
    id: '1218611',
    title: 'The Girl with the Dragon Tattoo',
    author: 'Stieg Larsson',
    from: '#0a0a0a',
    to: '#525252',
  },
  {
    id: '379737',
    title: 'It Ends with Us',
    author: 'Colleen Hoover',
    from: '#701a75',
    to: '#f0abfc',
  },
  {
    id: '428018',
    title: 'The Midnight Library',
    author: 'Matt Haig',
    from: '#1e1b4b',
    to: '#818cf8',
  },
  {
    id: '375634',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    from: '#f5f5f4',
    to: '#dc2626',
  },
  {
    id: '432228',
    title: 'Brief Answers to the Big Questions',
    author: 'Stephen Hawking',
    from: '#000000',
    to: '#f97316',
  },
  {
    id: '80661',
    title: 'The Art of War',
    author: 'Sun Tzu',
    from: '#3f3f46',
    to: '#d4d4d8',
  },
];

export const LANDING_BOOK_IDS = LANDING_BOOKS.map((b) => b.id);

export const landingBook = (id: string): LandingBook =>
  LANDING_BOOKS.find((b) => b.id === id) ?? LANDING_BOOKS[0];
