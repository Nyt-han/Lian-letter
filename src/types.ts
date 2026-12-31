export type PaperThemeId = 'cotton' | 'parchment' | 'blush' | 'sage' | 'midnight';
export type LetterFontId = 'serif' | 'sans' | 'mono';
export type SealColorId = 'burgundy' | 'navy' | 'forest' | 'gold' | 'rose';
export type LetterStatus = 'draft' | 'sealed' | 'archived';

export type LetterOccasion =
  | 'New Year'
  | 'Just Because'
  | 'Anniversary'
  | 'Birthday'
  | 'Gratitude'
  | 'Apology'
  | 'Missing You'
  | 'Milestone'
  | 'Future Self';

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  defaultSignature: string;
  defaultSalutation: string;
  createdAt: string;
}

export interface StoredAccount extends UserProfile {
  passwordHash: string;
  salt: string;
}

export interface Letter {
  id: string;
  userId: string;
  title: string;
  recipientName: string;
  recipientRelationship?: string;
  occasion: LetterOccasion;
  salutation: string;
  body: string;
  closing: string;
  signature: string;
  postscript?: string;
  paperTheme: PaperThemeId;
  fontStyle: LetterFontId;
  sealColor: SealColorId;
  sealInitial: string;
  status: LetterStatus;
  favorite: boolean;
  ruledLines: boolean;
  openOnDate?: string; // ISO YYYY-MM-DD
  sealedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LetterTemplate {
  id: string;
  title: string;
  occasion: LetterOccasion;
  summary: string;
  salutation: string;
  body: string;
  closing: string;
  postscript?: string;
  paperTheme: PaperThemeId;
  fontStyle: LetterFontId;
  sealColor: SealColorId;
  image?: string;
}

export interface PaperThemeConfig {
  id: PaperThemeId;
  label: string;
  bgHex: string;
  borderHex: string;
  textHex: string;
  mutedHex: string;
  accentHex: string;
  isDark: boolean;
}

export interface SealColorConfig {
  id: SealColorId;
  label: string;
  hex: string;
  ringHex: string;
  textHex: string;
}

export const PAPER_THEMES: Record<PaperThemeId, PaperThemeConfig> = {
  cotton: {
    id: 'cotton',
    label: 'Cotton White',
    bgHex: '#FFFFFF',
    borderHex: '#E5E7EB',
    textHex: '#161925',
    mutedHex: '#525866',
    accentHex: '#9F1239',
    isDark: false,
  },
  parchment: {
    id: 'parchment',
    label: 'Archival Linen',
    bgHex: '#F7F3EA',
    borderHex: '#E2D9C8',
    textHex: '#231F1A',
    mutedHex: '#635A4E',
    accentHex: '#881337',
    isDark: false,
  },
  blush: {
    id: 'blush',
    label: 'Soft Vellum',
    bgHex: '#FAF2F4',
    borderHex: '#EBD9DE',
    textHex: '#26181C',
    mutedHex: '#6B4E56',
    accentHex: '#9F1239',
    isDark: false,
  },
  sage: {
    id: 'sage',
    label: 'Pressed Sage',
    bgHex: '#F1F5F2',
    borderHex: '#D6E0D9',
    textHex: '#1B241E',
    mutedHex: '#526158',
    accentHex: '#2C4C3B',
    isDark: false,
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight Ink',
    bgHex: '#171B26',
    borderHex: '#2C3344',
    textHex: '#F3F4F6',
    mutedHex: '#9CA3AF',
    accentHex: '#E11D48',
    isDark: true,
  },
};

export const SEAL_COLORS: Record<SealColorId, SealColorConfig> = {
  burgundy: {
    id: 'burgundy',
    label: 'Burgundy',
    hex: '#8F1D36',
    ringHex: '#6E1428',
    textHex: '#FCE7EB',
  },
  navy: {
    id: 'navy',
    label: 'Midnight Navy',
    hex: '#1E2D4C',
    ringHex: '#141F36',
    textHex: '#E5ECF8',
  },
  forest: {
    id: 'forest',
    label: 'Forest',
    hex: '#264637',
    ringHex: '#1A3126',
    textHex: '#E4F0EA',
  },
  gold: {
    id: 'gold',
    label: 'Antique Gold',
    hex: '#9A742B',
    ringHex: '#77581D',
    textHex: '#FCF4DF',
  },
  rose: {
    id: 'rose',
    label: 'Dusty Rose',
    hex: '#9C5562',
    ringHex: '#7A3E49',
    textHex: '#FBECEF',
  },
};

export const OCCASIONS: LetterOccasion[] = [
  'New Year',
  'Just Because',
  'Anniversary',
  'Birthday',
  'Gratitude',
  'Apology',
  'Missing You',
  'Milestone',
  'Future Self',
];

export const LETTER_FONTS: Record<
  LetterFontId,
  { id: LetterFontId; label: string; sample: string; className: string; cssFamily: string }
> = {
  serif: {
    id: 'serif',
    label: 'Editorial Serif',
    sample: 'Cormorant',
    className: 'font-serif',
    cssFamily: '"Cormorant Garamond", Georgia, serif',
  },
  sans: {
    id: 'sans',
    label: 'Clean Modern',
    sample: 'Jakarta Sans',
    className: 'font-sans',
    cssFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
  },
  mono: {
    id: 'mono',
    label: 'Typewriter',
    sample: 'IBM Plex',
    className: 'font-mono',
    cssFamily: '"IBM Plex Mono", ui-monospace, monospace',
  },
};

export const MEDIA_ASSETS = {
  newYearDesk: '/src/assets/images/new_year_desk_midnight_1798624921700.jpg',
  newYearBanner: '/src/assets/images/new_year_dashboard_banner_1798624922228.jpg',
  loginDesk: '/src/assets/images/login_writing_desk_1798624113582.jpg',
  flatlayBanner: '/src/assets/images/stationery_flatlay_banner_1798624113215.jpg',
  botanicalPaper: '/src/assets/images/pressed_botanical_paper_1798624114073.jpg',
  morningWindow: '/src/assets/images/morning_letter_window_1798624112510.jpg',
};
