import React from 'react';
import { ProfileHeaderSkeleton } from './ProfileHeader/ProfileHeaderSkeleton';
import { TabsSkeleton } from './TabsSkeleton';
import { BooksListSkeleton } from './BooksList/BooksListSkeleton';
import { ProfileSkeletonLayout } from './ProfileSkeletonLayout';

export const ProfilePageSkeleton: React.FC = () => (
  <ProfileSkeletonLayout
    stackedHeader={
      <>
        <ProfileHeaderSkeleton />
        <TabsSkeleton />
      </>
    }
  >
    <BooksListSkeleton />
  </ProfileSkeletonLayout>
);

export default ProfilePageSkeleton;
