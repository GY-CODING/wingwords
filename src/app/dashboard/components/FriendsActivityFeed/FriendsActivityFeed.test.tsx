import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { useActivityLike } from '@/hooks/activities/useActivityLike';
import { FriendsActivityFeed } from './FriendsActivityFeed';

jest.mock('next/navigation', () => ({ useRouter: jest.fn() }));
jest.mock('@/lib/i18n/I18nProvider', () => ({
  useTranslation: () => ({ t: (key: string) => key, locale: 'en' }),
}));
jest.mock('@/hooks/activities/useActivityLike', () => ({
  useActivityLike: jest.fn(),
}));
jest.mock(
  '@/app/components/atoms/ActivityCard/components/ActivityBadges',
  () => ({
    ActivityBadges: () => null,
  })
);
jest.mock('@/app/components/atoms/UserAvatar', () => ({
  UserAvatar: ({ alt }: { alt: string }) => <span>{`avatar ${alt}`}</span>,
}));
jest.mock('./ActivityCover', () => ({
  ActivityCover: ({ url, onClick }: { url: string; onClick: () => void }) => (
    <button onClick={onClick}>{`cover ${url}`}</button>
  ),
}));
jest.mock('../../motion/LikeButton', () => ({
  // A plain button that ignores `disabled`, to reach the hook's own guards.
  LikeButton: ({
    count,
    isLiked,
    onClick,
  }: {
    count: number;
    isLiked: boolean;
    onClick: (e: React.MouseEvent) => void;
  }) => (
    <button
      onClick={onClick}
    >{`${isLiked ? 'liked' : 'like'} ${count}`}</button>
  ),
}));

const push = jest.fn();
const toggleLike = jest.fn();
let observers: {
  callback: IntersectionObserverCallback;
  disconnect: jest.Mock;
}[];

beforeAll(() => {
  global.IntersectionObserver = jest.fn(
    (callback: IntersectionObserverCallback) => {
      const observer = { callback, observe: jest.fn(), disconnect: jest.fn() };
      observers.push(observer);
      return observer;
    }
  ) as never;
});

beforeEach(() => {
  jest.clearAllMocks();
  observers = [];
  (useRouter as jest.Mock).mockReturnValue({ push });
  (useActivityLike as jest.Mock).mockReturnValue({ toggleLike });
});

const activity = (overrides: Record<string, unknown> = {}) => ({
  activityId: 'a1',
  profileId: 'p1',
  userId: 'p1',
  username: 'Ana',
  userPicture: null,
  bookId: '10',
  message: 'Ana has started reading "Dune" by Herbert.',
  date: new Date().toISOString(),
  likes: [],
  ...overrides,
});

const intersect = (isIntersecting: boolean) =>
  act(() =>
    observers
      .at(-1)!
      .callback(
        [{ isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver
      )
  );

describe('FriendsActivityFeed', () => {
  it('shows skeletons while loading and a hint when empty', () => {
    const { rerender } = render(
      <FriendsActivityFeed activities={[]} isLoading />
    );
    expect(screen.queryByText('dashboard.activity.empty')).toBeNull();
    rerender(<FriendsActivityFeed activities={[]} isLoading={false} />);
    expect(screen.getByText('dashboard.activity.empty')).toBeInTheDocument();
  });

  it('opens the book and the friend', () => {
    render(
      <FriendsActivityFeed
        activities={[activity()] as never}
        isLoading={false}
        covers={{ '10': 'dune.jpg' }}
      />
    );
    expect(screen.getByText('dashboard.activity.started')).toBeInTheDocument();
    fireEvent.click(screen.getByText('cover dune.jpg'));
    expect(push).toHaveBeenLastCalledWith('/books/10');
    fireEvent.click(screen.getByText('avatar Ana'));
    expect(push).toHaveBeenLastCalledWith('/users/p1');
  });

  it('does not navigate from an activity without book or author', () => {
    const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
    render(
      <FriendsActivityFeed
        activities={
          [
            activity({
              bookId: undefined,
              userId: '',
              profileId: '',
              username: null,
              date: hourAgo,
            }),
            activity({ username: '', userId: '', profileId: 'p2' }),
          ] as never
        }
        isLoading={false}
      />
    );
    fireEvent.click(screen.getAllByText('activity.message.started')[0]);
    fireEvent.click(screen.getByText('1 hour ago'));
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByText(/^cover/)).toBeNull();

    fireEvent.click(screen.getAllByText('activity.message.started')[1]);
    expect(push).toHaveBeenLastCalledWith('/books/10');
  });

  it('likes and unlikes at once, keeping what the server answers', async () => {
    toggleLike.mockResolvedValueOnce(['me', 'leo']).mockResolvedValueOnce(null);
    render(
      <FriendsActivityFeed
        activities={[activity({ likes: undefined })] as never}
        isLoading={false}
        currentUserId="me"
      />
    );
    await act(async () => {
      fireEvent.click(screen.getByText('like 0'));
    });
    expect(toggleLike).toHaveBeenCalledWith('a1', 'p1');
    expect(screen.getByText('liked 2')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText('liked 2'));
    });
    expect(screen.getByText('liked 2')).toBeInTheDocument();
  });

  it('ignores a like without a session, without an id or while saving', async () => {
    let finish!: (v: string[]) => void;
    toggleLike.mockReturnValue(new Promise((r) => (finish = r)));
    const { rerender } = render(
      <FriendsActivityFeed
        activities={[activity()] as never}
        isLoading={false}
      />
    );
    fireEvent.click(screen.getByText('like 0'));
    expect(toggleLike).not.toHaveBeenCalled();

    rerender(
      <FriendsActivityFeed
        activities={[activity({ activityId: '' })] as never}
        isLoading={false}
        currentUserId="me"
      />
    );
    fireEvent.click(screen.getByText('like 0'));
    expect(toggleLike).not.toHaveBeenCalled();

    rerender(
      <FriendsActivityFeed
        activities={[activity()] as never}
        isLoading={false}
        currentUserId="me"
      />
    );
    fireEvent.click(screen.getByText('like 0'));
    fireEvent.click(screen.getByText('liked 1'));
    expect(toggleLike).toHaveBeenCalledTimes(1);
    await act(async () => finish(['me']));
  });

  it('loads the next page when the end of the feed comes into view', () => {
    const loadMore = jest.fn();
    const { rerender, unmount } = render(
      <FriendsActivityFeed
        activities={[activity()] as never}
        isLoading={false}
        loadMore={loadMore}
        hasNext
        isLoadingMore
      />
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    intersect(false);
    expect(loadMore).not.toHaveBeenCalled();
    intersect(true);
    expect(loadMore).toHaveBeenCalledTimes(1);

    rerender(
      <FriendsActivityFeed
        activities={[activity(), activity({ activityId: 'a2' })] as never}
        isLoading={false}
        loadMore={loadMore}
        hasNext={false}
      />
    );
    intersect(true);
    expect(loadMore).toHaveBeenCalledTimes(1);
    unmount();
    expect(observers.at(-1)!.disconnect).toHaveBeenCalled();
  });

  it('does not watch the end without a way to load more', () => {
    render(
      <FriendsActivityFeed
        activities={[activity()] as never}
        isLoading={false}
      />
    );
    expect(observers).toHaveLength(0);
  });
});
