import React, { useState, useEffect, useRef } from 'react';
import { Song, Category } from '../types';
import { Play, Pause, X, ChevronLeft, ChevronRight, Minimize } from 'lucide-react';

interface StageModeOverlayProps {
  activeSong: Song;
  categories: Category[];
  songs: Record<string, Song>;
  onClose: () => void;
  onSelectSong: (songId: string) => void;
  setListSongIds?: string[];
}

export default function StageModeOverlay({
  activeSong,
  categories,
  songs,
  onClose,
  onSelectSong,
  setListSongIds = []
}: StageModeOverlayProps) {
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(3);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  const viewportRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<number | null>(null);

  // Auto scroll effect
  useEffect(() => {
    if (isScrolling) {
      const delay = Math.max(10, 110 - (scrollSpeed * 9));
      intervalRef.current = window.setInterval(() => {
        if (viewportRef.current) {
          viewportRef.current.scrollTop += 1;
          const { scrollTop, scrollHeight, clientHeight } = viewportRef.current;
          
          if (scrollTop + clientHeight >= scrollHeight - 1) {
            setIsScrolling(false);
          }
        }
      }, delay);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isScrolling, scrollSpeed]);

  // Handle escape keyboard trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.key === ' ') {
        e.preventDefault();
        setIsScrolling(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Navigate next / previous song in the current category
  const getCurrentCategorySongs = () => {
    // Find category that hosts activeSong
    const activeCat = categories.find(c => c.songIds.includes(activeSong.id));
    if (!activeCat) return [];
    return activeCat.songIds.filter(id => songs[id]);
  };

  const handlePrevSong = () => {
    const songIdList = getCurrentCategorySongs();
    if (songIdList.length <= 1) return;
    const currentIdx = songIdList.indexOf(activeSong.id);
    if (currentIdx > 0) {
      onSelectSong(songIdList[currentIdx - 1]);
      if (viewportRef.current) viewportRef.current.scrollTop = 0;
    }
  };

  const handleNextSong = () => {
    const songIdList = getCurrentCategorySongs();
    if (songIdList.length <= 1) return;
    const currentIdx = songIdList.indexOf(activeSong.id);
    if (currentIdx !== -1 && currentIdx < songIdList.length - 1) {
      onSelectSong(songIdList[currentIdx + 1]);
      if (viewportRef.current) viewportRef.current.scrollTop = 0;
    }
  };

  const currentCategorySongs = getCurrentCategorySongs();
  const activeSongIndexInCategory = currentCategorySongs.indexOf(activeSong.id);

  // Find index and next song inside Set List (Program Akışı)
  const setListIdx = setListSongIds.indexOf(activeSong.id);
  const nextSetSong = setListIdx !== -1 && setListIdx < setListSongIds.length - 1 ? songs[setListSongIds[setListIdx + 1]] : null;

  return (
    <div className="fixed inset-0 z-50 bg-[#020205] text-white flex flex-col font-sans animate-fade-in select-none">
      
      {/* HUD Header */}
      <header className="bg-black/80 border-b border-white/5 py-4 px-6 md:px-12 flex items-center justify-between">
        
        {/* Left branding / title */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Konser Görünümünden Çık"
          >
            <Minimize size={18} />
          </button>
          <div>
            <span className="text-[10px] text-teal-400 font-mono tracking-widest uppercase block mb-0.5">SAHNE SUNUM / KONSER MODU</span>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">{activeSong.title}</h1>
            <p className="text-sm text-slate-400">{activeSong.artist || 'Sanatçı Belirtilmemiş'}</p>
          </div>
        </div>

        {/* Middle Stats Badges */}
        <div className="hidden lg:flex items-center gap-3">
          {activeSong.key && (
            <div className="bg-slate-900 border border-slate-800 px-4 py-1.5 rounded-xl text-center">
              <span className="block text-[9px] text-slate-500 uppercase tracking-widest">Karar</span>
              <span className="text-lg font-bold text-indigo-400">{activeSong.key}</span>
            </div>
          )}
          {activeSong.makam && (
            <div className="bg-slate-900 border border-slate-800 px-4 py-1.5 rounded-xl text-center">
              <span className="block text-[9px] text-slate-500 uppercase tracking-widest">Makam</span>
              <span className="text-lg font-bold text-amber-500">{activeSong.makam}</span>
            </div>
          )}
          {activeSong.tempo > 0 && (
            <div className="bg-slate-900 border border-slate-800 px-4 py-1.5 rounded-xl text-center">
              <span className="block text-[9px] text-slate-500 uppercase tracking-widest">Tempo (BPM)</span>
              <span className="text-lg font-bold text-red-400 font-mono">{activeSong.tempo}</span>
            </div>
          )}
        </div>

        {/* Right close */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="flex items-center gap-1 bg-red-950 border border-red-900 px-4 py-2 rounded-xl text-red-200 text-xs font-bold hover:bg-red-900/40 transition-all cursor-pointer shadow-lg shadow-red-950/20"
          >
            <X size={14} />
            <span>KAPAT (ESC)</span>
          </button>
        </div>

      </header>

      {/* Main stage reader view */}
      <main className="flex-1 flex relative">
        
        {/* Left Margin: Switch Prev Song Trigger */}
        {activeSongIndexInCategory > 0 && (
          <button 
            onClick={handlePrevSong}
            className="absolute left-0 inset-y-0 w-20 flex items-center justify-center bg-transparent hover:bg-black/15 text-white/10 hover:text-white/40 transition-all z-10 cursor-pointer"
            title="Önceki Şarkı"
          >
            <ChevronLeft size={36} />
          </button>
        )}

        {/* Center scrolling viewport */}
        <div 
          ref={viewportRef}
          className="flex-1 overflow-y-auto px-6 md:px-32 py-12 text-center"
          id="stage-lyrics-scroller"
        >
          <div className="max-w-3xl mx-auto space-y-6 pt-4 pb-96">
            {activeSong.lyrics.split('\n').map((line, i) => {
              const isEmpty = !line.trim();
              return (
                <p 
                  key={i} 
                  className={`text-xl md:text-3xl lg:text-4xl leading-relaxed tracking-wide font-medium transition-all duration-300 ${
                    isEmpty ? 'my-8 border-b border-white/5 pb-4' : 'text-slate-100 hover:text-yellow-300 cursor-pointer'
                  }`}
                >
                  {line}
                </p>
              );
            })}
          </div>
        </div>

        {/* Right Margin: Switch Next Song Trigger */}
        {activeSongIndexInCategory !== -1 && activeSongIndexInCategory < currentCategorySongs.length - 1 && (
          <button 
            onClick={handleNextSong}
            className="absolute right-0 inset-y-0 w-20 flex items-center justify-center bg-transparent hover:bg-black/15 text-white/10 hover:text-white/40 transition-all z-10 cursor-pointer"
            title="Sıradaki Şarkı"
          >
            <ChevronRight size={36} />
          </button>
        )}

      </main>

      {/* Floating HUD Controller bottom menu */}
      <footer className="bg-black/90 py-4 px-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsScrolling(!isScrolling)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md cursor-pointer ${
              isScrolling 
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/20' 
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/20'
            }`}
          >
            {isScrolling ? <Pause size={15} /> : <Play size={15} />}
            <span>{isScrolling ? 'PARÇAYI DURDUR' : 'AKINTIYI BAŞLAT'}</span>
          </button>
          
          {nextSetSong && (
            <button
              onClick={() => {
                onSelectSong(nextSetSong.id);
                if (viewportRef.current) viewportRef.current.scrollTop = 0;
                setIsScrolling(false);
              }}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:scale-105 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer ml-1 animate-pulse"
              title="Set Listesindeki Sıradaki Şarkıya Geç"
            >
              <span>SONRAKİ ŞARKI (SET) ➔</span>
              <span className="opacity-80 font-bold truncate max-w-[110px] sm:max-w-[150px] font-sans">({nextSetSong.title})</span>
            </button>
          )}

          <span className="text-[11px] font-mono text-slate-500 hidden xl:inline ml-2">Klavye: [BOŞLUK]</span>
        </div>

        {/* Scrolling speed controller */}
        <div className="flex items-center gap-3 flex-1 max-w-sm w-full">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">KAYDIRMA HIZI:</span>
          <input
            type="range"
            min="1"
            max="10"
            className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
            value={scrollSpeed}
            onChange={(e) => setScrollSpeed(parseInt(e.target.value))}
          />
          <span className="font-mono text-sm text-emerald-400 font-black">{scrollSpeed}x</span>
        </div>

        {/* Current song queue counter details */}
        <div className="text-xs text-slate-400 font-mono">
          Şarkı: <span className="text-teal-400 font-bold">{activeSongIndexInCategory + 1} / {currentCategorySongs.length}</span>
        </div>

      </footer>

    </div>
  );
}
