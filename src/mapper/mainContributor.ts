interface Contribution {
  /** Role in the book; Hardcover leaves it empty on many of the authors. */
  contribution?: string | null;
  author?: unknown;
}

/**
 * Who wrote the book. Hardcover mixes illustrators, translators and narrators
 * with the authors in no useful order, so the first one may not be the author.
 */
export function mainContributor<T extends Contribution>(
  contributions: T[] | null | undefined
): T['author'] | undefined {
  const people = (contributions ?? []).filter((c) => c.author);
  const writer = people.find(
    ({ contribution }) => !contribution || /^(co-?)?author$/i.test(contribution)
  );
  return (writer ?? people[0])?.author;
}
