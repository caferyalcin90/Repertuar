import React, { useState } from 'react';
import { 
  Plus, ChevronDown, ChevronRight, Edit3, Trash2, Heart, Star, 
  Folder, FolderOpen, MoreVertical, Sliders, Check, GripVertical, AlertCircle, History, Award, ListMusic
} from 'lucide-react';
import { Category, Song, FontSettings } from '../types';
import { AVAILABLE_FONTS, AVAILABLE_ICONS } from './ThemeManager';
import * as LucideIcons from 'lucide-react';

interface LeftPanelProps {
  categories: Category[];
  songs: Record<string, Song>;
  activeCategoryId: string | null;
  activeSongId: string | null;
  recentSongIds: string[];
  onSelectCategory: (id: string | null) => void;
  onSelectSong: (id: string | null) => void;
  
  // Category operations
  onAddCategory: () => void;
  onUpdateCategory: (id: string, fields: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
  onReorderCategories: (reorderedCategories: Category[]) => void;
  
  // Song operations
  onAddSong: (categoryId: string) => void;
  onUpdateSong: (songId: string, fields: Partial<Song>) => void;
  onDeleteSong: (songId: string, categoryId: string) => void;
  onReorderSongsInCategory: (categoryId: string, songIds: string[]) => void;
  activeTheme?: string;

  // New features props
  rawCategories: Category[];
  searchQuery: string;
  onArchiveSong: (songId: string) => void;
  onRestoreSongFromArchive: (songId: string) => void;
  onArchiveCategory: (categoryId: string) => void;
  onRestoreCategoryFromArchive: (categoryId: string) => void;
  onRestoreSongFromTrash: (songId: string) => void;
  onRestoreCategoryFromTrash: (categoryId: string) => void;
  onPermanentlyDeleteSong: (songId: string) => void;
  onPermanentlyDeleteCategory: (categoryId: string) => void;
  onEmptyTrash: () => void;
  onUpdateSongArchiveNotes: (songId: string, notes: string) => void;
  onUpdateCategoryArchiveNotes: (categoryId: string, notes: string) => void;
  setListSongIds?: string[];
  onToggleSetListSong?: (songId: string) => void;
  historyBackups?: any[];
  onRestoreHistoryBackup?: (backupData: any) => void;
}

export default function LeftPanel({
  categories,
  songs,
  activeCategoryId,
  activeSongId,
  recentSongIds,
  onSelectCategory,
  onSelectSong,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onReorderCategories,
  onAddSong,
  onUpdateSong,
  onDeleteSong,
  onReorderSongsInCategory,
  activeTheme,
  
  // New features props
  rawCategories,
  searchQuery,
  onArchiveSong,
  onRestoreSongFromArchive,
  onArchiveCategory,
  onRestoreCategoryFromArchive,
  onRestoreSongFromTrash,
  onRestoreCategoryFromTrash,
  onPermanentlyDeleteSong,
  onPermanentlyDeleteCategory,
  onEmptyTrash,
  onUpdateSongArchiveNotes,
  onUpdateCategoryArchiveNotes,
  setListSongIds = [],
  onToggleSetListSong,
  historyBackups = [],
  onRestoreHistoryBackup
}: LeftPanelProps) {
  const [activeTab, setActiveTab] = useState<'tree' | 'recent' | 'popular' | 'favorites'>('tree');
  
  // Local accordion toggles
  const [isSetListExpanded, setIsSetListExpanded] = useState(false);
  const [isArchiveExpanded, setIsArchiveExpanded] = useState(false);
  const [isTrashExpanded, setIsTrashExpanded] = useState(false);
  const [isBackupsExpanded, setIsBackupsExpanded] = useState(false);

  // Search filters
  const [archiveSearch, setArchiveSearch] = useState('');
  const [trashSearch, setTrashSearch] = useState('');
  const [setListSearch, setSetListSearch] = useState('');

  // Inline note editing states
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  // Inline category or song renames
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  
  const [editingSongId, setEditingSongId] = useState<string | null>(null);
  const [editingSongName, setEditingSongName] = useState('');
  
  // Customization popovers
  const [customizingCategoryId, setCustomizingCategoryId] = useState<string | null>(null);

  // Drag-and-drop states
  const [draggedCategoryId, setDraggedCategoryId] = useState<string | null>(null);
  const [draggedSongIndex, setDraggedSongIndex] = useState<number | null>(null);
  const [draggedSongFromCategory, setDraggedSongFromCategory] = useState<string | null>(null);

  // 1. Rename Functions
  const handleEditCategoryStart = (cat: Category, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCategoryId(cat.id);
    setEditingCategoryName(cat.name);
  };

  const handleEditCategorySave = (id: string) => {
    if (editingCategoryName.trim()) {
      onUpdateCategory(id, { name: editingCategoryName.trim() });
    }
    setEditingCategoryId(null);
  };

  const handleEditSongStart = (song: Song, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSongId(song.id);
    setEditingSongName(song.title);
  };

  const handleEditSongSave = (id: string) => {
    if (editingSongName.trim()) {
      onUpdateSong(id, { title: editingSongName.trim() });
    }
    setEditingSongId(null);
  };

  // 2. Custom Icon rendering dynamic
  const renderCategoryIcon = (iconName: string, color: string, size = 16) => {
    const IconComponent = (LucideIcons as any)[iconName] || Folder;
    return <IconComponent size={size} style={{ color: color }} />;
  };

  // 3. Category Drag and Drop
  const handleCategoryDragStart = (e: React.DragEvent, id: string) => {
    setDraggedCategoryId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleCategoryDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedCategoryId || draggedCategoryId === targetId) return;
  };

  const handleCategoryDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedCategoryId || draggedCategoryId === targetId) return;

    const dragIndex = categories.findIndex(c => c.id === draggedCategoryId);
    const targetIndex = categories.findIndex(c => c.id === targetId);

    if (dragIndex !== -1 && targetIndex !== -1) {
      const updated = [...categories];
      const [moved] = updated.splice(dragIndex, 1);
      updated.splice(targetIndex, 0, moved);
      onReorderCategories(updated);
    }
    setDraggedCategoryId(null);
  };

  // 4. Song Drag and Drop inside a category
  const handleSongDragStart = (e: React.DragEvent, catId: string, index: number) => {
    e.stopPropagation();
    setDraggedSongIndex(index);
    setDraggedSongFromCategory(catId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleSongDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleSongDrop = (e: React.DragEvent, targetCatId: string, targetIndex: number) => {
    e.stopPropagation();
    e.preventDefault();

    if (draggedSongIndex === null || !draggedSongFromCategory || draggedSongFromCategory !== targetCatId) return;

    const cat = categories.find(c => c.id === targetCatId);
    if (!cat) return;

    const updatedSongIds = [...cat.songIds];
    const [movedId] = updatedSongIds.splice(draggedSongIndex, 1);
    updatedSongIds.splice(targetIndex, 0, movedId);

    onReorderSongsInCategory(targetCatId, updatedSongIds);

    // Reset
    setDraggedSongIndex(null);
    setDraggedSongFromCategory(null);
  };

  // 5. Category styling helpers
  const getCategoryStyles = (cat: Category) => {
    const f = cat.fontSettings;
    return {
      fontFamily: f.family === 'System-UI' ? undefined : f.family,
      fontSize: `${f.size}px`,
      fontWeight: f.bold ? '700' : '400',
      fontStyle: f.italic ? 'italic' : 'normal',
      color: f.color || '#e2e8f0'
    };
  };

  // Get categorized song count
  const getSongCountForCategory = (cat: Category) => {
    return cat.songIds.filter(id => songs[id]).length;
  };

  // Tab calculations
  // Recently used songs
  const recentSongs = recentSongIds
    .map(id => songs[id])
    .filter(s => s && !s.isDeleted && !s.isArchived);

  // Popular songs (most used)
  const popularSongs = Object.values(songs)
    .filter(s => !s.isDeleted && !s.isArchived)
    .sort((a, b) => b.usageCount - a.usageCount)
    .slice(0, 15);

  // Favorite list songs
  const favoriteSongs = Object.values(songs)
    .filter(s => s.isFavorite && !s.isDeleted && !s.isArchived)
    .sort((a, b) => b.title.localeCompare(a.title));

  return (
    <div className={`flex flex-col h-full bg-transparent ${activeTheme === 'geometric' ? 'border-r-0 pr-0' : 'border-r border-slate-700/40 pr-3'}`}>
      
      {/* List Filter Tabs */}
      <div className={`grid grid-cols-4 gap-1 p-1 rounded-lg mb-4 text-[10px] font-semibold border ${
        activeTheme === 'geometric' 
          ? 'bg-[#1E1E1E] border-[#2A2A2A]' 
          : 'bg-slate-900/40 border-slate-800'
      }`}>
        <button
          onClick={() => setActiveTab('tree')}
          className={`py-1.5 rounded transition ${
            activeTab === 'tree' 
              ? activeTheme === 'geometric'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'bg-slate-800 text-slate-100' 
              : 'text-slate-400 hover:text-white'
          }`}
          title="Kategoriler ve Şarkılar"
          id="btn-tab-tree"
        >
          Kategori
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={`py-1.5 rounded transition ${
            activeTab === 'favorites' 
              ? activeTheme === 'geometric'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'bg-slate-800 text-pink-400' 
              : 'text-slate-400 hover:text-white'
          }`}
          title="Favori Şarkılar"
          id="btn-tab-favorites"
        >
          <span className="flex items-center justify-center gap-1">
            <Heart 
              size={10} 
              className={
                activeTab === 'favorites' && activeTheme === 'geometric' 
                  ? 'fill-black text-black' 
                  : 'fill-pink-500 text-pink-500'
              } 
            /> Fav
          </span>
        </button>
        <button
          onClick={() => setActiveTab('recent')}
          className={`py-1.5 rounded transition ${
            activeTab === 'recent' 
              ? activeTheme === 'geometric'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'bg-slate-800 text-slate-100' 
              : 'text-slate-400 hover:text-white'
          }`}
          title="Son kullanılanlar listesi"
          id="btn-tab-recent"
        >
          Son
        </button>
        <button
          onClick={() => setActiveTab('popular')}
          className={`py-1.5 rounded transition ${
            activeTab === 'popular' 
              ? activeTheme === 'geometric'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'bg-slate-800 text-slate-100' 
              : 'text-slate-400 hover:text-white'
          }`}
          title="En Çok Kullanılanlar"
          id="btn-tab-popular"
        >
          Popüler
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1" style={{ maxHeight: 'calc(100vh - 210px)' }}>

        {/* TAB 1: TREE VIEW */}
        {activeTab === 'tree' && (
          <div className="space-y-2">
            
            {/* Quick add category button */}
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">KATEGORİ AĞACI</span>
              <button
                onClick={onAddCategory}
                className={`flex items-center gap-0.5 px-2 py-1 text-[10px] font-bold transition-transform hover:scale-102 active:scale-98 ${
                  activeTheme === 'geometric'
                    ? 'bg-amber-600/10 border border-amber-500/25 hover:bg-amber-600/30 text-amber-500 rounded'
                    : 'bg-blue-600/10 border border-blue-500/25 hover:bg-blue-600/30 text-blue-400 rounded-lg'
                }`}
                id="btn-add-category"
              >
                <Plus size={11} /> Kategori Ekle
              </button>
            </div>

            {categories.map((cat) => {
              const count = getSongCountForCategory(cat);
              const isSelectedCategory = activeCategoryId === cat.id;

              return (
                <div
                  key={cat.id}
                  draggable
                  onDragStart={(e) => handleCategoryDragStart(e, cat.id)}
                  onDragOver={(e) => handleCategoryDragOver(e, cat.id)}
                  onDrop={(e) => handleCategoryDrop(e, cat.id)}
                  className={`border transition-all ${
                    activeTheme === 'geometric' ? 'rounded-md' : 'rounded-xl'
                  } ${
                    isSelectedCategory 
                      ? activeTheme === 'geometric'
                        ? 'border-amber-500/30 bg-amber-500/5 shadow-none'
                        : 'border-blue-500/40 bg-blue-500/5 shadow-md shadow-blue-500/5' 
                      : activeTheme === 'geometric'
                        ? 'border-[#2A2A2A] bg-[#1E1E1E]/20 hover:bg-[#1E1E1E]/40'
                        : 'border-slate-800/80 bg-slate-900/15 hover:bg-slate-900/30'
                  }`}
                >
                  
                  {/* Category Header Row */}
                  <div 
                    onClick={() => {
                      onSelectCategory(cat.id === activeCategoryId ? null : cat.id);
                    }}
                    className="flex justify-between items-center px-3 py-2.5 cursor-pointer select-none group"
                  >
                    
                    {/* Left: icon/drag and name */}
                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                      <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-0.5 group-hover:opacity-100 transition-opacity">
                        <GripVertical size={12} />
                      </div>
                      
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateCategory(cat.id, { isExpanded: !cat.isExpanded });
                        }}
                        className="p-0.5 text-slate-400 hover:text-slate-100"
                        title="Dizin Genişlet / Daralt"
                      >
                        {cat.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>

                      <div className="p-1 rounded-md" style={{ background: `${cat.color}15` }}>
                        {renderCategoryIcon(cat.icon, cat.color, 14)}
                      </div>

                      {editingCategoryId === cat.id ? (
                        <input
                          type="text"
                          value={editingCategoryName}
                          onChange={(e) => setEditingCategoryName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleEditCategorySave(cat.id);
                            if (e.key === 'Escape') setEditingCategoryId(null);
                          }}
                          onBlur={() => handleEditCategorySave(cat.id)}
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                          className="bg-slate-800 border border-slate-705 px-1.5 py-0.5 rounded text-xs text-white max-w-[120px]"
                        />
                      ) : (
                        <span 
                          onDoubleClick={(e) => handleEditCategoryStart(cat, e)}
                          style={getCategoryStyles(cat)}
                          className={`truncate transition-colors ${activeTheme === 'geometric' ? 'hover:text-amber-550' : 'hover:text-blue-400'}`}
                          title="Düzenlemek için çift tıklayın"
                        >
                          {cat.name}
                        </span>
                      )}
                    </div>

                    {/* Right: counter and edit tools */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-bold border border-slate-700">{count}</span>
                      
                      {/* Customize button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCustomizingCategoryId(customizingCategoryId === cat.id ? null : cat.id);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Tasarımı Özelleştir"
                        id={`btn-customize-cat-${cat.id}`}
                      >
                        <Sliders size={12} />
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`"${cat.name}" kategorisini ve altındaki tüm şarkıları silmek istediğinize emin misiniz?`)) {
                            onDeleteCategory(cat.id);
                          }
                        }}
                        className="p-1 text-slate-550 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Kategoriyi Sil"
                        id={`btn-delete-cat-${cat.id}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                  </div>

                  {/* Popover Style Configurator inside tree if active */}
                  {customizingCategoryId === cat.id && (
                    <div className="border-t border-slate-800 p-3 bg-slate-900/80 animate-fade-in text-xs space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[10px] text-slate-400 font-sans tracking-tight uppercase">KATEGORİ TASARIM AYARLARI</span>
                        <button 
                          onClick={() => setCustomizingCategoryId(null)}
                          className="p-0.5 rounded hover:bg-slate-800 text-slate-400 text-[10px]"
                        >
                          Kapat
                        </button>
                      </div>

                      {/* Icon & Color Row */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] text-slate-400 uppercase mb-1">İkon</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-700/60 rounded px-1.5 py-1 text-[11px] text-slate-200"
                            value={cat.icon}
                            onChange={(e) => onUpdateCategory(cat.id, { icon: e.target.value })}
                          >
                            {AVAILABLE_ICONS.map(ic => (
                              <option key={ic} value={ic}>{ic}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 uppercase mb-1">Özel Renk</label>
                          <div className="flex gap-2 items-center">
                            <input
                              type="color"
                              className="w-8 h-6 bg-transparent cursor-pointer rounded overflow-hidden"
                              value={cat.color}
                              onChange={(e) => onUpdateCategory(cat.id, { color: e.target.value })}
                            />
                            <span className="font-mono text-[9px] text-slate-400">{cat.color}</span>
                          </div>
                        </div>
                      </div>

                      {/* Font Properties */}
                      <div className="grid grid-cols-2 gap-2 pb-1">
                        <div>
                          <label className="block text-[9px] text-slate-400 uppercase mb-1">Yazı Tipi</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-700/60 rounded px-1.5 py-1 text-[11px] text-slate-200"
                            value={cat.fontSettings.family}
                            onChange={(e) => onUpdateCategory(cat.id, {
                              fontSettings: { ...cat.fontSettings, family: e.target.value }
                            })}
                          >
                            {AVAILABLE_FONTS.map(f => (
                              <option key={f} value={f}>{f}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[9px] text-slate-400 uppercase mb-1">Boyut (px)</label>
                          <input
                            type="number"
                            min="10"
                            max="24"
                            className="w-full bg-slate-950 border border-slate-700/60 rounded px-1.5 py-1 text-[11px] text-slate-200"
                            value={cat.fontSettings.size}
                            onChange={(e) => onUpdateCategory(cat.id, {
                              fontSettings: { ...cat.fontSettings, size: parseInt(e.target.value) || 12 }
                            })}
                          />
                        </div>
                      </div>

                      {/* Font Decorator checkbox */}
                      <div className="flex items-center gap-4 text-[10px]">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            className="accent-blue-500 rounded"
                            checked={cat.fontSettings.bold}
                            onChange={(e) => onUpdateCategory(cat.id, {
                              fontSettings: { ...cat.fontSettings, bold: e.target.checked }
                            })}
                          />
                          <span>Kalın (Bold)</span>
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input
                            type="checkbox"
                            className="accent-blue-500 rounded"
                            checked={cat.fontSettings.italic}
                            onChange={(e) => onUpdateCategory(cat.id, {
                              fontSettings: { ...cat.fontSettings, italic: e.target.checked }
                            })}
                          />
                          <span>İtalik</span>
                        </label>
                      </div>

                    </div>
                  )}

                  {/* Songs list under category */}
                  {cat.isExpanded && (
                    <div className={`p-1 pl-3 pr-2 space-y-1 border-t ${
                      activeTheme === 'geometric'
                        ? 'bg-black/20 border-[#2A2A2A] rounded-b-md'
                        : 'bg-slate-900/10 border-slate-900 rounded-b-xl'
                    }`}>
                      
                      {cat.songIds.map((songId, sIdx) => {
                        const song = songs[songId];
                        if (!song) return null;
                        const isSelectedSong = activeSongId === song.id;

                        return (
                          <div
                            key={song.id}
                            draggable
                            onDragStart={(e) => handleSongDragStart(e, cat.id, sIdx)}
                            onDragOver={handleSongDragOver}
                            onDrop={(e) => handleSongDrop(e, cat.id, sIdx)}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectSong(song.id);
                              onSelectCategory(cat.id);
                            }}
                            className={`flex items-center justify-between pl-1 pb-1 pr-1.5 py-1 group cursor-pointer transition ${
                              activeTheme === 'geometric' ? 'rounded-md' : 'rounded-lg'
                            } ${
                              isSelectedSong 
                                ? activeTheme === 'geometric'
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15 font-bold'
                                  : 'bg-blue-600/15 text-blue-300 border border-blue-500/20' 
                                : activeTheme === 'geometric'
                                ? 'text-slate-300 hover:bg-[#1E1E1E] hover:text-[#E0E0E0]'
                                : 'text-slate-300 hover:bg-slate-800/40 hover:text-slate-100'
                            }`}
                          >
                            
                            {/* Left part structure */}
                            <div className="flex items-center gap-1.5 overflow-hidden flex-1">
                              {/* Grab Handle */}
                              <div className="cursor-grab active:cursor-grabbing text-slate-700 group-hover:text-slate-500">
                                <GripVertical size={11} />
                              </div>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateSong(song.id, { isFavorite: !song.isFavorite });
                                }}
                                className="text-slate-600 hover:text-pink-500 hover:scale-110 active:scale-90 transition-transform"
                                title="Favorilere Ekle/Çıkar"
                              >
                                <Heart 
                                  size={11} 
                                  className={song.isFavorite ? 'fill-pink-500 text-pink-500' : 'text-slate-500'} 
                                />
                              </button>

                              {editingSongId === song.id ? (
                                <input
                                  type="text"
                                  value={editingSongName}
                                  onChange={(e) => setEditingSongName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleEditSongSave(song.id);
                                    if (e.key === 'Escape') setEditingSongId(null);
                                  }}
                                  onBlur={() => handleEditSongSave(song.id)}
                                  autoFocus
                                  onClick={(e) => e.stopPropagation()}
                                  className="bg-slate-800 border border-slate-702 px-1 rounded text-xs text-white max-w-[120px]"
                                />
                              ) : (
                                <div className="flex flex-col truncate">
                                  <div className="flex items-center gap-1 min-w-0">
                                    <span 
                                      onDoubleClick={(e) => handleEditSongStart(song, e)}
                                      className="text-xs truncate font-medium"
                                      title="Düzenlemek için çift tıklayın"
                                    >
                                      {song.title}
                                    </span>
                                    {/* Render the tag badge */}
                                    {(() => {
                                      const status = song.statusTag || 'aktif';
                                      let tagData = { label: 'Aktif', icon: '✓', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/15' };
                                      if (status === 'favori') {
                                        tagData = { label: 'Favori', icon: '★', color: 'text-amber-400 bg-amber-500/10 border-amber-500/15' };
                                      } else if (status === 'arsiv') {
                                        tagData = { label: 'Arşiv', icon: '📦', color: 'text-blue-400 bg-blue-500/10 border-blue-500/15' };
                                      } else if (status === 'silinmis') {
                                        tagData = { label: 'Silinmiş', icon: '🗑', color: 'text-red-400 bg-red-500/10 border-red-500/20' };
                                      } else if (status === 'sahne') {
                                        tagData = { label: 'Sahne', icon: '🎤', color: 'text-purple-400 bg-purple-500/10 border-purple-500/15' };
                                      } else if (status === 'yeni') {
                                        tagData = { label: 'Yeni', icon: '🆕', color: 'text-teal-400 bg-teal-500/10 border-teal-500/15' };
                                      }
                                      return (
                                        <span className={`text-[8px] px-1 py-[1px] rounded scale-90 flex-shrink-0 font-sans ${tagData.color}`}>
                                          {tagData.icon} {tagData.label}
                                        </span>
                                      );
                                    })()}
                                  </div>
                                  {song.artist && (
                                    <span className="text-[9px] text-slate-500 truncate">{song.artist}</span>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Right action ratings & deletes */}
                            <div className="flex items-center gap-1">
                              {/* Quick rating stars */}
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onUpdateSong(song.id, { rating: song.rating === star ? star - 1 : star });
                                    }}
                                    className="p-px text-slate-600 hover:text-amber-400"
                                  >
                                    <Star 
                                      size={8} 
                                      className={star <= song.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'} 
                                      id={`star-${song.id}-${star}`}
                                    />
                                  </button>
                                ))}
                              </div>

                              {/* Song delete trigger */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`"${song.title}" şarkısını silmek istediğinize emin misiniz?`)) {
                                    onDeleteSong(song.id, cat.id);
                                  }
                                }}
                                className="p-0.5 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Şarkıyı Sil"
                                id={`btn-delete-song-${song.id}`}
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>

                          </div>
                        );
                      })}

                      {/* Add Song inline button */}
                      <button
                        onClick={() => onAddSong(cat.id)}
                        className={`w-full flex items-center justify-center gap-1 py-1 px-2 border border-dashed transition-all cursor-pointer mt-1 ${
                          activeTheme === 'geometric'
                            ? 'border-[#2A2A2A] hover:border-amber-500/40 text-slate-500 hover:text-amber-500 rounded'
                            : 'border-slate-800 hover:border-blue-500/40 text-slate-500 hover:text-blue-400 rounded-lg'
                        }`}
                        id={`btn-add-song-cat-${cat.id}`}
                      >
                        <Plus size={10} /> Yeni Şarkı Ekle
                      </button>

                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}

        {/* TAB 2: FAVORITES LIST */}
        {activeTab === 'favorites' && (
          <div className="space-y-1.5 animate-fade-in">
            <div className="flex items-center gap-1 mb-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">FAVORİ ŞARKILAR ({favoriteSongs.length})</span>
            </div>
            {favoriteSongs.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center font-mono">Boş</p>
            ) : (
              favoriteSongs.map((song) => (
                <div
                  key={song.id}
                  onClick={() => onSelectSong(song.id)}
                  className={`p-2 cursor-pointer transition border ${
                    activeTheme === 'geometric' ? 'rounded-md' : 'rounded-xl'
                  } ${
                    activeSongId === song.id 
                      ? activeTheme === 'geometric'
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                        : 'bg-blue-600/10 text-blue-300 border-blue-500/30' 
                      : activeTheme === 'geometric'
                      ? 'bg-[#1E1E1E]/40 border-[#2A2A2A] text-slate-300 hover:bg-[#1E1E1E]'
                      : 'bg-slate-900/20 border-slate-900 text-slate-300 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex justify-between items-center bg-transparent">
                    <span className="text-xs font-semibold block truncate pr-3">{song.title}</span>
                    <Heart size={10} className="fill-pink-500 text-pink-500 flex-shrink-0" />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                    <span>{song.artist || 'Sanatçı Belirtilmedi'}</span>
                    <span className="font-mono">★ {song.rating}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: RECENTLY USED */}
        {activeTab === 'recent' && (
          <div className="space-y-1.5 animate-fade-in">
            <div className="flex items-center gap-1 mb-2">
              <History size={11} className="text-indigo-400" />
              <span className="text-[10px] uppercase font-bold text-slate-400">SON OKUNAN ŞARKILAR</span>
            </div>
            {recentSongs.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center font-mono">Son okunan parça bulunmuyor</p>
            ) : (
              recentSongs.map((song) => (
                <div
                  key={song.id}
                  onClick={() => onSelectSong(song.id)}
                  className={`p-2 cursor-pointer transition border ${
                    activeTheme === 'geometric' ? 'rounded-md' : 'rounded-xl'
                  } ${
                    activeSongId === song.id 
                      ? activeTheme === 'geometric'
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/30 shadow-none'
                        : 'bg-blue-600/10 text-blue-300 border-blue-500/30' 
                      : activeTheme === 'geometric'
                      ? 'bg-[#1E1E1E]/40 border-[#2A2A2A] text-slate-300 hover:bg-[#1E1E1E]'
                      : 'bg-slate-900/20 border-slate-900 text-slate-300 hover:bg-slate-800/40'
                  }`}
                >
                  <span className="text-xs font-semibold block truncate">{song.title}</span>
                  <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                    <span>{song.artist || 'Sanatçı Yok'}</span>
                    {song.lastUsedAt && (
                      <span>{new Date(song.lastUsedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: MOST USED */}
        {activeTab === 'popular' && (
          <div className="space-y-1.5 animate-fade-in">
            <div className="flex items-center gap-1 mb-2">
              <Award size={11} className="text-amber-400" />
              <span className="text-[10px] uppercase font-bold text-slate-400">EN ÇOK KULLANILANLAR</span>
            </div>
            {popularSongs.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center font-mono font-bold">Veri Yok</p>
            ) : (
              popularSongs.map((song, i) => (
                <div
                  key={song.id}
                  onClick={() => onSelectSong(song.id)}
                  className={`p-2 cursor-pointer transition border flex items-center gap-2 ${
                    activeTheme === 'geometric' ? 'rounded-md' : 'rounded-xl'
                  } ${
                    activeSongId === song.id 
                      ? activeTheme === 'geometric'
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                        : 'bg-blue-600/10 text-blue-300 border-blue-500/30' 
                      : activeTheme === 'geometric'
                      ? 'bg-[#1E1E1E]/40 border-[#2A2A2A] text-slate-300 hover:bg-[#1E1E1E]'
                      : 'bg-slate-900/20 border-slate-900 text-slate-300 hover:bg-slate-800/40'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700 text-[10px] text-indigo-300 flex items-center justify-center font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 overflow-hidden">
                    <span className="text-xs font-semibold block truncate leading-tight">{song.title}</span>
                    <span className="text-[9px] text-slate-400 truncate block mt-0.5">{song.artist || 'Sanatçı Belirtilmemiş'}</span>
                  </div>
                  <span className="font-mono text-[10px] bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 text-slate-400 text-right">
                    {song.usageCount}x
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* ========================================== */}
        {/* SPECIAL SYSTEM SECTIONS & ACCORDIONS       */}
        {/* ========================================== */}
        <div className="mt-6 pt-4 border-t border-slate-800/60 space-y-3.5 pb-6">
          
          {/* 1. PROGRAM AKIŞI (SET LİSTEM) ACCORDION */}
          <div className={`border transition-all ${
            activeTheme === 'geometric' ? 'border-[#222] rounded-md bg-black/10' : 'border-slate-800/60 rounded-xl bg-slate-900/10'
          }`}>
            <button
              onClick={() => setIsSetListExpanded(!isSetListExpanded)}
              className="w-full flex items-center justify-between p-2.5 text-xs font-bold text-slate-300 transition-colors hover:text-white"
            >
              <span className="flex items-center gap-1.5 text-amber-500">
                <ListMusic size={14} />
                <span>Program Akışı (Set List) ({setListSongIds.length})</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {isSetListExpanded ? '▲' : '▼'}
              </span>
            </button>

            {isSetListExpanded && (
              <div className="p-2 border-t border-slate-800/40 space-y-2 animate-fade-in text-xs">
                
                {setListSongIds.length > 0 && (
                  <input
                    type="text"
                    placeholder="Set içinde şarkı ara..."
                    className="w-full bg-slate-950 border border-slate-800 px-2 py-1 rounded text-[11px] text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500/40"
                    value={setListSearch}
                    onChange={(e) => setSetListSearch(e.target.value)}
                  />
                )}

                {setListSongIds.length === 0 ? (
                  <div className="text-center py-4 bg-black/15 rounded text-slate-500 border border-dashed border-slate-800/40 text-[11px] font-sans">
                    Henüz program listesine şarkı eklenmedi. Şarkı bilgileri panelinden sette ekle butonuna tıklayın.
                  </div>
                ) : (
                  <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1">
                    {setListSongIds
                      .map((id, index) => ({ id, song: songs[id], index }))
                      .filter(item => {
                        if (!item.song) return false;
                        if (!setListSearch.trim()) return true;
                        return item.song.title.toLowerCase().includes(setListSearch.toLowerCase()) || 
                               (item.song.artist && item.song.artist.toLowerCase().includes(setListSearch.toLowerCase()));
                      })
                      .map(({ id, song, index }, listIdx) => {
                        if (!song) return null;
                        return (
                          <div
                            key={`${id}-${index}`}
                            className="flex items-center justify-between p-2 rounded bg-black/20 border border-slate-800/60 group hover:border-amber-500/20"
                          >
                            <div 
                              className="flex-1 min-w-0 pr-1 cursor-pointer"
                              onClick={() => {
                                onSelectSong(song.id);
                                // Find categories that contain this song, pick first
                                const matchingCat = categories.find(c => c.songIds.includes(song.id));
                                if (matchingCat) onSelectCategory(matchingCat.id);
                              }}
                            >
                              <div className="font-semibold text-[11px] text-slate-200 truncate group-hover:text-amber-400">
                                {listIdx + 1}. {song.title}
                              </div>
                              {song.artist && (
                                <div className="text-[9px] text-slate-500 truncate">{song.artist}</div>
                              )}
                            </div>

                            {/* Set List Operations */}
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {/* Move Up */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (index > 0 && onToggleSetListSong) {
                                    const updated = [...setListSongIds];
                                    const temp = updated[index];
                                    updated[index] = updated[index - 1];
                                    updated[index - 1] = temp;
                                    // Trigger bulk update or toggle hack, let's trigger it by toggling
                                    // Since our parent controls state, we can handle reorders in App.tsx.
                                    // We will expose a bulk reorder trigger in App.tsx!
                                    const customEvent = new CustomEvent('reorder-setlist', { detail: updated });
                                    window.dispatchEvent(customEvent);
                                  }
                                }}
                                disabled={index === 0}
                                className="text-slate-500 hover:text-slate-300 disabled:opacity-20 text-[10px] p-0.5"
                                title="Yukarı Taşı"
                              >
                                ▲
                              </button>
                              
                              {/* Move Down */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (index < setListSongIds.length - 1 && onToggleSetListSong) {
                                    const updated = [...setListSongIds];
                                    const temp = updated[index];
                                    updated[index] = updated[index + 1];
                                    updated[index + 1] = temp;
                                    const customEvent = new CustomEvent('reorder-setlist', { detail: updated });
                                    window.dispatchEvent(customEvent);
                                  }
                                }}
                                disabled={index === setListSongIds.length - 1}
                                className="text-slate-500 hover:text-slate-300 disabled:opacity-20 text-[10px] p-0.5"
                                title="Aşağı Taşı"
                              >
                                ▼
                              </button>

                              {/* Remove From Set */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleSetListSong && onToggleSetListSong(song.id);
                                }}
                                className="text-slate-500 hover:text-red-400 p-0.5 ml-1"
                                title="Set Listesinden Çıkar"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. ARŞİV BÖLÜMÜ (ARCHIVE) ACCORDION */}
          <div className={`border transition-all ${
            activeTheme === 'geometric' ? 'border-[#222] rounded-md bg-black/10' : 'border-slate-800/60 rounded-xl bg-slate-900/10'
          }`}>
            <button
              onClick={() => setIsArchiveExpanded(!isArchiveExpanded)}
              className="w-full flex items-center justify-between p-2.5 text-xs font-bold text-slate-300 transition-colors hover:text-white"
            >
              <span className="flex items-center gap-1.5 text-blue-400">
                <GripVertical size={11} className="text-blue-500 rotate-90" />
                <span>Arşiv Bölümü ({
                  rawCategories.filter(c => c.isArchived).length + 
                  Object.values(songs).filter(s => s.isArchived).length
                })</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {isArchiveExpanded ? '▲' : '▼'}
              </span>
            </button>

            {isArchiveExpanded && (
              <div className="p-2.5 border-t border-slate-800/40 space-y-3 animate-fade-in text-xs">
                
                <input
                  type="text"
                  placeholder="Arşivde ara (şarkı, sanatçı, kategori)..."
                  className="w-full bg-slate-950 border border-slate-800 px-2 py-1 rounded text-[11px] text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/40"
                  value={archiveSearch}
                  onChange={(e) => setArchiveSearch(e.target.value)}
                />

                {/* Categories Archived */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracing-wider block">KATEGORİLER</span>
                  {rawCategories.filter(c => c.isArchived && c.name.toLowerCase().includes(archiveSearch.toLowerCase())).length === 0 ? (
                    <p className="text-[10px] text-slate-600 italic pl-1">Arşivlenmiş kategori bulunamadı</p>
                  ) : (
                    rawCategories
                      .filter(c => c.isArchived && c.name.toLowerCase().includes(archiveSearch.toLowerCase()))
                      .map(cat => (
                        <div key={cat.id} className="p-2 bg-slate-900/40 border border-slate-800/80 rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-bold text-[11px] text-slate-200">{cat.name}</div>
                              {cat.archivedAt && (
                                <div className="text-[8px] text-slate-500 font-mono">Arşivlendi: {new Date(cat.archivedAt).toLocaleDateString('tr-TR')}</div>
                              )}
                            </div>
                            <button
                              onClick={() => onRestoreCategoryFromArchive(cat.id)}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-900 hover:bg-blue-900 transition-colors"
                              title="Aktif Repertuara Geri Yükle"
                            >
                              Geri Yükle
                            </button>
                          </div>
                          
                          {/* Note component */}
                          <div className="border-t border-slate-950 pt-1.5">
                            {editingNoteId === cat.id ? (
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={editingNoteText}
                                  onChange={(e) => setEditingNoteText(e.target.value)}
                                  className="flex-1 bg-black border border-slate-800 px-1.5 py-0.5 rounded text-[10px] text-white"
                                  placeholder="Arşiv notu ekle..."
                                  autoFocus
                                />
                                <button
                                  onClick={() => {
                                    onUpdateCategoryArchiveNotes(cat.id, editingNoteText.trim());
                                    setEditingNoteId(null);
                                  }}
                                  className="bg-emerald-600 text-white px-1.5 py-0.5 rounded text-[9px] font-bold"
                                >
                                  Kaydet
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-1 group/note">
                                <div className="text-[9px] text-slate-400 italic">
                                  {cat.archiveNotes ? `Not: "${cat.archiveNotes}"` : 'Arşiv notu bulunmuyor...'}
                                </div>
                                <button
                                  onClick={() => {
                                    setEditingNoteId(cat.id);
                                    setEditingNoteText(cat.archiveNotes || '');
                                  }}
                                  className="text-slate-500 hover:text-white text-[9px] opacity-0 group-hover/note:opacity-100 font-bold"
                                >
                                  Düzenle
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>

                {/* Songs Archived */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-[9px] uppercase font-bold text-slate-500 tracing-wider block">ŞARKILAR ({Object.values(songs).filter(s => s.isArchived).length})</span>
                  {Object.values(songs).filter(s => s.isArchived && (s.title.toLowerCase().includes(archiveSearch.toLowerCase()) || (s.artist && s.artist.toLowerCase().includes(archiveSearch.toLowerCase())))).length === 0 ? (
                    <p className="text-[10px] text-slate-600 italic pl-1">Arşivlenmiş şarkı bulunamadı</p>
                  ) : (
                    Object.values(songs)
                      .filter(s => s.isArchived && (s.title.toLowerCase().includes(archiveSearch.toLowerCase()) || (s.artist && s.artist.toLowerCase().includes(archiveSearch.toLowerCase()))))
                      .map(song => (
                        <div key={song.id} className="p-2 bg-slate-900/40 border border-slate-800/80 rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-bold text-[11px] text-slate-200">{song.title}</div>
                              <div className="text-[9px] text-slate-400">{song.artist || 'Sanatçı Yok'}</div>
                              {song.archivedAt && (
                                <div className="text-[8px] text-slate-500 font-mono">Arşivlendi: {new Date(song.archivedAt).toLocaleDateString('tr-TR')}</div>
                              )}
                            </div>
                            <button
                              onClick={() => {
                                onRestoreSongFromArchive(song.id);
                              }}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-900 hover:bg-blue-900 transition-colors"
                              title="Aktif Repertuara Geri Yükle"
                            >
                              Geri Yükle
                            </button>
                          </div>

                          {/* Note component */}
                          <div className="border-t border-slate-950 pt-1.5">
                            {editingNoteId === song.id ? (
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={editingNoteText}
                                  onChange={(e) => setEditingNoteText(e.target.value)}
                                  className="flex-1 bg-black border border-slate-800 px-1.5 py-0.5 rounded text-[10px] text-white"
                                  placeholder="Arşiv notu ekle..."
                                  autoFocus
                                />
                                <button
                                  onClick={() => {
                                    onUpdateSongArchiveNotes(song.id, editingNoteText.trim());
                                    setEditingNoteId(null);
                                  }}
                                  className="bg-emerald-600 text-white px-1.5 py-0.5 rounded text-[9px] font-bold"
                                >
                                  Kaydet
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-1 group/note">
                                <div className="text-[9px] text-slate-400 italic">
                                  {song.archiveNotes ? `Not: "${song.archiveNotes}"` : 'Arşiv notu bulunmuyor...'}
                                </div>
                                <button
                                  onClick={() => {
                                    setEditingNoteId(song.id);
                                    setEditingNoteText(song.archiveNotes || '');
                                  }}
                                  className="text-slate-500 hover:text-white text-[9px] opacity-0 group-hover/note:opacity-100 font-bold"
                                >
                                  Düzenle
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                  )}
                </div>

              </div>
            )}
          </div>

          {/* 3. ÇÖP KUTUSU (TRASH BIN) ACCORDION */}
          <div className={`border transition-all ${
            activeTheme === 'geometric' ? 'border-[#222] rounded-md bg-black/10' : 'border-slate-800/60 rounded-xl bg-slate-900/10'
          }`}>
            <button
              onClick={() => setIsTrashExpanded(!isTrashExpanded)}
              className="w-full flex items-center justify-between p-2.5 text-xs font-bold text-slate-300 transition-colors hover:text-white"
            >
              <span className="flex items-center gap-1.5 text-red-400">
                <Trash2 size={13} />
                <span>Çöp Kutusu ({
                  rawCategories.filter(c => c.isDeleted).length + 
                  Object.values(songs).filter(s => s.isDeleted).length
                })</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {isTrashExpanded ? '▲' : '▼'}
              </span>
            </button>

            {isTrashExpanded && (
              <div className="p-2.5 border-t border-slate-800/40 space-y-3 animate-fade-in text-xs">
                
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Çöp kutusunda ara (şarkı, sanatçı, kategori)..."
                    className="flex-1 bg-slate-950 border border-slate-800 px-2 py-1 rounded text-[11px] text-slate-200 placeholder-slate-600 focus:outline-none focus:border-red-500/40"
                    value={trashSearch}
                    onChange={(e) => setTrashSearch(e.target.value)}
                  />
                  {(rawCategories.some(c => c.isDeleted) || Object.values(songs).some(s => s.isDeleted)) && (
                    <button
                      onClick={onEmptyTrash}
                      className="px-2 py-1 rounded text-[10px] font-bold bg-red-950 border border-red-900 text-red-300 hover:bg-red-900 hover:text-white transition-colors"
                      title="Tüm Çöp Kutusunu Temizle"
                    >
                      Boşalt
                    </button>
                  )}
                </div>

                {/* Categories deleted */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold text-slate-500 leading-none">SİLİNEN KATEGORİLER</span>
                  {rawCategories.filter(c => c.isDeleted && c.name.toLowerCase().includes(trashSearch.toLowerCase())).length === 0 ? (
                    <p className="text-[10px] text-slate-500 italic pl-1">Yarıda kalan kategori yok</p>
                  ) : (
                    rawCategories
                      .filter(c => c.isDeleted && c.name.toLowerCase().includes(trashSearch.toLowerCase()))
                      .map(cat => (
                        <div key={cat.id} className="flex items-center justify-between p-2 bg-[#ff0000]/5 border border-[#ff0000]/10 rounded-lg">
                          <div>
                            <div className="font-bold text-[11px] text-slate-100">{cat.name}</div>
                            {cat.deletedAt && (
                              <div className="text-[8px] text-slate-500 font-mono">Silindi: {new Date(cat.deletedAt).toLocaleString('tr-TR')}</div>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                onRestoreCategoryFromTrash(cat.id);
                              }}
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-emerald-400 border border-emerald-900/35 hover:bg-emerald-950"
                              title="Kurtar / Eski Konumuna Taşı"
                            >
                              Geri Yükle
                            </button>
                            <button
                              onClick={() => onPermanentlyDeleteCategory(cat.id)}
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-400 border border-red-900 hover:bg-red-900"
                              title="Sistemden Tamamen Kalıcı Sil"
                            >
                              Sil
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>

                {/* Songs deleted */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-[9px] uppercase font-bold text-slate-500 leading-none">SİLİNEN ŞARKILAR</span>
                  {Object.values(songs).filter(s => s.isDeleted && (s.title.toLowerCase().includes(trashSearch.toLowerCase()) || (s.artist && s.artist.toLowerCase().includes(trashSearch.toLowerCase())))).length === 0 ? (
                    <p className="text-[10px] text-slate-500 italic pl-1">Silinmiş şarkı bulunamadı</p>
                  ) : (
                    Object.values(songs)
                      .filter(s => s.isDeleted && (s.title.toLowerCase().includes(trashSearch.toLowerCase()) || (s.artist && s.artist.toLowerCase().includes(trashSearch.toLowerCase()))))
                      .map(song => (
                        <div key={song.id} className="p-2 bg-[#ff0000]/5 border border-[#ff0000]/10 rounded-lg flex items-center justify-between gap-1.5">
                          <div>
                            <div className="font-bold text-[11px] text-slate-100">{song.title}</div>
                            <div className="text-[9px] text-slate-500">{song.artist || 'Sanatçı Yok'}</div>
                            {song.deletedAt && (
                              <div className="text-[8px] text-slate-550 font-mono">Silindi: {new Date(song.deletedAt).toLocaleString('tr-TR')}</div>
                            )}
                          </div>
                          <div className="flex gap-1 flex-shrink-0">
                            <button
                              onClick={() => {
                                onRestoreSongFromTrash(song.id);
                              }}
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-emerald-400 border border-emerald-900/35 hover:bg-emerald-950"
                              title="Hızlı Geri Yükle"
                            >
                              Kurtar
                            </button>
                            <button
                              onClick={() => onPermanentlyDeleteSong(song.id)}
                              className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-400 border border-red-900 hover:bg-red-900"
                              title="Kalıcı Olarak Yok Et"
                            >
                              Kalıcı Sil
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </div>

              </div>
            )}
          </div>

          {/* 4. OTOMATİK GÜVENLİK YEDEKLERİ ACCORDION */}
          {historyBackups.length > 0 && (
            <div className={`border transition-all ${
              activeTheme === 'geometric' ? 'border-[#222] rounded-md bg-black/10' : 'border-slate-800/60 rounded-xl bg-slate-900/10'
            }`}>
              <button
                onClick={() => setIsBackupsExpanded(!isBackupsExpanded)}
                className="w-full flex items-center justify-between p-2.5 text-xs font-bold text-slate-300 transition-colors hover:text-white"
              >
                <span className="flex items-center gap-1.5 text-teal-400">
                  <Check size={13} className="text-teal-500" />
                  <span>Güvenlik Yedekleri ({historyBackups.length})</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {isBackupsExpanded ? '▲' : '▼'}
                </span>
              </button>

              {isBackupsExpanded && (
                <div className="p-2 border-t border-slate-800/40 space-y-1.5 animate-fade-in text-xs max-h-[170px] overflow-y-auto pr-1">
                  <p className="text-[9px] text-slate-500 italic pb-1">Uygulama, her silme öncesi otomatik anlık yedek noktası oluşturur.</p>
                  {historyBackups.map((bk, i) => (
                    <div key={`${bk.timestamp}-${i}`} className="p-1.5 rounded bg-black/35 border border-slate-900 flex items-center justify-between gap-1">
                      <div className="truncate min-w-0 flex-1">
                        <div className="font-bold text-[9px] text-teal-300 truncate">{bk.label}</div>
                        <div className="text-[8px] text-slate-500 font-mono">{new Date(bk.timestamp).toLocaleTimeString('tr-TR')} - {new Date(bk.timestamp).toLocaleDateString('tr-TR')}</div>
                      </div>
                      <button
                        onClick={() => {
                          if (confirm('Bu yedek noktasına geri dönmek istediğinize emin misiniz? Mevcut oturumdaki düzenlemeleriniz feda edilebilir!')) {
                            onRestoreHistoryBackup && onRestoreHistoryBackup(bk.data);
                          }
                        }}
                        className="p-1 py-0.5 rounded text-[9px] font-bold bg-teal-950 text-teal-400 border border-teal-900 hover:bg-teal-900 hover:text-white transition-all flex-shrink-0"
                      >
                        Yükle
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
