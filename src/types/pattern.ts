export const PATTERN_CATEGORIES = [
  'Onboarding Flows',
  'Dashboard Designs',
  'Navigation Patterns',
  'Dark Mode Variants',
  'Notification Systems',
  'Button States & Animations',
  'Dropdown & Select Menus',
  'Swipe & Gesture Patterns',
  'Draggable Card Behaviors',
  'Transition & Animation References',
  'Layout Systems',
] as const;

export type PatternCategory = (typeof PATTERN_CATEGORIES)[number];

export type Orientation = 'Portrait' | 'Landscape' | 'Both';

export type ScreenVisualVariant =
  | 'onboarding-welcome'
  | 'onboarding-steps'
  | 'onboarding-permissions'
  | 'dashboard-finance'
  | 'dashboard-metrics'
  | 'dashboard-split'
  | 'nav-bottom-bar'
  | 'nav-rail'
  | 'nav-drawer'
  | 'dark-player'
  | 'dark-feed'
  | 'dark-settings'
  | 'notif-stack'
  | 'notif-banner'
  | 'notif-inbox'
  | 'btn-states'
  | 'btn-fab'
  | 'btn-segmented'
  | 'dropdown-select'
  | 'dropdown-filter'
  | 'dropdown-cascading'
  | 'swipe-deck'
  | 'swipe-actions'
  | 'swipe-pager'
  | 'drag-reorder'
  | 'drag-sheet'
  | 'drag-kanban'
  | 'trans-shared'
  | 'trans-spring'
  | 'trans-morph'
  | 'layout-master-detail'
  | 'layout-bento'
  | 'layout-editorial';

export interface ScreenshotAnnotation {
  id: string;
  xPct: number;
  yPct: number;
  note: string;
  createdAt: string;
}

export interface PatternScreenshot {
  id: string;
  caption: string;
  orientation: 'Portrait' | 'Landscape';
  imageUrl?: string;
  variant?: ScreenVisualVariant;
  accentColor?: string;
  annotations?: ScreenshotAnnotation[];
}

export interface PatternCollection {
  id: string;
  name: string;
  description: string;
  patternIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UIPattern {
  id: string;
  title: string;
  category: PatternCategory;
  orientation: Orientation;
  appName: string;
  appPlatform: 'Android' | 'iOS' | 'Cross-Platform';
  description: string;
  designNotes: string;
  accessibilityTips: string;
  tags: string[];
  screenshots: PatternScreenshot[];
  trendingRank?: number;
  savesCount: number;
  isBookmarked: boolean;
  isUserCreated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PatternBankExportPayload {
  schemaVersion: 1;
  appName: 'PatternBank';
  exportedAt: string;
  patternCount: number;
  patterns: UIPattern[];
  collections?: PatternCollection[];
}

export interface PatternFilterState {
  query: string;
  category: PatternCategory | 'All';
  orientation: Orientation | 'All';
  tag: string | null;
  onlyBookmarked: boolean;
}

export interface ImportValidationResult {
  valid: boolean;
  error?: string;
  patterns: UIPattern[];
  collections?: PatternCollection[];
  skippedCount: number;
}
