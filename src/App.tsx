import React, { useState, useEffect } from 'react';
import { Category, Song, ThemeType, CustomTheme, AppState, BackupData } from './types';
import { 
  DEFAULT_CUSTOM_THEME, INITIAL_SONGS, INITIAL_CATEGORIES 
} from './data/initialData';
import { PRESENT_THEMES } from './components/ThemeManager';

// Layout Sub-Components
import HeaderSearch from './components/HeaderSearch';
import LeftPanel from './components/LeftPanel';
import MiddlePanel from './components/MiddlePanel';
import RightPanel from './components/RightPanel';

// Overlay Sub-Components
import StatsDashboard from './components/StatsDashboard';
import ShortcutsOverlay from './components/ShortcutsOverlay';
import StageModeOverlay from './components/StageModeOverlay';

// Lucide Icons
import { Palette, X, Sparkles, Check, AlertCircle, RefreshCw, Layers } from 'lucide-react';

const STORAGE_KEY = 'sanatci_repertuar_v1';

export default function App() {
  // --- STATE ---
  const [songs, setSongs] = useState<Record<string, Song>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const [recentSongIds, setRecentSongIds] = useState<string[]>([]);
  
  // Theme state
  const [activeTheme, setActiveTheme] = useState<ThemeType>('geometric');
  const [customTheme, setCustomTheme] = useState<CustomTheme>(DEFAULT_CUSTOM_THEME);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilterField, setSearchFilterField] = useState('all');

  // Overlay states
  const [showStats, setShowStats] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showStageMode, setShowStageMode] = useState(false);
  const [showThemeConfigurator, setShowThemeConfigurator] = useState(false);

  // Alert/Snack notification
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Set List, Undo Last Delete, and Auto Backup states
  const [setListSongIds, setSetListSongIds] = useState<string[]>([]);
  const [lastDeleteAction, setLastDeleteAction] = useState<{
    type: 'song' | 'category';
    songId?: string;
    categoryId?: string;
    origSongIds?: string[];
    timestamp: number;
  } | null>(null);
  const [historyBackups, setHistoryBackups] = useState<{ timestamp: string; label: string; data: BackupData }[]>([]);

  // --- BOOTSTRAP INITIAL DATA & AUTO-SAVE TRIGGER ---
  useEffect(() => {
    // Load state from local storage
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      try {
        const parsed: AppState & { setListSongIds?: string[] } = JSON.parse(local);
        if (parsed.songs && parsed.categories) {
          setSongs(parsed.songs);
          setCategories(parsed.categories);
          setActiveCategoryId(parsed.activeCategoryId || null);
          setActiveSongId(parsed.activeSongId || null);
          setRecentSongIds(parsed.recentSongIds || []);
          setActiveTheme(parsed.theme || 'geometric');
          setCustomTheme(parsed.customTheme || DEFAULT_CUSTOM_THEME);
          if (parsed.setListSongIds) {
            setSetListSongIds(parsed.setListSongIds);
          }
          
          // Also load custom backups
          const bkKey = 'sanatci_repertuar_history_backups';
          const existingRaw = localStorage.getItem(bkKey);
          if (existingRaw) {
            setHistoryBackups(JSON.parse(existingRaw));
          }
          return;
        }
      } catch (err) {
        console.error('Local storage validation failed, booting initialData', err);
      }
    }
    
    // Default initial data bootstrap
    setSongs(INITIAL_SONGS);
    setCategories(INITIAL_CATEGORIES);
    setActiveCategoryId(INITIAL_CATEGORIES[0]?.id || null);
    setActiveSongId(INITIAL_CATEGORIES[0]?.songIds[0] || null);
    setRecentSongIds(INITIAL_CATEGORIES[0]?.songIds[0] ? [INITIAL_CATEGORIES[0].songIds[0]] : []);
    setActiveTheme('geometric');
    setCustomTheme(DEFAULT_CUSTOM_THEME);
    localStorage.setItem(STORAGE_KEY, ''); // Reset state on first initialization to activate theme
  }, []);

  // Sync state changes with localStorage instantaneously (Auto-Save)
  useEffect(() => {
    if (categories.length > 0) {
      const stateToSave: AppState & { setListSongIds?: string[] } = {
        songs,
        categories,
        activeCategoryId,
        activeSongId,
        theme: activeTheme,
        customTheme,
        autoScrollSpeed: 2,
        showLineNumbers: true,
        recentSongIds,
        setListSongIds
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    }
  }, [songs, categories, activeCategoryId, activeSongId, activeTheme, customTheme, recentSongIds, setListSongIds]);

  // Undo Delete Function
  const handleUndoDelete = () => {
    if (!lastDeleteAction) {
      showToast('Geri alınacak silme işlemi bulunamadı.', 'info');
      return;
    }

    const { type, songId, categoryId, origSongIds } = lastDeleteAction;

    if (type === 'song' && songId && categoryId) {
      const song = songs[songId];
      if (song) {
        const updatedSongs = { ...songs };
        updatedSongs[songId] = {
          ...updatedSongs[songId],
          isDeleted: false,
          deletedAt: undefined,
          originalCategoryId: undefined,
          statusTag: 'aktif'
        };
        setSongs(updatedSongs);

        setCategories(categories.map(c => {
          if (c.id === categoryId) {
            const clean = c.songIds.filter(id => id !== songId);
            return {
              ...c,
              isDeleted: false,
              songIds: [...clean, songId]
            };
          }
          return c;
        }));

        setActiveCategoryId(categoryId);
        setActiveSongId(songId);
        showToast(`Silme işlemi geri alındı: "${song.title}" parçasını kurtardık.`, 'success');
      }
    } else if (type === 'category' && categoryId) {
      setCategories(categories.map(c => {
        if (c.id === categoryId) {
          return { ...c, isDeleted: false, deletedAt: undefined };
        }
        return c;
      }));

      const updatedSongs = { ...songs };
      if (origSongIds) {
        origSongIds.forEach(id => {
          if (updatedSongs[id]) {
            updatedSongs[id] = {
              ...updatedSongs[id],
              isDeleted: false,
              deletedAt: undefined,
              statusTag: 'aktif'
            };
          }
        });
      }
      setSongs(updatedSongs);
      setActiveCategoryId(categoryId);
      showToast('Silme işlemi geri alındı: Kategori ve altındaki şarkılar kurtarıldı.', 'success');
    }

    setLastDeleteAction(null);
  };

  // --- KEYBOARD SHORTCUTS GLOBAL HANDLERS ---
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      // Ctrl + Z Undo Delete
      if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleUndoDelete();
      }

      // Ctrl + F Focus Search
      if (e.key === 'f' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-query');
        searchInput?.focus();
        showToast('Arama çubuğu odaklandı', 'info');
      }

      // Ctrl + S Save Trigger Manual (Otomatik kaydolur)
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        showToast('Tüm repertuar başarıyla kaydedildi! (Otomatik kayıt devrede)', 'success');
      }

      // Alt + P Print Trigger
      if (e.key === 'p' && e.altKey) {
        e.preventDefault();
        const printBtn = document.getElementById('btn-print');
        printBtn?.click();
      }

      // Esc closes menus
      if (e.key === 'Escape') {
        setShowStats(false);
        setShowShortcuts(false);
        setShowThemeConfigurator(false);
      }
    };

    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [songs, categories, lastDeleteAction]);

  // Handle Event for custom Set List reordering bubbling
  useEffect(() => {
    const handleReorder = (e: any) => {
      if (e.detail) {
        setSetListSongIds(e.detail);
      }
    };
    window.addEventListener('reorder-setlist', handleReorder);
    return () => window.removeEventListener('reorder-setlist', handleReorder);
  }, []);

  // Helper toast notification
  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  };

  // --- CATEGORY STATE MUTATORS ---
  const handleAddCategory = () => {
    const newId = `cat-${Date.now()}`;
    const newCat: Category = {
      id: newId,
      name: 'Yeni Kategori',
      icon: 'Music',
      color: '#3b82f6',
      isExpanded: true,
      fontSettings: {
        family: 'Inter',
        size: 14,
        bold: true,
        italic: false,
        color: '#f8fafc',
      },
      songIds: []
    };
    
    setCategories([...categories, newCat]);
    setActiveCategoryId(newId);
    showToast('Yeni kategori oluşturuldu. İsim düzenlemek için çift tıklayın.', 'success');
  };

  const handleUpdateCategory = (id: string, fields: Partial<Category>) => {
    setCategories(categories.map(c => c.id === id ? { ...c, ...fields } : c));
  };

  // Function to create auto recovery backups before critical edits/deletes
  const createAutoBackup = (label: string) => {
    try {
      const backup: BackupData = {
        songs,
        categories,
        theme: activeTheme,
        customTheme,
        recentSongIds
      };
      
      const key = 'sanatci_repertuar_history_backups';
      const existingRaw = localStorage.getItem(key);
      const existing: any[] = existingRaw ? JSON.parse(existingRaw) : [];
      
      const newBackup = {
        timestamp: new Date().toISOString(),
        label,
        data: backup
      };
      
      // Keep up to 12 backups
      const updated = [newBackup, ...existing].slice(0, 12);
      localStorage.setItem(key, JSON.stringify(updated));
      setHistoryBackups(updated);
    } catch (e) {
      console.error('Auto backup creation failed', e);
    }
  };

  const handleDeleteCategory = (id: string) => {
    const deletedCat = categories.find(c => c.id === id);
    if (!deletedCat) return;

    createAutoBackup(`Kategori Silindi: ${deletedCat.name}`);

    // Mark category as deleted (Move to Trash)
    setCategories(categories.map(c => {
      if (c.id === id) {
        return { ...c, isDeleted: true, deletedAt: new Date().toISOString() };
      }
      return c;
    }));

    // Mark all underlying songs as deleted
    const updatedSongs = { ...songs };
    deletedCat.songIds.forEach(songId => {
      if (updatedSongs[songId]) {
        updatedSongs[songId] = {
          ...updatedSongs[songId],
          isDeleted: true,
          deletedAt: new Date().toISOString(),
          originalCategoryId: id,
          statusTag: 'silinmis'
        };
      }
    });

    setSongs(updatedSongs);
    
    if (activeCategoryId === id) {
      setActiveCategoryId(null);
      setActiveSongId(null);
    }

    setLastDeleteAction({
      type: 'category',
      categoryId: id,
      origSongIds: deletedCat.songIds,
      timestamp: Date.now()
    });

    showToast('Kategori ve tüm şarkıları Çöp Kutusu\'na taşındı (Ctrl+Z ile geri alınabilir).', 'info');
  };

  const handleRestoreCategoryFromTrash = (id: string) => {
    const cat = categories.find(c => c.id === id);
    if (!cat) return;

    setCategories(categories.map(c => {
      if (c.id === id) {
        return { ...c, isDeleted: false, deletedAt: undefined };
      }
      return c;
    }));

    // Restore songs matching
    const updatedSongs = { ...songs };
    cat.songIds.forEach(songId => {
      if (updatedSongs[songId] && updatedSongs[songId].isDeleted) {
        updatedSongs[songId] = {
          ...updatedSongs[songId],
          isDeleted: false,
          deletedAt: undefined,
          statusTag: 'aktif'
        };
      }
    });
    setSongs(updatedSongs);
    setActiveCategoryId(id);

    showToast(`"${cat.name}" kategorisi ve bağlı şarkıları başarıyla geri yüklendi.`, 'success');
  };

  const handlePermanentlyDeleteCategory = (id: string) => {
    const cat = categories.find(c => c.id === id);
    if (!cat) return;

    if (!confirm(`"${cat.name}" Kategori ve bağlı şarkılarını kalıcı silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) return;

    createAutoBackup(`Kalıcı Silindi: ${cat.name} Kategori`);

    // Remove songs
    const updatedSongs = { ...songs };
    cat.songIds.forEach(songId => {
      delete updatedSongs[songId];
    });
    setSongs(updatedSongs);

    // Remove category
    setCategories(categories.filter(c => c.id !== id));
    showToast('Kategori ve şarkıları sistemden kalıcı olarak temizlendi.', 'success');
  };

  const handleReorderCategories = (reorderedList: Category[]) => {
    setCategories(reorderedList);
  };

  // --- SONG STATE MUTATORS ---
  const handleAddSong = (categoryId: string) => {
    const newSongId = `song-${Date.now()}`;
    const newSong: Song = {
      id: newSongId,
      title: 'Yeni Şarkı',
      lyrics: 'Şarkı sözlerini buraya yazın...',
      editorSettings: {
        font: 'Inter',
        size: 18,
        isBold: false,
        isItalic: false,
        isUnderline: false,
        textColor: '#f8fafc',
        bgColor: 'transparent',
      },
      isFavorite: false,
      rating: 0,
      usageCount: 0,
      lastUsedAt: null,
      lastEditedAt: new Date().toISOString(),
      artist: '',
      key: '',
      makam: '',
      tempo: 0,
      genre: '',
      style: '',
      ton: '',
      rhythm: '',
      year: '',
      duration: '',
      notes: '',
      customFields: {},
      statusTag: 'yeni'
    };

    setSongs(prev => ({ ...prev, [newSongId]: newSong }));
    
    // Add song association inside the target category
    setCategories(categories.map(c => {
      if (c.id === categoryId) {
        return { ...c, songIds: [...c.songIds, newSongId], isExpanded: true };
      }
      return c;
    }));

    setActiveSongId(newSongId);
    setActiveCategoryId(categoryId);
    showToast('Yeni şarkı başarıyla eklendi.', 'success');
  };

  const handleUpdateSong = (songId: string, fields: Partial<Song>) => {
    setSongs(prev => ({
      ...prev,
      [songId]: {
        ...prev[songId],
        ...fields
      }
    }));
  };

  const handleDeleteSong = (songId: string, categoryId: string) => {
    const song = songs[songId];
    if (!song) return;

    createAutoBackup(`Şarkı Silindi: ${song.title}`);

    // Set song status as deleted (Trash)
    const updatedSongs = { ...songs };
    updatedSongs[songId] = {
      ...updatedSongs[songId],
      isDeleted: true,
      deletedAt: new Date().toISOString(),
      originalCategoryId: categoryId,
      statusTag: 'silinmis'
    };
    setSongs(updatedSongs);

    // Remove association inside active categories
    setCategories(categories.map(c => {
      if (c.id === categoryId) {
        return { ...c, songIds: c.songIds.filter(id => id !== songId) };
      }
      return c;
    }));

    if (activeSongId === songId) {
      setActiveSongId(null);
    }

    setLastDeleteAction({
      type: 'song',
      songId,
      categoryId,
      timestamp: Date.now()
    });

    showToast('Şarkı Çöp Kutusu\'na taşındı (Ctrl+Z ile geri alınabilir).', 'info');
  };

  const handleRestoreSongFromTrash = (songId: string) => {
    const song = songs[songId];
    if (!song) return;

    const targetCatId = song.originalCategoryId || categories[0]?.id;
    if (!targetCatId) {
      showToast('Şarkının yüklenebileceği bir kategori bulunamadı!', 'error');
      return;
    }

    const updatedSongs = { ...songs };
    updatedSongs[songId] = {
      ...updatedSongs[songId],
      isDeleted: false,
      deletedAt: undefined,
      originalCategoryId: undefined,
      statusTag: 'aktif'
    };
    setSongs(updatedSongs);

    // Restore category alignment
    const catExists = categories.some(c => c.id === targetCatId);
    if (catExists) {
      setCategories(categories.map(c => {
        if (c.id === targetCatId) {
          const cleanSongIds = c.songIds.filter(id => id !== songId);
          return {
            ...c,
            isDeleted: false, // Auto restore category if it was deleted
            songIds: [...cleanSongIds, songId]
          };
        }
        return c;
      }));
    } else {
      // Create a restorative default category
      const restoredCat: Category = {
        id: targetCatId,
        name: 'Geri Yüklenenler',
        icon: 'FolderOpen',
        color: '#f59e0b',
        isExpanded: true,
        fontSettings: { family: 'Inter', size: 14, bold: true, italic: false, color: '#ffffff' },
        songIds: [songId]
      };
      setCategories(prev => [...prev, restoredCat]);
    }

    setActiveCategoryId(targetCatId);
    setActiveSongId(songId);
    showToast(`"${song.title}" başarıyla eski konumuna geri yüklendi.`, 'success');
  };

  const handlePermanentlyDeleteSong = (songId: string) => {
    const song = songs[songId];
    if (!song) return;

    if (!confirm(`"${song.title}" parçasını kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) return;

    createAutoBackup(`Kalıcı Silindi: ${song.title}`);

    const updatedSongs = { ...songs };
    delete updatedSongs[songId];
    setSongs(updatedSongs);

    // Cleanup reference keys
    setCategories(categories.map(c => ({
      ...c,
      songIds: c.songIds.filter(id => id !== songId)
    })));

    setSetListSongIds(prev => prev.filter(id => id !== songId));

    showToast('Şarkı sistemden kalıcı olarak silindi.', 'success');
  };

  const handleEmptyTrash = () => {
    const trashedCats = categories.filter(c => c.isDeleted);
    const trashedSongs = (Object.values(songs) as Song[]).filter(s => s.isDeleted);

    if (trashedCats.length === 0 && trashedSongs.length === 0) {
      showToast('Çöp kutusu zaten boş!', 'info');
      return;
    }

    if (!confirm(`Çöp kutusunda yer alan ${trashedCats.length} kategori ve ${trashedSongs.length} şarkıyı kalıcı olarak silmek istediğinize emin misiniz?`)) return;

    createAutoBackup('Çöp Kutusu Boşaltıldı');

    // Wipe songs
    const updatedSongs = { ...songs };
    Object.keys(updatedSongs).forEach(id => {
      if (updatedSongs[id].isDeleted) {
        delete updatedSongs[id];
      }
    });
    setSongs(updatedSongs);

    // Wipe categories
    const activeCategories = categories.filter(c => !c.isDeleted).map(c => ({
      ...c,
      songIds: c.songIds.filter(id => !songs[id] || !songs[id].isDeleted)
    }));
    setCategories(activeCategories);

    // Cleanup Set List
    setSetListSongIds(prev => prev.filter(id => updatedSongs[id]));

    showToast('Çöp kutusu başarıyla tamamen boşaltıldı.', 'success');
  };

  // --- ARCHIVE STATE MUTATORS ---
  const handleArchiveSong = (songId: string) => {
    const song = songs[songId];
    if (!song) return;

    const updatedSongs = { ...songs };
    updatedSongs[songId] = {
      ...updatedSongs[songId],
      isArchived: true,
      archivedAt: new Date().toISOString(),
      statusTag: 'arsiv'
    };
    setSongs(updatedSongs);

    if (activeSongId === songId) {
      setActiveSongId(null);
    }
    showToast(`"${song.title}" Arşiv Bölümü'ne taşındı.`, 'success');
  };

  const handleRestoreSongFromArchive = (songId: string) => {
    const song = songs[songId];
    if (!song) return;

    const updatedSongs = { ...songs };
    updatedSongs[songId] = {
      ...updatedSongs[songId],
      isArchived: false,
      archivedAt: undefined,
      statusTag: 'aktif'
    };
    setSongs(updatedSongs);
    setActiveSongId(songId);

    showToast(`"${song.title}" Arşivden aktif repertuara geri yüklendi.`, 'success');
  };

  const handleArchiveCategory = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;

    setCategories(categories.map(c => {
      if (c.id === catId) {
        return { ...c, isArchived: true, archivedAt: new Date().toISOString() };
      }
      return c;
    }));

    // Cascade archive state to child songs
    const updatedSongs = { ...songs };
    cat.songIds.forEach(songId => {
      if (updatedSongs[songId]) {
        updatedSongs[songId] = {
          ...updatedSongs[songId],
          isArchived: true,
          archivedAt: new Date().toISOString(),
          statusTag: 'arsiv'
        };
      }
    });
    setSongs(updatedSongs);

    if (activeCategoryId === catId) {
      setActiveCategoryId(null);
      setActiveSongId(null);
    }
    showToast(`"${cat.name}" Kategori ve şarkıları Arşive taşındı.`, 'success');
  };

  const handleRestoreCategoryFromArchive = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;

    setCategories(categories.map(c => {
      if (c.id === catId) {
        return { ...c, isArchived: false, archivedAt: undefined };
      }
      return c;
    }));

    // Unarchive underlying songs
    const updatedSongs = { ...songs };
    cat.songIds.forEach(songId => {
      if (updatedSongs[songId] && updatedSongs[songId].isArchived) {
        updatedSongs[songId] = {
          ...updatedSongs[songId],
          isArchived: false,
          archivedAt: undefined,
          statusTag: 'aktif'
        };
      }
    });
    setSongs(updatedSongs);
    setActiveCategoryId(catId);

    showToast(`"${cat.name}" Kategori ve tüm şarkıları Arşivden aktif repertuara geri yüklendi.`, 'success');
  };

  const handleUpdateSongArchiveNotes = (songId: string, notes: string) => {
    const updatedSongs = { ...songs };
    if (updatedSongs[songId]) {
      updatedSongs[songId] = { ...updatedSongs[songId], archiveNotes: notes };
    }
    setSongs(updatedSongs);
    showToast('Arşiv notu güncellendi.', 'success');
  };

  const handleUpdateCategoryArchiveNotes = (catId: string, notes: string) => {
    setCategories(categories.map(c => c.id === catId ? { ...c, archiveNotes: notes } : c));
    showToast('Arşiv notu güncellendi.', 'success');
  };

  // --- PROGRAM AKIŞI / SET LIST MUTATORS ---
  const handleToggleSetListSong = (songId: string) => {
    if (setListSongIds.includes(songId)) {
      setSetListSongIds(prev => prev.filter(id => id !== songId));
      showToast('Şarkı program akışından çıkarıldı.', 'info');
    } else {
      setSetListSongIds(prev => [...prev, songId]);
      showToast('Şarkı program akışına eklendi.', 'success');
    }
  };

  // --- RESTORATION FOR HISTORY HEALTHY BACKUP ---
  const handleRestoreHistoryBackup = (backup: BackupData) => {
    if (backup.songs && backup.categories) {
      setSongs(backup.songs);
      setCategories(backup.categories);
      setActiveTheme(backup.theme || 'geometric');
      setCustomTheme(backup.customTheme || DEFAULT_CUSTOM_THEME);
      setRecentSongIds(backup.recentSongIds || []);
      showToast('Güvenlik yedeği anlık görüntüsü başarıyla geri yüklendi!', 'success');
    }
  };

  const handleReorderSongsInCategory = (categoryId: string, songIds: string[]) => {
    setCategories(categories.map(c => c.id === categoryId ? { ...c, songIds } : c));
  };

  const handleSelectSong = (songId: string | null) => {
    setActiveSongId(songId);
    if (songId) {
      // Add inside recent song list (max length 15 history)
      setRecentSongIds(prev => {
        const cleaned = prev.filter(id => id !== songId);
        return [songId, ...cleaned].slice(0, 15);
      });
    }
  };

  // --- BATCH TXT MULTI-IMPORT LOGIC ---
  const handleBatchImport = (files: { name: string; content: string }[]) => {
    if (files.length === 0) return;

    // Use current active category OR create an import category
    let targetCatId = activeCategoryId;
    let updatedCategories = [...categories];

    if (!targetCatId) {
      // Create imported category
      targetCatId = `cat-import-${Date.now()}`;
      const newImportCat: Category = {
        id: targetCatId,
        name: 'İçe Aktarılanlar',
        icon: 'Download',
        color: '#10b981',
        isExpanded: true,
        fontSettings: {
          family: 'Inter',
          size: 14,
          bold: true,
          italic: false,
          color: '#f8fafc',
        },
        songIds: []
      };
      updatedCategories.push(newImportCat);
    }

    const newSongsMap = { ...songs };
    const addedSongIds: string[] = [];

    files.forEach((file, index) => {
      const songId = `song-import-${Date.now()}-${index}`;
      const newSong: Song = {
        id: songId,
        title: file.name,
        lyrics: file.content,
        editorSettings: {
          font: 'Inter',
          size: 18,
          isBold: false,
          isItalic: false,
          isUnderline: false,
          textColor: '#f8fafc',
          bgColor: 'transparent',
        },
        isFavorite: false,
        rating: 0,
        usageCount: 0,
        lastUsedAt: null,
        lastEditedAt: new Date().toISOString(),
        artist: '',
        key: '',
        makam: '',
        tempo: 0,
        genre: '',
        style: '',
        ton: '',
        rhythm: '',
        year: '',
        duration: '',
        notes: '',
        customFields: {}
      };

      newSongsMap[songId] = newSong;
      addedSongIds.push(songId);
    });

    // Association addition
    updatedCategories = updatedCategories.map(c => {
      if (c.id === targetCatId) {
        return { ...c, songIds: [...c.songIds, ...addedSongIds], isExpanded: true };
      }
      return c;
    });

    setSongs(newSongsMap);
    setCategories(updatedCategories);
    setActiveCategoryId(targetCatId);
    if (addedSongIds[0]) {
      setActiveSongId(addedSongIds[0]);
    }
    showToast(`${files.length} adet şarkı sözü toplu olarak başarıyla içe aktarıldı.`, 'success');
  };

  // --- RESTORE & BACKUP DISK UTILS ---
  const handleBackup = () => {
    const backup: BackupData = {
      songs,
      categories,
      theme: activeTheme,
      customTheme,
      recentSongIds
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup));
    const downloadAnchor = document.createElement('a');
    
    // Formatting filename with date timestamp
    const today = new Date().toISOString().slice(0, 10);
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `repertuar_yedek_${today}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Sistem yedeği JSON dosyası olarak bilgisayarınıza indirildi.', 'success');
  };

  const handleRestore = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const raw = e.target?.result as string;
        const parsed: BackupData = JSON.parse(raw);
        if (parsed.songs && parsed.categories) {
          setSongs(parsed.songs);
          setCategories(parsed.categories);
          setActiveTheme(parsed.theme || 'dark');
          setCustomTheme(parsed.customTheme || DEFAULT_CUSTOM_THEME);
          setRecentSongIds(parsed.recentSongIds || []);
          
          if (parsed.categories[0]) {
            setActiveCategoryId(parsed.categories[0].id);
            if (parsed.categories[0].songIds[0]) {
              setActiveSongId(parsed.categories[0].songIds[0]);
            }
          }
          showToast('Yedek dosyasından tüm veriler ve ayarlar başarıyla geri yüklendi.', 'success');
        } else {
          showToast('Geçersiz yedek dosyası şeması!', 'error');
        }
      } catch (err) {
        showToast('Yedek dosyası okunamadı veya bozuk!', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDefault = () => {
    if (confirm('Dikkat: Tüm repertuarınız silinecek ve varsayılan şarkı listesi yüklenecek! Emin misiniz?')) {
      localStorage.removeItem(STORAGE_KEY);
      setSongs(INITIAL_SONGS);
      setCategories(INITIAL_CATEGORIES);
      setActiveCategoryId(INITIAL_CATEGORIES[0]?.id || null);
      setActiveSongId(INITIAL_CATEGORIES[0]?.songIds[0] || null);
      setRecentSongIds(INITIAL_CATEGORIES[0]?.songIds[0] ? [INITIAL_CATEGORIES[0].songIds[0]] : []);
      setActiveTheme('geometric');
      setCustomTheme(DEFAULT_CUSTOM_THEME);
      showToast('Tüm sistem listeleri ve tasarımı başlangıç ayarlarına sıfırlandı.', 'info');
    }
  };

  // --- SMART FILTER MATCHES ---
  const getFilteredSongs = (): Record<string, Song> => {
    if (!searchQuery.trim()) return songs;
    
    const query = searchQuery.toLowerCase().trim();
    const matches: Record<string, Song> = {};

    (Object.entries(songs) as [string, Song][]).forEach(([id, s]) => {
      const matchTitle = s.title.toLowerCase().includes(query);
      const matchArtist = s.artist.toLowerCase().includes(query);
      const matchMakam = s.makam.toLowerCase().includes(query);
      const matchLyrics = s.lyrics.toLowerCase().includes(query);
      const matchKey = s.key.toLowerCase().includes(query);

      if (searchFilterField === 'all') {
        if (matchTitle || matchArtist || matchMakam || matchLyrics || matchKey) {
          matches[id] = s;
        }
      } else if (searchFilterField === 'title' && matchTitle) {
        matches[id] = s;
      } else if (searchFilterField === 'artist' && matchArtist) {
        matches[id] = s;
      } else if (searchFilterField === 'makam' && matchMakam) {
        matches[id] = s;
      } else if (searchFilterField === 'lyrics' && matchLyrics) {
        matches[id] = s;
      }
    });

    return matches;
  };

  const filteredSongs = getFilteredSongs();
  
  // Custom display category structure filtered by search results
  const displayCategories = categories.map(cat => {
    // filter song ids that are present in our filteredSongs dictionary
    const availableSongIds = cat.songIds.filter(id => filteredSongs[id]);
    return {
      ...cat,
      songIds: availableSongIds
    };
  }).filter(cat => {
    // If no search query, show all categories. If search active, only show category if it has matching songs
    if (!searchQuery.trim()) return true;
    return cat.songIds.length > 0;
  });

  const activeSongObj = activeSongId ? songs[activeSongId] || null : null;

  // --- THEME STYLING CALCS ---
  const activeThemeDetails = PRESENT_THEMES[activeTheme] || PRESENT_THEMES.dark;
  
  // Backdrops & opacities
  const surfaceStyle = {
    backgroundColor: activeTheme === 'custom' 
      ? `rgba(15, 23, 42, ${customTheme.bgOpacity / 100})` 
      : activeThemeDetails.cardBg,
    backdropFilter: `blur(${activeTheme === 'custom' ? customTheme.bgBlur : activeThemeDetails.bgBlur}px)`,
    color: activeTheme === 'custom' ? customTheme.textColor : activeThemeDetails.textColor,
    borderColor: activeThemeDetails.borderColors
  };

  const backgroundStyle = {
    background: activeTheme === 'custom' ? customTheme.background : activeThemeDetails.background,
  };

  return (
    <div 
      className="min-h-screen p-4 md:p-6 transition-all duration-350 select-none overflow-x-hidden"
      style={backgroundStyle}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-4">
        
        {/* Top Header & Fast Universal Search */}
        <HeaderSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchFilterField={searchFilterField}
          onSearchFilterFieldChange={setSearchFilterField}
          activeTheme={activeTheme}
          onThemeChange={setActiveTheme}
          onToggleStats={() => setShowStats(!showStats)}
          onToggleShortcuts={() => setShowShortcuts(!showShortcuts)}
          onToggleStageMode={() => {
            if (activeSongId) {
              setShowStageMode(true);
            } else {
              showToast('Lütfen önce sol sütundan bir şarkı seçin!', 'error');
            }
          }}
          onBackup={handleBackup}
          onRestore={handleRestore}
          onResetToDefault={handleResetToDefault}
        />

        {/* Custom theme creator triggers */}
        {activeTheme === 'custom' && (
          <div className="flex justify-between items-center p-3 bg-slate-900/80 border border-slate-750/70 rounded-xl mb-1 text-slate-100 animate-fade-in">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="p-1 px-2.5 rounded bg-blue-600/10 text-blue-400 font-bold uppercase tracking-wider">Özel Tema Modu</span>
              <p className="text-slate-400">Arka plan renk dizilimi, cam matlığı ve bulanıklık ayarlarını özelleştirin.</p>
            </div>
            <button
              onClick={() => setShowThemeConfigurator(!showThemeConfigurator)}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-755 text-slate-300 rounded-lg text-xs font-semibold"
              id="btn-toggle-theme-config"
            >
              <Palette size={13} />
              <span>{showThemeConfigurator ? 'Ayarları Gizle' : 'Tasarımı Düzenle'}</span>
            </button>
          </div>
        )}

        {/* Custom Theme Config Side-Overlay */}
        {activeTheme === 'custom' && showThemeConfigurator && (
          <div className="p-4 bg-slate-900 border border-slate-700/60 rounded-xl space-y-4 text-slate-100 animate-fade-in text-xs max-w-xl">
            <h3 className="text-sm font-bold border-b border-slate-800 pb-2 flex items-center gap-2">
              <Sparkles size={14} className="text-pink-500" /> Üst Düzey Görsel Tasarım Motoru
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Arka Plan CSS Degrade / Renk</label>
                <input
                  type="text"
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2 py-1.5 text-xs text-white"
                  value={customTheme.background}
                  onChange={(e) => setCustomTheme({ ...customTheme, background: e.target.value })}
                  placeholder="linear-gradient(135deg, #0f172a 0%, #020617 100%)"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Yazı Rengi</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                    value={customTheme.textColor}
                    onChange={(e) => setCustomTheme({ ...customTheme, textColor: e.target.value })}
                  />
                  <span className="font-mono">{customTheme.textColor}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                  Bulanıklık Seviyesi (Backdrop Blur: {customTheme.bgBlur}px)
                </label>
                <input
                  type="range"
                  min="0"
                  max="30"
                  className="w-full accent-pink-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  value={customTheme.bgBlur}
                  onChange={(e) => setCustomTheme({ ...customTheme, bgBlur: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">
                  Panel Saydamlığı (Opaklık: %{customTheme.bgOpacity})
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  className="w-full accent-pink-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  value={customTheme.bgOpacity}
                  onChange={(e) => setCustomTheme({ ...customTheme, bgOpacity: parseInt(e.target.value) || 100 })}
                />
              </div>
            </div>

            <p className="text-[10px] text-slate-500 italic">
              Sahne ışıklarına ve göz yorgunluğunuza göre özel kontrastı ayarlayabilirsiniz. Yaptığınız ayarlar otomatik kaydedilir.
            </p>
          </div>
        )}

        {/* THREE COLUMN GRID LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Column 1: Left Panel (3/12 width) - Categories, Songs list & Star levels */}
          <div 
            className={`lg:col-span-3 flex flex-col justify-between ${
              activeTheme === 'geometric' 
                ? 'rounded-lg border border-[#2A2A2A] p-4 bg-[#121212] shadow-none' 
                : 'rounded-2xl border p-4 shadow-xl'
            }`}
            style={surfaceStyle}
          >
            <LeftPanel
              categories={displayCategories}
              rawCategories={categories}
              songs={songs}
              searchQuery={searchQuery}
              activeCategoryId={activeCategoryId}
              activeSongId={activeSongId}
              recentSongIds={recentSongIds}
              onSelectCategory={setActiveCategoryId}
              onSelectSong={handleSelectSong}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              onReorderCategories={handleReorderCategories}
              onAddSong={handleAddSong}
              onUpdateSong={handleUpdateSong}
              onDeleteSong={handleDeleteSong}
              onReorderSongsInCategory={handleReorderSongsInCategory}
              activeTheme={activeTheme}
              onArchiveSong={handleArchiveSong}
              onRestoreSongFromArchive={handleRestoreSongFromArchive}
              onArchiveCategory={handleArchiveCategory}
              onRestoreCategoryFromArchive={handleRestoreCategoryFromArchive}
              onRestoreSongFromTrash={handleRestoreSongFromTrash}
              onRestoreCategoryFromTrash={handleRestoreCategoryFromTrash}
              onPermanentlyDeleteSong={handlePermanentlyDeleteSong}
              onPermanentlyDeleteCategory={handlePermanentlyDeleteCategory}
              onEmptyTrash={handleEmptyTrash}
              onUpdateSongArchiveNotes={handleUpdateSongArchiveNotes}
              onUpdateCategoryArchiveNotes={handleUpdateCategoryArchiveNotes}
              setListSongIds={setListSongIds}
              onToggleSetListSong={handleToggleSetListSong}
              historyBackups={historyBackups}
              onRestoreHistoryBackup={handleRestoreHistoryBackup}
            />
          </div>

          {/* Column 2: Middle Panel (6/12 width) - Lyrics canvas & AutoScroll Controller */}
          <div 
            className={`lg:col-span-6 flex flex-col justify-between ${
              activeTheme === 'geometric' 
                ? 'rounded-lg border border-[#2A2A2A] p-4 bg-[#0F0F0F] shadow-none' 
                : 'rounded-2xl border p-4 shadow-xl'
            }`}
            style={surfaceStyle}
          >
            <MiddlePanel
              activeSong={activeSongObj}
              onUpdateSong={handleUpdateSong}
              onBatchImport={handleBatchImport}
              onToggleStageMode={() => {
                if (activeSongId) {
                  setShowStageMode(true);
                } else {
                  showToast('Lütfen önce sol sütundan bir şarkı seçin!', 'error');
                }
              }}
              activeTheme={activeTheme}
            />
          </div>

          {/* Column 3: Right Panel (3/12) - Song details list */}
          <div 
            className={`lg:col-span-3 flex flex-col justify-between ${
              activeTheme === 'geometric' 
                ? 'rounded-lg border border-[#2A2A2A] p-4 bg-[#121212] shadow-none' 
                : 'rounded-2xl border p-4 shadow-xl'
            }`}
            style={surfaceStyle}
          >
            <RightPanel
              activeSong={activeSongObj}
              onUpdateSong={handleUpdateSong}
              customTheme={customTheme}
              activeTheme={activeTheme}
              setListSongIds={setListSongIds}
              onToggleSetListSong={handleToggleSetListSong}
            />
          </div>

        </div>

      </div>

      {/* FOOTER COMFORT STATEMENT */}
      <footer className="mt-8 text-center text-[10px] text-slate-500 font-mono tracking-wider select-none max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 border-t border-slate-700/30 pt-4">
        <span>Gelişmiş Sanatçı Sahne Repertuar Konser Çözümü</span>
        <span className="flex items-center gap-1.5">
          <Layers size={10} /> Çevrimdışı Çalışma & Otomatik Saniyeler İçinde Kaydetme Devrede
        </span>
      </footer>

      {/* --- FLOATING TOASTS OR NOTIFICATIONS --- */}
      {toastMessage && (
        <div 
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold border shadow-xl transition-all translate-y-0 animate-fade-in max-w-md ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-900 border-emerald-500 text-emerald-200 shadow-emerald-950/20' 
              : toastMessage.type === 'info'
              ? 'bg-blue-950 border-blue-500 text-blue-200 shadow-blue-950/20'
              : 'bg-red-950 border-red-500 text-red-200 shadow-red-950/20'
          }`}
          id="toast-alert"
        >
          {toastMessage.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* --- FLOATING MODAL OVERLAYS --- */}
      {showStats && (
        <StatsDashboard
          songs={songs}
          categories={categories}
          onClose={() => setShowStats(false)}
        />
      )}

      {showShortcuts && (
        <ShortcutsOverlay
          onClose={() => setShowShortcuts(false)}
        />
      )}

      {/* STAGE CONCERT FULLSCREEN MODULAR OVERLAY CONTAINER */}
      {showStageMode && activeSongObj && (
        <StageModeOverlay
          activeSong={activeSongObj}
          categories={categories}
          songs={songs}
          onClose={() => setShowStageMode(false)}
          onSelectSong={handleSelectSong}
          setListSongIds={setListSongIds}
        />
      )}

    </div>
  );
}
