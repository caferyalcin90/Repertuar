import { Category, Song, CustomTheme } from '../types';

export const DEFAULT_CUSTOM_THEME: CustomTheme = {
  background: 'linear-gradient(135deg, #0f172a 0%, #020617 100%)',
  cardBg: 'rgba(30, 41, 59, 0.45)',
  textColor: '#e2e8f0',
  accentColor: '#3b82f6',
  borderColors: 'rgba(255, 255, 255, 0.08)',
  bgBlur: 12,
  bgOpacity: 65,
  bgImage: 'glassy-gradient',
};

export const INITIAL_SONGS: Record<string, Song> = {
  'song-1': {
    id: 'song-1',
    title: 'Duydum ki Unutmuşsun',
    lyrics: `Duydum ki unutmuşsun gözlerimin rengini
Duydum ki unutmuşsun gözlerimin rengini
Yazık olmuş o gözlerden sana akan yaşlara
Yazık olmuş o gözlerden sana akan yaşlara

Bir zamanlar sevginle ateşlenen başımı
Dizlerinin yerine dayasaydım taşlara
Dizlerinin yerine dayasaydım taşlara

Hani şarkı söyleyen o dudaklar bükük de
Hani şarkı söyleyen o dudaklar bükük de
Hani aşkı anlatan o tatlı sözler nerde?
Hani aşkı anlatan o tatlı sözler nerde?

Bir zamanlar sevginle ateşlenen başımı
Dizlerinin yerine dayasaydım taşlara
Dizlerinin yerine dayasaydım taşlara`,
    editorSettings: {
      font: 'Inter',
      size: 18,
      isBold: false,
      isItalic: false,
      isUnderline: false,
      textColor: '#ffffff',
      bgColor: 'transparent',
    },
    isFavorite: true,
    rating: 5,
    usageCount: 24,
    lastUsedAt: '2026-06-12T10:30:00Z',
    lastEditedAt: '2026-06-12T10:30:00Z',
    artist: 'Zeki Müren',
    key: 'Rast',
    makam: 'Nihavend',
    tempo: 78,
    genre: 'Türk Sanat Müziği',
    style: 'Klasik',
    ton: 'Sol',
    rhythm: 'Düyek Duyum',
    year: '1970',
    duration: '04:15',
    notes: 'Sahnede giriş keman taksimi ile yapılacak. Son nakarat yavaşlayarak bitecek.',
    customFields: {},
  },
  'song-2': {
    id: 'song-2',
    title: 'Mihriban',
    lyrics: `Sarı saçlarına deli gönlümü
Bağlamışım, çözülmüyor Mihriban
Ayrılıktan zor belleme ölümü
Görmeyince sezilmiyor Mihriban
Yâr, deyince kalem elden düşüyor
Gözlerim görmüyor, aklım şaşıyor
Özlemek mi, bu her an yakıyor
Görmeyince sezilmiyor Mihriban

Lambada titreyen alev üşüyor
Aşk kağıda yazılmıyor Mihriban
Lambada titreyen alev üşüyor
Aşk kağıda yazılmıyor Mihriban

Tabiplerde ilaç yoktur yarama
Aşk deyince ötesini arama
Her nesnenin bir bitimi var ama
Aşka hudut çizilmiyor Mihriban
Lambada titreyen alev üşüyor
Aşk kağıda yazılmıyor Mihriban`,
    editorSettings: {
      font: 'Inter',
      size: 19,
      isBold: true,
      isItalic: false,
      isUnderline: false,
      textColor: '#fef08a',
      bgColor: 'transparent',
    },
    isFavorite: true,
    rating: 4,
    usageCount: 18,
    lastUsedAt: '2026-06-11T20:15:00Z',
    lastEditedAt: '2026-06-11T20:15:00Z',
    artist: 'Musa Eroğlu',
    key: 'La / Kürdi',
    makam: 'Kürdi',
    tempo: 84,
    genre: 'Türk Halk Müziği',
    style: 'Türkü',
    ton: 'La',
    rhythm: '4/4 Akıcı',
    year: '1990',
    duration: '05:02',
    notes: 'Yavaş ritimle başla, bağlama solosunda seyirciyle beraber söyle.',
    customFields: {},
  },
  'song-3': {
    id: 'song-3',
    title: 'Seni Yazdım Kalbime',
    lyrics: `Solmadan gel artık aşkımın gülü
Olsa da konuşsa kalbimin dili
Küçücük dünyamda bir bilsen seni
Nasıl özledim de nasıl bekledim

Seni yazdım kalbime, seni yazdım kalbime
Seni yazdım kalbime, seni yazdım kalbime
Seni sildim mi sandın, seni sildim mi sandın?
Yalan sözlere inanıp da, seni sildim mi sandın?

Aklıma gelse de o yeşil gözlerin
Gitmiyor kulağımda o tatlı sözlerin
Kimse dolduramadı, o boş yerini
Nasıl özledim de nasıl bekledim

Seni yazdım kalbime, seni yazdım kalbime
Seni sildim mi sandın, seni sildim mi sandın?
Yalan sözlere inanıp da, seni sildim mi sandın?`,
    editorSettings: {
      font: 'Inter',
      size: 18,
      isBold: false,
      isItalic: false,
      isUnderline: false,
      textColor: '#ffffff',
      bgColor: 'transparent',
    },
    isFavorite: false,
    rating: 5,
    usageCount: 35,
    lastUsedAt: '2026-06-12T13:45:00Z',
    lastEditedAt: '2026-06-12T13:45:00Z',
    artist: 'Müslüm Gürses',
    key: 'La',
    makam: 'Hicaz',
    tempo: 75,
    genre: 'Arabesk',
    style: 'Damar Arabesk',
    ton: 'Do Minör',
    rhythm: '2/4 Ağır Arabesk',
    year: '1986',
    duration: '04:40',
    notes: 'Koro eşliğinde söylenecek yerler nakaratta.',
    customFields: {},
  },
  'song-4': {
    id: 'song-4',
    title: 'Aldırma Gönül',
    lyrics: `Başın öne eğilmesin
Aldırma gönül aldırma
Ağlama duvar bükülmesin
Aldırma gönül aldırma
Gönül aldırma, aldırma gönül aldırma

Dışarda deli dalgalar devirir duvarları
Duvarlar arkasında sinesinde yaraları
Görmeyince sezilmiyor, kaplıyor her yanı
Dertlerin kalkınca şaha
Yalvar da el aç Allah'a
Kavuşursun bir gün feraha
Aldırma gönül aldırma
Gönül aldırma, aldırma gönül aldırma`,
    editorSettings: {
      font: 'Inter',
      size: 18,
      isBold: false,
      isItalic: true,
      isUnderline: false,
      textColor: '#93c5fd',
      bgColor: 'transparent',
    },
    isFavorite: false,
    rating: 3,
    usageCount: 12,
    lastUsedAt: '2026-06-08T15:00:00Z',
    lastEditedAt: '2026-06-10T11:20:00Z',
    artist: 'Edip Akbayram',
    key: 'Mi Minör',
    makam: 'Özgün',
    tempo: 92,
    genre: 'Özgün Müzik',
    style: 'Pop / Rock',
    ton: 'Mi',
    rhythm: '4/4',
    year: '1977',
    duration: '03:50',
    notes: 'Batarist ritmi 2. kıtadan sonra hızlandıracak.',
    customFields: {},
  }
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Türk Sanat Müziği',
    icon: 'Music',
    color: '#ec4899', // Pink
    isExpanded: true,
    fontSettings: {
      family: 'Inter',
      size: 14,
      bold: true,
      italic: false,
      color: '#e2e8f0',
    },
    songIds: ['song-1'],
  },
  {
    id: 'cat-2',
    name: 'Türk Halk Müziği',
    icon: 'Music2',
    color: '#f59e0b', // Amber
    isExpanded: true,
    fontSettings: {
      family: 'Inter',
      size: 14,
      bold: true,
      italic: false,
      color: '#e2e8f0',
    },
    songIds: ['song-2'],
  },
  {
    id: 'cat-3',
    name: 'Pop',
    icon: 'Radio',
    color: '#3b82f6', // Blue
    isExpanded: true,
    fontSettings: {
      family: 'Inter',
      size: 14,
      bold: true,
      italic: false,
      color: '#e2e8f0',
    },
    songIds: ['song-4'],
  },
  {
    id: 'cat-4',
    name: 'Arabesk',
    icon: 'HeartCrash',
    color: '#ef4444', // Red
    isExpanded: true,
    fontSettings: {
      family: 'Inter',
      size: 14,
      bold: true,
      italic: false,
      color: '#e2e8f0',
    },
    songIds: ['song-3'],
  },
];
