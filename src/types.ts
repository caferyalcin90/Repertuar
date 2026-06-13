export interface CustomTheme {
  background: string;
  cardBg: string;
  textColor: string;
  accentColor: string;
  borderColors: string;
  bgBlur: number;       // Blur value in px (e.g. 10)
  bgOpacity: number;    // Opacity value (0 to 100)
  bgImage: string | null; // CSS background style or image url
}

export type ThemeType = 'light' | 'dark' | 'custom_mystic' | 'custom_warm' | 'geometric' | 'custom';

export interface FontSettings {
  family: string;
  size: number;
  bold: boolean;
  italic: boolean;
  color: string;
}

export interface EditorSettings {
  font: string;
  size: number;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  textColor: string;
  bgColor: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isExpanded: boolean;
  fontSettings: FontSettings;
  songIds: string[];
  isArchived?: boolean;
  archivedAt?: string;
  archiveNotes?: string;
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface Song {
  id: string;
  title: string;
  lyrics: string;
  editorSettings: EditorSettings;
  isFavorite: boolean;
  rating: number; // 0 to 5
  usageCount: number;
  lastUsedAt: string | null;
  lastEditedAt: string;
  
  // Custom metadata fields
  artist: string;
  key: string;       // Karar
  makam: string;
  tempo: number;     // BPM
  genre: string;     // Tür
  style: string;     // Tarz
  ton: string;       // Ton
  rhythm: string;    // Ritim
  year: string;
  duration: string;  // Süre
  notes: string;
  
  // Dynamic custom metadata fields (added by user)
  customFields?: Record<string, string>;

  // Trash, Archive & Status tag fields
  statusTag?: 'aktif' | 'favori' | 'arsiv' | 'silinmis' | 'sahne' | 'yeni';
  isArchived?: boolean;
  archivedAt?: string;
  archiveNotes?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  originalCategoryId?: string;
}

export interface AppState {
  songs: Record<string, Song>;
  categories: Category[];
  activeCategoryId: string | null;
  activeSongId: string | null;
  theme: ThemeType;
  customTheme: CustomTheme;
  autoScrollSpeed: number; // lines per micro-second or arbitrary value
  showLineNumbers: boolean;
  recentSongIds: string[];
}

export interface BackupData {
  songs: Record<string, Song>;
  categories: Category[];
  theme: ThemeType;
  customTheme: CustomTheme;
  recentSongIds: string[];
}
