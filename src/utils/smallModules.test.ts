import { configureStore } from '@reduxjs/toolkit';
import { renderHook } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import { formatPercent, formatProgress } from '@/domain/userData.model';
import { Locale, LOCALE_LABELS, SUPPORTED_LOCALES } from '@/lib/i18n/locales';
import {
  toCommunityUser,
  toFriend,
  toSessionUser,
} from '@/mapper/profile.mapper';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import userReducer, { clearProfile, setProfile } from '@/store/userSlice';
import formatActivity, { EActivity } from '@/utils/constants/formatActivity';
import { ETheme } from '@/utils/constants/theme.enum';
import {
  bigAutoGrid,
  bigMedia,
  bigPage,
  HEADER_HEIGHT_VARS,
  ZOOM_MEDIA,
} from '@/utils/layout/bigScreen';
import { listShareUrl } from '@/utils/shareLinks';

describe('userData.model', () => {
  it.each([
    [-1, '0'],
    [0, '0'],
    [0.5, 50],
    [1, 100],
    [120, 120],
  ])('formatProgress(%p) is %p', (input, output) => {
    expect(formatProgress(input)).toBe(output);
  });

  it('formatPercent turns a percentage into a ratio', () => {
    expect(formatPercent(25)).toBe(0.25);
  });
});

describe('locales and themes', () => {
  it('labels every supported locale', () => {
    expect(SUPPORTED_LOCALES).toContain(Locale.GL);
    expect(SUPPORTED_LOCALES.every((l) => LOCALE_LABELS[l])).toBe(true);
    expect(ETheme.DARK).toBe('dark');
  });
});

describe('profile.mapper', () => {
  const profile = {
    id: 'p1',
    username: 'ana',
    picture: 'a.png',
    email: 'a@test.dev',
  } as never;

  it('fills the optional fields', () => {
    expect(toSessionUser(profile)).toEqual({
      id: 'p1',
      username: 'ana',
      picture: 'a.png',
      phoneNumber: null,
      biography: '',
    });
    expect(toCommunityUser(profile).isFriend).toBe(false);
  });

  it('keeps the values that exist', () => {
    const full = {
      ...(profile as object),
      phoneNumber: '+34',
      biography: 'bio',
      isFriend: true,
    } as never;
    expect(toSessionUser(full)).toMatchObject({
      phoneNumber: '+34',
      biography: 'bio',
    });
    expect(toFriend(full).biography).toBe('bio');
    expect(toCommunityUser(full).isFriend).toBe(true);
  });
});

describe('store hooks and userSlice', () => {
  it('sets and clears the profile through the typed hooks', () => {
    const store = configureStore({ reducer: { user: userReducer } });
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(Provider, { store } as never, children);
    const { result } = renderHook(
      () => ({
        dispatch: useAppDispatch(),
        profile: useAppSelector((s) => s.user.profile),
      }),
      { wrapper }
    );
    result.current.dispatch(setProfile({ id: 'p1' } as never));
    expect(store.getState().user.profile).toEqual({ id: 'p1' });
    result.current.dispatch(clearProfile());
    expect(store.getState().user.profile).toBeNull();
  });
});

describe('formatActivity', () => {
  const book = { id: '9', title: 'Dune', author: { name: 'Herbert' } } as never;

  it('writes progress as a percentage or as pages', () => {
    expect(formatActivity(EActivity.BOOK_PROGRESS, 'ana', book, 0.4)).toContain(
      '(40%)'
    );
    expect(formatActivity(EActivity.BOOK_PROGRESS, 'ana', book, 120)).toContain(
      '(120 pages)'
    );
  });

  it('writes every activity type', () => {
    expect(formatActivity(EActivity.BOOK_STARED_READING, 'ana', book)).toBe(
      '[9] ana has started reading "Dune" by Herbert.'
    );
    expect(formatActivity(EActivity.BOOK_RATED, 'ana', book, 0, 4)).toContain(
      'rating of 4 stars'
    );
    expect(formatActivity(EActivity.BOOK_WANT_TO_READ, 'ana', book)).toContain(
      'want to read list'
    );
    expect(
      formatActivity(EActivity.BOOK_REVIEWED, 'ana', book, 0, 0, 'Great')
    ).toContain(': "Great".');
    expect(formatActivity(EActivity.BOOK_REVIEWED, 'ana', book)).toContain(
      ': "".'
    );
    expect(formatActivity('other' as EActivity, 'ana', book)).toBe(
      'Unknown activity'
    );
  });
});

describe('bigScreen', () => {
  it('builds the media queries and page styles', () => {
    expect(bigMedia(1700)).toContain('min-width: 1700px');
    expect(bigPage()[bigMedia(1700)]).toEqual({
      maxWidth: 'none',
      width: '92%',
    });
    expect(bigPage('80%', 50)[ZOOM_MEDIA]).toEqual({
      zoom: 1.25,
      minHeight: '40.00vh',
    });
    expect(bigAutoGrid(200)[bigMedia(1700)].gridTemplateColumns).toBe(
      'repeat(auto-fill, minmax(200px, 1fr))'
    );
    expect(HEADER_HEIGHT_VARS[ZOOM_MEDIA]).toEqual({ '--ww-header': '100px' });
  });
});

describe('shareLinks', () => {
  it('names the owner in the list link', () => {
    expect(listShareUrl('p 1', 'l1')).toBe(
      'https://wingwords.gycoding.com/users/p 1/lists/l1'
    );
  });
});
