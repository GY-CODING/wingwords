import React from 'react';
import { render, screen } from '@testing-library/react';
import { UUID } from 'crypto';
import { BookList, EListVisibility } from '@/domain/list.model';
import { useLists } from '@/hooks/useLists';
import { ListsTab } from './ListsTab';

jest.mock('@/hooks/useLists', () => ({ useLists: jest.fn() }));

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('../ListCard/ListCard', () => ({
  ListCard: ({ list, href }: { list: BookList; href: string }) => (
    <a href={href}>{list.name}</a>
  ),
}));

const mockUseLists = useLists as jest.MockedFunction<typeof useLists>;

const friendList: BookList = {
  id: '0b6c1f9e-2f4a-4f7e-9b1a-1c2d3e4f5a6b' as UUID,
  name: 'Cosmere',
  visibility: EListVisibility.PUBLIC,
  order: 0,
  books: [],
};

describe('ListsTab on a visited profile', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the visited lists without loading the viewer lists', () => {
    render(
      <ListsTab
        isOwnProfile={false}
        userId="friend-id"
        visitorLists={[friendList]}
      />
    );

    expect(mockUseLists).not.toHaveBeenCalled();
    expect(screen.getByText('Cosmere').closest('a')).toHaveAttribute(
      'href',
      `/users/friend-id/lists/${friendList.id}`
    );
    expect(screen.queryByText('lists.tab.new-list')).not.toBeInTheDocument();
  });
});
