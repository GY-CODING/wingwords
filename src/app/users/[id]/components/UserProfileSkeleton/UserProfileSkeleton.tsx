import { ProfileHeaderSkeleton } from '@/app/profile/components/ProfileHeader/ProfileHeaderSkeleton';
import { BooksListSkeleton } from '@/app/profile/components/BooksList/BooksListSkeleton';
import { ProfileSkeletonLayout } from '@/app/profile/components/ProfileSkeletonLayout';
import { PROFILE_TWO_COLUMNS } from '@/app/profile/utils/profileLayout';
import { Box } from '@mui/material';

/** Someone else's profile while it loads, in the same frame as the page. */
export const UserProfileSkeleton = () => (
  <ProfileSkeletonLayout
    stackedHeader={<ProfileHeaderSkeleton canEdit={false} />}
  >
    <Box sx={{ mt: 6, [PROFILE_TWO_COLUMNS]: { mt: 0 } }}>
      <BooksListSkeleton />
    </Box>
  </ProfileSkeletonLayout>
);
