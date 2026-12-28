import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import BarChartIcon from '@mui/icons-material/BarChart';
import BuildIcon from '@mui/icons-material/Build';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import FavoriteIcon from '@mui/icons-material/Favorite';
import GroupsIcon from '@mui/icons-material/Groups';
import ImportExportIcon from '@mui/icons-material/ImportExport';
import LanguageIcon from '@mui/icons-material/Language';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';

export interface ChangelogFeature {
  messageId: string;
  icon: React.ElementType;
}

export interface ChangelogVersion {
  version: string;
  dateMessageId: string;
  titleMessageId: string;
  introMessageId: string;
  isLatest?: boolean;
  features: ChangelogFeature[];
}

/**
 * Changelog versions ordered newest-first.
 * Each messageId maps to a key in app.lang.ts.
 */
export const CHANGELOG_VERSIONS: ChangelogVersion[] = [
  {
    version: '1.2',
    dateMessageId: 'changelog.v1-2.date',
    titleMessageId: 'changelog.v1-2.title',
    introMessageId: 'changelog.v1-2.intro',
    isLatest: true,
    features: [
      { messageId: 'changelog.v1-2.feature.1', icon: WorkspacePremiumIcon }, // Salón de la Fama 3D
      { messageId: 'changelog.v1-2.feature.2', icon: LockIcon }, // Listas privadas y orden
      { messageId: 'changelog.v1-2.feature.3', icon: AutoStoriesIcon }, // Página del libro
      { messageId: 'changelog.v1-2.feature.4', icon: CalendarMonthIcon }, // Inicio
      { messageId: 'changelog.v1-2.feature.5', icon: FavoriteIcon }, // Me gusta y sin recargar
      { messageId: 'changelog.v1-2.feature.6', icon: BuildIcon }, // Arreglos
    ],
  },
  {
    version: '1.1',
    dateMessageId: 'changelog.v1-1.date',
    titleMessageId: 'changelog.v1-1.title',
    introMessageId: 'changelog.v1-1.intro',
    features: [
      { messageId: 'changelog.v1-1.feature.2', icon: DragIndicatorIcon }, // Listas
      { messageId: 'changelog.v1-1.feature.3', icon: ImportExportIcon }, // Import
      { messageId: 'changelog.v1-1.feature.1', icon: LanguageIcon }, // Idiomas
    ],
  },
  {
    version: '1.0',
    dateMessageId: 'changelog.v1-0.date',
    titleMessageId: 'changelog.v1-0.title',
    introMessageId: 'changelog.v1-0.intro',
    features: [
      { messageId: 'changelog.v1-0.feature.1', icon: AutoStoriesIcon },
      { messageId: 'changelog.v1-0.feature.2', icon: GroupsIcon },
      { messageId: 'changelog.v1-0.feature.3', icon: WorkspacePremiumIcon },
      { messageId: 'changelog.v1-0.feature.4', icon: BarChartIcon },
      { messageId: 'changelog.v1-0.feature.5', icon: PersonIcon },
    ],
  },
];
