import { render, screen } from '@testing-library/react';
import { PageHero } from './PageHero';

describe('PageHero', () => {
  it('shows the eyebrow, the title as the page heading and the subtitle', () => {
    render(
      <PageHero
        eyebrow="Library"
        title="Find your next book"
        subtitle="Search the catalogue"
        titleSize={{ xs: '1rem', sm: '2rem', md: '3rem', lg: '4rem' }}
      />
    );
    expect(screen.getByText('Library')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Find your next book' })
    ).toBeInTheDocument();
    expect(screen.getByText('Search the catalogue')).toBeInTheDocument();
  });
});
