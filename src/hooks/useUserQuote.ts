import { useProfile } from './useProfile';

export function useUserQuote(profileId: string): {
  quote: string;
  isLoading: boolean;
} {
  const { profile, isLoading } = useProfile(profileId);
  return { quote: profile?.hallOfFame?.quote ?? '', isLoading };
}
