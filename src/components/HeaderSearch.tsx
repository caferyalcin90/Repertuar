import React, { useRef } from 'react';
import { 
  Search, SlidersHorizontal, BarChart3, Keyboard, 
  Tv, Download, Upload, Moon, Sun, Palette, Compass, RefreshCw
} from 'lucide-react';
import { ThemeType, CustomTheme } from '../types';

interface HeaderSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchFilterField: string;
  onSearchFilterFieldChange: (field: string) => void;
  activeTheme: ThemeType;
  onThemeChange: (theme: ThemeType) => void;
  onToggleStats: () => void;
  onToggleShortcuts: () => void;
  onToggleStageMode: () => void;
  onBackup: () => void;
  onRestore: (file: File) => void;
  onResetToDefault: () => void;
}

export default function HeaderSearch({
  searchQuery,
  onSearchChange,
  searchFilterField,
  onSearchFilterFieldChange,
  activeTheme,
  onThemeChange,
  onToggleStats,
  onToggleShortcuts,
  onToggleStageMode,
  onBackup,
  onRestore,
  onResetToDefault
}: HeaderSearchProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filterFields = [
    { value: 'all', label: 'Tümü' },
    { value: 'title', label: 'Şarkı Adı' },
    { value: 'artist', label: 'Sanatçı' },
    { value: 'makam', label: 'Makam' },
    { value: 'lyrics', label: 'Sözler' },
  ];

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onRestore(e.target.files[0]);
    }
  };

  const isLightTheme = activeTheme === 'light' || activeTheme === 'custom_warm';

  // Custom button styling for top-right headers to ensure they POP and have high contrast
  const actionButtonClass = `p-1.5 rounded-lg h-8 w-8 transition-all flex items-center justify-center border cursor-pointer ${
    isLightTheme
      ? 'border-slate-350 text-slate-700 bg-white hover:bg-slate-100 hover:text-slate-950 hover:border-slate-400 hover:scale-105 active:scale-95 shadow-sm shadow-black/5'
      : activeTheme === 'geometric'
      ? 'border-[#2A2A2A] text-slate-200 bg-[#1E1E1E] hover:bg-[#2A2A2A] hover:text-amber-500 hover:border-amber-500/50 hover:scale-105 active:scale-95'
      : 'border-slate-800 text-slate-100 bg-slate-950/80 hover:bg-slate-800 hover:text-white hover:border-slate-600 hover:scale-105 active:scale-95'
  }`;

  const resetButtonClass = `p-1.5 rounded-lg h-8 w-8 transition-all flex items-center justify-center border cursor-pointer ${
    isLightTheme
      ? 'border-red-200 text-red-650 bg-red-50/50 hover:bg-red-100 hover:text-red-700 hover:border-red-400 hover:scale-105 active:scale-95 shadow-sm'
      : 'border-red-950/30 text-red-400 bg-red-950/10 hover:bg-red-900/30 hover:text-red-200 hover:border-red-600 hover:scale-105 active:scale-95'
  }`;

  const separatorClass = `flex gap-1 items-center border-l pl-2 ${
    isLightTheme ? 'border-slate-300' : 'border-slate-800'
  }`;

  return (
    <header className={`flex flex-col lg:flex-row gap-4 items-center justify-between pb-3 mb-4 border-b ${
      activeTheme === 'geometric' ? 'border-[#2A2A2A]' : 'border-slate-700/50'
    }`}>
      
      {/* App Branding */}
      <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-start">
        <div className="flex items-center gap-2.5">
          {activeTheme === 'geometric' ? (
            <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center text-black font-bold text-lg select-none">
              R
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-lg shadow-indigo-500/10 flex items-center justify-center text-white font-black text-xl">
              R
            </div>
          )}
          <div>
            {activeTheme === 'geometric' ? (
              <h1 className="text-lg font-semibold tracking-tight leading-none text-[#E0E0E0]">
                REPERTUAR<span className="text-amber-500">PRO</span>
              </h1>
            ) : (
              <h1 className="text-base font-bold text-slate-100 tracking-tight leading-none">SANATÇI REPERTUARI</h1>
            )}
            <span className="text-[10px] text-slate-400 font-mono tracking-wider">
              {activeTheme === 'geometric' ? 'OTOMATİK KAYIT AKTİF' : 'SAHNE YÖNETİM SİSTEMİ'}
            </span>
          </div>
        </div>

        {/* Action icons for mobile */}
        <div className="flex lg:hidden gap-1">
          <button onClick={onToggleStageMode} className="p-2 rounded bg-slate-800 text-teal-400 hover:text-white" title="Sahne Modu">
            <Tv size={16} />
          </button>
          <button onClick={onToggleStats} className="p-2 rounded bg-slate-800 text-slate-300" title="İstatistikler">
            <BarChart3 size={16} />
          </button>
        </div>
      </div>

      {/* Center Search Widget */}
      <div className={`flex-1 max-w-2xl w-full flex flex-col md:flex-row items-center gap-2 p-1.5 ${
        activeTheme === 'geometric' 
          ? 'bg-[#1E1E1E] border border-[#333] rounded-md focus-within:border-amber-500/50' 
          : 'bg-slate-900/40 border border-slate-800/60 rounded-xl'
      }`}>
        <div className="relative w-full flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="global-search-query"
            type="text"
            className="w-full bg-transparent pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-0"
            placeholder="Şarkı adı, sanatçı, makam veya şarkı sözlerinde anlık ara..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className={`flex items-center gap-1.5 overflow-x-auto w-full md:w-auto py-1 border-t md:border-t-0 md:border-l px-1 md:pl-2 ${
          activeTheme === 'geometric' ? 'border-[#333]' : 'border-slate-700/40'
        }`}>
          <span className="text-[10px] text-slate-400 select-none hidden xl:inline">Filtre:</span>
          {filterFields.map((field) => (
            <button
              key={field.value}
              onClick={() => onSearchFilterFieldChange(field.value)}
              className={`px-2 py-1 text-[10px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                searchFilterField === field.value
                  ? activeTheme === 'geometric'
                    ? 'bg-amber-500 text-black font-bold rounded'
                    : 'bg-blue-600 text-white rounded shadow'
                  : `text-slate-400 hover:text-slate-200 ${activeTheme === 'geometric' ? 'hover:bg-[#2A2A2A] rounded' : 'hover:bg-slate-800 rounded'}`
              }`}
            >
              {field.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right Action Stack */}
      <div className="flex items-center gap-2.5 w-full lg:w-auto justify-end">
        
        {/* Theme select dropdown */}
        <div className={`flex items-center gap-1 p-1 rounded-lg border ${
          activeTheme === 'geometric' ? 'bg-[#121212] border-[#2A2A2A]' : 'bg-slate-900/60 border-slate-800/80'
        }`}>
          <button
            onClick={() => onThemeChange('geometric')}
            className={`p-1.5 rounded-md transition-all ${activeTheme === 'geometric' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200'}`}
            title="Geometric Balance (YENİ)"
          >
            <div className="w-3.5 h-3.5 bg-amber-500 rounded-sm"></div>
          </button>
          <button
            onClick={() => onThemeChange('dark')}
            className={`p-1.5 rounded-md transition-all ${activeTheme === 'dark' ? 'bg-slate-800 text-blue-400' : 'text-slate-400 hover:text-slate-200'}`}
            title="Koyu Tema"
          >
            <Moon size={14} />
          </button>
          <button
            onClick={() => onThemeChange('light')}
            className={`p-1.5 rounded-md transition-all ${activeTheme === 'light' ? 'bg-slate-300 text-amber-600 shadow' : 'text-slate-400 hover:text-slate-200'}`}
            title="Açık Tema"
          >
            <Sun size={14} />
          </button>
          <button
            onClick={() => onThemeChange('custom_mystic')}
            className={`p-1.5 rounded-md transition-all ${activeTheme === 'custom_mystic' ? 'bg-purple-950 text-purple-400 border border-purple-800' : 'text-slate-400 hover:text-slate-200'}`}
            title="Kozmik Aura (Mor Tema)"
          >
            <Palette size={14} />
          </button>
          <button
            onClick={() => onThemeChange('custom_warm')}
            className={`p-1.5 rounded-md transition-all ${activeTheme === 'custom_warm' ? 'bg-amber-100 text-amber-800' : 'text-slate-400 hover:text-slate-200'}`}
            title="Antik Kağıt (Sarı Tema)"
          >
            <Compass size={14} />
          </button>
        </div>

        {/* Action button bar */}
        <div className="flex items-center gap-1">
          {/* Stage presentation Modu */}
          <button
            onClick={onToggleStageMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded transition-all cursor-pointer ${
              activeTheme === 'geometric'
                ? 'bg-amber-600 text-white hover:bg-amber-500 shadow-md'
                : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-102 active:scale-98 shadow-md'
            }`}
            title="Büyük ekran konser sahne görünümü"
            id="btn-stage-mode"
          >
            <Tv size={13} className="animate-pulse" />
            <span className="hidden sm:inline">SAHNE MODU</span>
          </button>

          {/* Stats details toggle */}
          <button
            onClick={onToggleStats}
            className={actionButtonClass}
            title="Analiz ve İstatistikler"
            id="btn-stats"
          >
            <BarChart3 size={15} />
          </button>

          {/* Shortcuts helpful reference */}
          <button
            onClick={onToggleShortcuts}
            className={actionButtonClass}
            title="Klavye Kısayolları"
            id="btn-shortcuts"
          >
            <Keyboard size={15} />
          </button>

          {/* Backup dropdown or buttons */}
          <div className={separatorClass}>
            <button
              onClick={onBackup}
              className={actionButtonClass}
              title="Yedeği İndir (JSON)"
              id="btn-backup"
            >
              <Download size={14} />
            </button>
            <button
              onClick={handleRestoreClick}
              className={actionButtonClass}
              title="Yedek Yükle (JSON)"
              id="btn-restore"
            >
              <Upload size={14} />
            </button>
            <button
              onClick={onResetToDefault}
              className={resetButtonClass}
              title="Varsayılan Veriyi Sıfırla"
              id="btn-reset-data"
            >
              <RefreshCw size={14} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>

      </div>
    </header>
  );
}
