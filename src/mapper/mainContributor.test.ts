import { mainContributor } from './mainContributor';

const lyon = { contribution: 'Illustrator', author: { name: 'Howard Lyon' } };
const sanderson = {
  contribution: 'Author',
  author: { name: 'Brandon Sanderson' },
};

describe('mainContributor', () => {
  it('picks the author even when an illustrator comes first', () => {
    expect(mainContributor([lyon, sanderson])).toBe(sanderson.author);
  });

  it('takes a contribution without a role as the author', () => {
    const plain = { contribution: null, author: { name: 'Terry Pratchett' } };
    expect(mainContributor([lyon, plain])).toBe(plain.author);
  });

  it('keeps the first of two authors', () => {
    const second = { contribution: 'Author', author: { name: 'Neil Gaiman' } };
    expect(mainContributor([sanderson, second])).toBe(sanderson.author);
  });

  it('falls back to whoever there is, or to nobody', () => {
    expect(mainContributor([lyon])).toBe(lyon.author);
    expect(mainContributor([{ contribution: 'Author' }])).toBeUndefined();
    expect(mainContributor([])).toBeUndefined();
    expect(mainContributor(null)).toBeUndefined();
  });
});
