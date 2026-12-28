import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProfileNavigation } from './ProfileNavigation';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const renderNavigation = (showListsTab?: boolean) =>
  render(
    <ProfileNavigation
      activeTab={0}
      onTabChange={jest.fn()}
      showListsTab={showListsTab}
    />
  );

describe('ProfileNavigation', () => {
  it('shows the Lists tab by default', () => {
    renderNavigation();
    expect(screen.getByText('profile.nav.lists')).toBeInTheDocument();
  });

  it('hides the Lists tab when the profile has no lists to show', () => {
    renderNavigation(false);
    expect(screen.queryByText('profile.nav.lists')).not.toBeInTheDocument();
    expect(screen.getByText('profile.nav.library')).toBeInTheDocument();
  });
});
