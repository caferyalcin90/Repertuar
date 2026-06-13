import React, { useState, useEffect, useRef } from 'react';
import { Song, EditorSettings } from '../types';
import { 
  Play, Pause, ZoomIn, ZoomOut, Search, Printer, Download, Upload, 
  Eye, Edit, Maximize, FileText, Check, ListChecks, Bold, Italic, Underline, Palette
} from 'lucide-react';

interface MiddlePanelProps {
  activeSong: Song | null;
  onUpdateSong: (songId: string, fields: Partial<Song>) => void;
  onBatchImport: (files: { name: string; content: string }[]) => void;
  onToggleStageMode: () => void;
  activeTheme?: string;
}

export default function MiddlePanel({
  activeSong,
  onUpdateSong,
  onBatchImport,
  onToggleStageMode,
  activeTheme
}: MiddlePanelProps) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [lyricsSearch, setLyricsSearch] = useState('');
  
  // Teleprompter Auto-scroll states
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2); // Speed from 1 to 10
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll loop effect
  useEffect(() => {
    if (isScrolling) {
      const intervalDelay = Math.max(10, 100 - (scrollSpeed * 8)); // speed scaling
      scrollIntervalRef.current = window.setInterval(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop += 1;
          
          // Check if reached bottom, then halt
          const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
          if (scrollTop + clientHeight >= scrollHeight - 1) {
            setIsScrolling(false);
          }
        }
      }, intervalDelay);
    } else {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    }

    return () => {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    };
  }, [isScrolling, scrollSpeed]);

  if (!activeSong) {
    return (
      <div className="h-full flex flex-col justify-center items-center text-center p-8 text-slate-500 font-sans select-none">
        <div className="p-5 rounded-full border border-slate-800 bg-slate-900/40 mb-3 text-slate-400">
          <Eye size={28} />
        </div>
        <p className="text-base font-semibold">Şarkı Sözleri ve Editör</p>
        <p className="text-xs text-slate-500 max-w-[280px] mt-1">
          Performans ve şarkı sözü okuma aracını görüntülemek için sol menüden bir şarkı seçin.
        </p>
        
        {/* Drag & Drop File Upload visual panel */}
        <div className="mt-8 border border-dashed border-slate-800 hover:border-blue-500/40 p-6 rounded-xl text-center cursor-pointer transition w-full max-w-sm"
             onClick={() => fileInputRef.current?.click()}
             onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
             onDrop={handleFileDrop}
        >
          <FileText className="mx-auto text-slate-600 mb-2" size={24} />
          <p className="text-xs text-slate-400 font-medium">Sürükle-Bırak Şarkı Ekle</p>
          <p className="text-[10px] text-slate-500 mt-1">Tekli veya toplu .txt dosyalarını buraya bırakın</p>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleSingleImport} 
          accept=".txt" 
          className="hidden" 
        />
      </div>
    );
  }

  const { editorSettings } = activeSong;

  // Setting handlers
  const updateSettings = (fields: Partial<EditorSettings>) => {
    onUpdateSong(activeSong.id, {
      editorSettings: { ...editorSettings, ...fields }
    });
  };

  // Font adjustments
  const handleIncreaseFont = () => {
    updateSettings({ size: Math.min(60, editorSettings.size + 1) });
  };

  const handleDecreaseFont = () => {
    updateSettings({ size: Math.max(10, editorSettings.size - 1) });
  };

  // Lyrics change
  const handleLyricsChange = (lyricsText: string) => {
    onUpdateSong(activeSong.id, { 
      lyrics: lyricsText,
      lastEditedAt: new Date().toISOString()
    });
  };

  // Keyboard events inside editor
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      alert('Otomatik kaydedildi!');
    }
  };

  // Auto increment usage on loading
  const incrementUsageCount = () => {
    onUpdateSong(activeSong.id, { 
      usageCount: activeSong.usageCount + 1,
      lastUsedAt: new Date().toISOString() 
    });
  };

  // TXT single file import
  function handleSingleImport(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      readTxtFile(file);
    }
  }

  // TXT batch import
  function handleBatchImport(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      processMultipleFiles(Array.from(e.target.files));
    }
  }

  function readTxtFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      onUpdateSong(activeSong.id!, {
        title: file.name.replace('.txt', ''),
        lyrics: content
      });
    };
    reader.readAsText(file);
  }

  function processMultipleFiles(files: File[]) {
    const loadedFiles: { name: string; content: string }[] = [];
    let readCount = 0;
    
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        loadedFiles.push({
          name: file.name.replace('.txt', ''),
          content: e.target?.result as string
        });
        readCount++;
        if (readCount === files.length) {
          onBatchImport(loadedFiles);
        }
      };
      reader.readAsText(file);
    });
  }

  // File drop handler (TXT drop load)
  function handleFileDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArr = Array.from(e.dataTransfer.files) as File[];
      const txtFiles = filesArr.filter(f => f.name.endsWith('.txt'));
      if (txtFiles.length > 0) {
        processMultipleFiles(txtFiles);
      }
    }
  }

  // Export TXT
  const handleExportTxt = () => {
    const element = document.createElement('a');
    const file = new Blob([activeSong.lyrics], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `${activeSong.title} - ${activeSong.artist || 'Sanatçı'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // File Printer trigger
  const handlePrint = () => {
    incrementUsageCount();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${activeSong.title} - ${activeSong.artist}</title>
            <style>
              body { font-family: sans-serif; padding: 40px; color: #111; line-height: 1.6; }
              h1 { font-size: 24px; margin-bottom: 5px; }
              h2 { font-size: 16px; color: #555; margin-top: 0; margin-bottom: 25px; }
              pre { font-size: 14px; white-space: pre-wrap; font-family: inherit; }
              .meta { font-size: 12px; color: #777; margin-bottom: 20px; border-bottom: 1px solid #ccc; padding-bottom: 10px; }
            </style>
          </head>
          <body>
            <h1>${activeSong.title}</h1>
            <h2>${activeSong.artist || 'Bilinmeyen Sanatçı'}</h2>
            <div class="meta">
              <strong>Makam:</strong> ${activeSong.makam || '-'} | 
              <strong>Karar:</strong> ${activeSong.key || '-'} | 
              <strong>Tempo:</strong> ${activeSong.tempo ? activeSong.tempo + ' BPM' : '-'}
            </div>
            <pre>${activeSong.lyrics}</pre>
            <script>window.print();</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // Helper styles to display selected song editor features
  const getLyricsStyles = () => {
    return {
      fontFamily: editorSettings.font === 'System-UI' ? undefined : editorSettings.font,
      fontSize: `${editorSettings.size}px`,
      fontWeight: editorSettings.isBold ? ('bold' as const) : ('normal' as const),
      fontStyle: editorSettings.isItalic ? ('italic' as const) : ('normal' as const),
      textDecoration: editorSettings.isUnderline ? ('underline' as const) : undefined,
      color: editorSettings.textColor,
      backgroundColor: editorSettings.bgColor,
    };
  };

  // Break down lines for rendering with indices/highlights
  const lines = activeSong.lyrics ? activeSong.lyrics.split('\n') : [''];

  return (
    <div 
      className={`flex flex-col h-full bg-[#121212]/40 p-4 transition-all ${
        activeTheme === 'geometric' ? 'rounded-md border border-[#2A2A2A]' : 'rounded-2xl border border-slate-800/80'
      }`}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onDrop={handleFileDrop}
    >
      
      {/* Editor/View Control Toolbar */}
      <div className={`flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-3 border-b text-xs ${
        activeTheme === 'geometric' ? 'border-[#2A2A2A]' : 'border-slate-800/60'
      }`}>
        
        {/* Left Side: View/Edit triggers & TXT buttons */}
        <div className="flex items-center gap-2">
          
          <div className={`flex items-center gap-1 p-1 rounded border ${
            activeTheme === 'geometric' ? 'bg-[#1E1E1E] border-[#2A2A2A]' : 'bg-slate-900/60 border-slate-800'
          }`}>
            <button
              onClick={() => {
                setIsEditMode(false);
                incrementUsageCount();
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded transition ${
                !isEditMode 
                  ? activeTheme === 'geometric'
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-blue-600 text-white shadow-sm font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-mode-view"
            >
              <Eye size={12} />
              <span>GÖRÜNÜM</span>
            </button>
            <button
              onClick={() => setIsEditMode(true)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded transition ${
                isEditMode 
                  ? activeTheme === 'geometric'
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-blue-600 text-white shadow-sm font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="btn-mode-edit"
            >
              <Edit size={12} />
              <span>DÜZENLE</span>
            </button>
          </div>
 
          {/* Import/Export triggers */}
          <div className={`flex items-center gap-1 p-1 rounded border ${
            activeTheme === 'geometric' ? 'bg-[#1E1E1E] border-[#2A2A2A]' : 'bg-slate-900/60 border-slate-800'
          }`}>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800"
              title="TXT Dosyasından Şarkı Yükle"
              id="btn-import-txt"
            >
              <Upload size={13} />
            </button>
            <button
              onClick={() => batchInputRef.current?.click()}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800"
              title="Toplu Çoklu TXT Şarkı Ekle"
              id="btn-import-batch"
            >
              <ListChecks size={13} />
            </button>
            <button
              onClick={handleExportTxt}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800"
              title="İçeriği TXT Olarak İndir"
              id="btn-export-txt"
            >
              <Download size={13} />
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-800"
              title="Şarkıyı Yazdır / Çıktı Al"
              id="btn-print"
            >
              <Printer size={13} />
            </button>

            {/* Ghost input files */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleSingleImport} 
              accept=".txt" 
              className="hidden" 
            />
            <input 
              type="file" 
              ref={batchInputRef} 
              onChange={handleBatchImport} 
              accept=".txt" 
              multiple 
              className="hidden" 
            />
          </div>

        </div>

        {/* Right Side: Zooming, Text styling, Font selection */}
        <div className="flex items-center gap-2">
          
          {/* Lyrics specific inner search */}
          {!isEditMode && (
            <div className="relative">
              <input
                type="text"
                placeholder="Şarkı sözünde ara..."
                className={`outline-none px-3 py-1 text-[11px] text-white transition-all w-36 focus:w-44 ${
                  activeTheme === 'geometric'
                    ? 'bg-[#1E1E1E] border border-[#333] rounded focus:border-amber-500/50 pl-7 pr-3'
                    : 'bg-slate-950 border border-slate-800 rounded-lg pl-7 pr-3'
                }`}
                value={lyricsSearch}
                onChange={(e) => setLyricsSearch(e.target.value)}
              />
              <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          )}

          {/* Sizer */}
          <div className={`flex items-center gap-0.5 p-0.5 border ${
            activeTheme === 'geometric' ? 'bg-[#1E1E1E] border-[#2A2A2A] rounded' : 'bg-slate-900/40 border-slate-800 rounded-lg'
          }`}>
            <button onClick={handleDecreaseFont} className="p-1 text-slate-400 hover:text-white" title="Yazı Küçült">
              <ZoomOut size={13} />
            </button>
            <span className={`px-1.5 font-mono text-[10px] font-bold ${
              activeTheme === 'geometric' ? 'text-amber-500' : 'text-indigo-300'
            }`}>{editorSettings.size}px</span>
            <button onClick={handleIncreaseFont} className="p-1 text-slate-400 hover:text-white" title="Yazı Büyüt">
              <ZoomIn size={13} />
            </button>
          </div>

          {/* Typography details */}
          <div className={`flex items-center gap-0.5 p-0.5 border ${
            activeTheme === 'geometric' ? 'bg-[#1E1E1E] border-[#2A2A2A] rounded' : 'bg-slate-900/40 border-slate-800 rounded-lg'
          }`}>
            <button
              onClick={() => updateSettings({ isBold: !editorSettings.isBold })}
              className={`p-1.5 rounded transition ${
                editorSettings.isBold 
                  ? activeTheme === 'geometric' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' : 'bg-slate-800 text-blue-400' 
                  : 'text-slate-400'
              }`}
              title="Yazıyı Kalınlaştır"
            >
              <Bold size={12} />
            </button>
            <button
              onClick={() => updateSettings({ isItalic: !editorSettings.isItalic })}
              className={`p-1.5 rounded transition ${
                editorSettings.isItalic 
                  ? activeTheme === 'geometric' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' : 'bg-slate-800 text-blue-400' 
                  : 'text-slate-400'
              }`}
              title="Yazıyı İtalik Yap"
            >
              <Italic size={12} />
            </button>
            <button
              onClick={() => updateSettings({ isUnderline: !editorSettings.isUnderline })}
              className={`p-1.5 rounded transition ${
                editorSettings.isUnderline 
                  ? activeTheme === 'geometric' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' : 'bg-slate-800 text-blue-400' 
                  : 'text-slate-400'
              }`}
              title="Yazının Altını Çiz"
            >
              <Underline size={12} />
            </button>
          </div>

          {/* Custom style choices: Font & Color */}
          <div className={`flex items-center gap-1.5 pl-1.5 border-l ${
            activeTheme === 'geometric' ? 'border-[#2A2A2A]' : 'border-slate-800'
          }`}>
            <select
              className={`outline-none text-[10px] px-1.5 py-1 ${
                activeTheme === 'geometric' 
                  ? 'bg-[#1E1E1E] border border-[#333] text-slate-300 rounded' 
                  : 'bg-slate-950 border border-slate-800 text-slate-300 rounded'
              }`}
              value={editorSettings.font}
              onChange={(e) => updateSettings({ font: e.target.value })}
              title="Yazı Tipi"
            >
              <option value="Inter">Inter</option>
              <option value="JetBrains Mono">JetBrains Mono</option>
              <option value="Georgia">Georgia</option>
              <option value="Courier New">Courier New</option>
              <option value="Space Grotesk">Space Grotesk</option>
              <option value="Playfair Display">Playfair Display</option>
            </select>

            {/* Colors picker toggling */}
            <div className="flex items-center gap-1">
              <input
                type="color"
                className="w-5 h-5 bg-transparent cursor-pointer"
                title="Şarkı Sözü Yazı Rengi"
                value={editorSettings.textColor}
                onChange={(e) => updateSettings({ textColor: e.target.value })}
              />
            </div>
          </div>

        </div>

      </div>

      {/* Main viewport Container */}
      <div 
        ref={scrollContainerRef}
        id="lyrics-scroll-viewport"
        className={`flex-1 overflow-y-auto p-4 transition-all ${
          activeTheme === 'geometric' ? 'rounded-md border border-[#2A2A2A]' : 'rounded-xl border border-slate-800/40'
        }`}
        style={{ 
          backgroundColor: editorSettings.bgColor === 'transparent' ? 'transparent' : editorSettings.bgColor,
          maxHeight: 'calc(100vh - 215px)'
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        
        {/* EDIT MODE CANVAS */}
        {isEditMode ? (
          <textarea
            className="w-full h-full min-h-[400px] outline-none border-0 ring-0 focus:outline-none focus:ring-0 bg-transparent text-slate-100 resize-none font-sans"
            style={{ 
              fontFamily: editorSettings.font === 'System-UI' ? undefined : editorSettings.font,
              fontSize: `${editorSettings.size}px`,
              lineHeight: '1.6',
              fontWeight: editorSettings.isBold ? '700' : '400',
              fontStyle: editorSettings.isItalic ? 'italic' : 'normal',
              textDecoration: editorSettings.isUnderline ? 'underline' : 'none',
              color: editorSettings.textColor
            }}
            value={activeSong.lyrics}
            onChange={(e) => handleLyricsChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Şarkı sözlerini buraya yazın veya yapıştırın..."
            id="editor-textarea-lyrics"
          />
        ) : (
          /* READ/TELEPROMPTER VIEW MODE CANVAS */
          <div className="space-y-1 pb-40 select-none" style={getLyricsStyles()}>
            {lines.map((line, idx) => {
              // Highlight code matches
              const trimmedLine = line.trim();
              const isMatch = lyricsSearch.trim() && trimmedLine.toLowerCase().includes(lyricsSearch.toLowerCase());
              
              const parts = isMatch && lyricsSearch.trim()
                ? line.split(new RegExp(`(${lyricsSearch})`, 'gi'))
                : [line];

              return (
                <div key={idx} className="flex relative items-start hover:bg-white/5 py-1 px-1 rounded transition group">
                  {/* Optional Line Numbers */}
                  <span className="w-8 select-none text-[10px] text-slate-600 font-mono text-left pt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {idx + 1}
                  </span>

                  <span className="flex-1 block leading-relaxed whitespace-pre-wrap">
                    {!isMatch ? line : (
                      parts.map((part, pIdx) => (
                        part.toLowerCase() === lyricsSearch.toLowerCase() ? (
                          <mark key={pIdx} className="bg-yellow-500 font-bold text-slate-950 px-1 rounded animate-pulse shadow-sm">
                            {part}
                          </mark>
                        ) : <React.Fragment key={pIdx}>{part}</React.Fragment>
                      ))
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Teleprompter Tele-Controller Bottom Bar */}
      {!isEditMode && (
        <div className={`flex items-center justify-between gap-4 mt-3 pt-3.5 border-t p-3 ${
          activeTheme === 'geometric' 
            ? 'border-[#2A2A2A] bg-[#1E1E1E] rounded-md' 
            : 'border-slate-800/60 bg-slate-900/30 rounded-xl'
        }`}>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsScrolling(!isScrolling)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
                isScrolling 
                  ? activeTheme === 'geometric'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-600 text-white shadow shadow-amber-500/10' 
                  : activeTheme === 'geometric'
                  ? 'bg-amber-500 text-black hover:bg-amber-400'
                  : 'bg-blue-600 text-white hover:bg-blue-500 shadow shadow-blue-500/10'
              }`}
              id="btn-teleprompter-toggle"
            >
              {isScrolling ? <Pause size={13} className="animate-spin-slow" /> : <Play size={13} />}
              <span>{isScrolling ? 'KAYDIRMAYI DURDUR' : 'OTOMATİK KAYDIR'}</span>
            </button>

            {isScrolling && (
              <span className="text-[10px] text-amber-500 font-bold uppercase animate-pulse">Sahnede Akıyor</span>
            )}
          </div>

          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <span className="text-[10px] font-bold text-slate-400 font-sans tracking-wide">HIZ:</span>
            <input
              type="range"
              min="1"
              max="10"
              className={`w-full cursor-pointer h-1 appearance-none rounded-lg ${
                activeTheme === 'geometric' ? 'accent-amber-500 bg-black/40' : 'accent-blue-500 bg-slate-800'
              }`}
              value={scrollSpeed}
              onChange={(e) => setScrollSpeed(parseInt(e.target.value))}
            />
            <span className="font-mono text-xs text-slate-300 font-black">{scrollSpeed}x</span>
          </div>

          <div className="hidden md:flex text-[10px] text-slate-500 gap-1 items-center select-none font-sans">
            <span>Yazdırmak için: </span>
            <kbd className={`px-1.5 py-0.5 rounded font-mono text-[9px] ${
              activeTheme === 'geometric' ? 'bg-[#1E1E1E] text-slate-400 border border-[#2A2A2A]' : 'bg-slate-800 text-slate-400'
            }`}>Alt + P</kbd>
          </div>
        </div>
      )}

    </div>
  );
}
