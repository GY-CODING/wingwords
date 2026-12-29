import { EBookStatus } from '@gycoding/nebula';
import { ProfileURLHelpers } from './urlHelpers';

describe('ProfileURLHelpers.parseFiltersFromURL', () => {
  it('uses the defaults for an empty URL', () => {
    expect(
      ProfileURLHelpers.parseFiltersFromURL(new URLSearchParams())
    ).toEqual({
      status: null,
      author: '',
      series: '',
      rating: 0,
      search: '',
      orderBy: 'rating',
      orderDirection: 'desc',
    });
  });

  it('reads every filter and ignores an unknown status', () => {
    const params = new URLSearchParams(
      'status=READ&author=Le%20Guin&series=Earthsea&rating=4&search=wiz&orderBy=title&orderDirection=asc'
    );
    expect(ProfileURLHelpers.parseFiltersFromURL(params)).toEqual({
      status: EBookStatus.READ,
      author: 'Le Guin',
      series: 'Earthsea',
      rating: 4,
      search: 'wiz',
      orderBy: 'title',
      orderDirection: 'asc',
    });
    expect(
      ProfileURLHelpers.parseFiltersFromURL(new URLSearchParams('status=LOST'))
        .status
    ).toBeNull();
  });
});

describe('ProfileURLHelpers.buildURLFromFilters', () => {
  it('sets the filters and keeps other params', () => {
    const url = ProfileURLHelpers.buildURLFromFilters(
      {
        status: EBookStatus.READING,
        author: 'A',
        series: 'S',
        rating: 3,
        search: 'q',
        orderBy: 'author',
        orderDirection: 'asc',
      },
      new URLSearchParams('tab=books')
    );
    expect(url).toBe(
      'tab=books&status=READING&author=A&series=S&rating=3&search=q&orderBy=author&orderDirection=asc'
    );
  });

  it('removes the empty filters', () => {
    const current = new URLSearchParams(
      'tab=books&status=READ&author=A&series=S&rating=3&search=q&orderBy=title&orderDirection=asc'
    );
    expect(ProfileURLHelpers.buildURLFromFilters({ rating: 0 }, current)).toBe(
      'tab=books'
    );
  });
});
