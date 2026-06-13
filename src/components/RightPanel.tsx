import React, { useState } from 'react';
import { Song, CustomTheme } from '../types';
import { 
  Plus, Trash2, Tag, Calendar, Clock, Volume2, 
  Settings2, Activity, ListCollapse, AlignLeft, Info,
  Check, ListMusic, Sparkles
} from 'lucide-react';

interface RightPanelProps {
  activeSong: Song | null;
  onUpdateSong: (songId: string, updatedFields: Partial<Song>) => void;
  customTheme: CustomTheme;
  activeTheme?: string;
  setListSongIds?: string[];
  onToggleSetListSong?: (songId: string) => void;
}

export default function RightPanel({ 
  activeSong, 
  onUpdateSong, 
  customTheme, 
  activeTheme,
  setListSongIds = [],
  onToggleSetListSong
}: RightPanelProps) {
  const [newFieldName, setNewFieldName] = useState('');
  const [showAddFieldForm, setShowAddFieldForm] = useState(false);

  if (!activeSong) {
    return (
      <div className="h-full flex flex-col justify-center items-center text-center p-6 text-slate-500 font-sans select-none">
        <div className={`p-4 rounded-full border mb-3 text-slate-400 ${
          activeTheme === 'geometric' ? 'border-[#2A2A2A] bg-black/20' : 'border-slate-800/60 bg-slate-900/40'
        }`}>
          <Settings2 size={24} />
        </div>
        <p className="text-sm font-medium">Şarkı Seçilmedi</p>
        <p className="text-xs text-slate-500 max-w-[200px] mt-1">
          Sağ panelde detayları düzenlemek için soldan bir şarkıya tıklayın.
        </p>
      </div>
    );
  }

  const handleChange = (field: keyof Song, value: any) => {
    onUpdateSong(activeSong.id, { [field]: value });
  };

  const handleCustomFieldChange = (fieldName: string, value: string) => {
    const updatedCustom = { ...(activeSong.customFields || {}) };
    updatedCustom[fieldName] = value;
    onUpdateSong(activeSong.id, { customFields: updatedCustom });
  };

  const handleAddCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldName.trim()) return;
    const cleanFieldName = newFieldName.trim();
    const updatedCustom = { ...(activeSong.customFields || {}) };
    if (updatedCustom[cleanFieldName] !== undefined) {
      alert('Bu alan zaten mevcut!');
      return;
    }
    updatedCustom[cleanFieldName] = '';
    onUpdateSong(activeSong.id, { customFields: updatedCustom });
    setNewFieldName('');
    setShowAddFieldForm(false);
  };

  const handleDeleteCustomField = (fieldName: string) => {
    const updatedCustom = { ...(activeSong.customFields || {}) };
    delete updatedCustom[fieldName];
    onUpdateSong(activeSong.id, { customFields: updatedCustom });
  };

  // Helper styles for translucent cards
  const inputStyle = `w-full px-3 py-1.5 text-xs bg-black/25 focus:bg-black/45 border text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
    activeTheme === 'geometric' 
      ? 'border-[#333] focus:border-amber-500/50 rounded' 
      : 'border-slate-700/60 focus:ring-1 focus:ring-blue-500 rounded-lg'
  }`;

  return (
    <div id="right-panel-metadata" className="h-[calc(100vh-140px)] overflow-y-auto pr-1">
      <div className={`flex items-center gap-2 mb-4 pb-2 border-b ${
        activeTheme === 'geometric' ? 'border-[#2A2A2A]' : 'border-slate-800'
      }`}>
        <Tag size={16} className={activeTheme === 'geometric' ? 'text-amber-500' : 'text-blue-400'} />
        <h3 className="text-sm font-semibold text-slate-300">Şarkı Bilgileri</h3>
      </div>

      <div className="space-y-4">
        {/* Dynamic Status Tag & Set List Row */}
        <div className={`grid grid-cols-2 gap-2 p-2.5 bg-black/15 border text-xs mb-2 ${
          activeTheme === 'geometric' ? 'border-[#2A2A2A] rounded' : 'border-slate-800/80 rounded-xl'
        }`}>
          {/* Status Tag Select */}
          <div>
            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1 tracking-wider">Durum Etiketi</label>
            <select
              value={activeSong.statusTag || 'aktif'}
              onChange={(e) => handleChange('statusTag', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800/60 py-1.5 px-2 rounded-lg text-[11px] focus:outline-none focus:border-amber-500/40 text-slate-200 cursor-pointer"
            >
              <option value="aktif">✓ Aktif</option>
              <option value="favori">★ Favori</option>
              <option value="arsiv">📦 Arşiv</option>
              <option value="silinmis">🗑 Silinmiş</option>
              <option value="sahne">🎤 Sahnede Açık</option>
              <option value="yeni">🆕 Yeni Eklendi</option>
            </select>
          </div>

          {/* Set List Toggle Button */}
          <div>
            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1 tracking-wider">Set Listesi (Akış)</label>
            <button
              onClick={() => onToggleSetListSong && onToggleSetListSong(activeSong.id)}
              className={`w-full py-1.5 px-2 text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer border ${
                setListSongIds.includes(activeSong.id)
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/25 rounded hover:bg-amber-500/20'
                  : 'bg-slate-900/30 text-slate-400 border-slate-800/60 rounded hover:bg-slate-900/60 hover:text-slate-200'
              }`}
            >
              <ListMusic size={12} />
              <span>{setListSongIds.includes(activeSong.id) ? 'Sette Dahil' : 'Sette Değil'}</span>
            </button>
          </div>
        </div>

        {/* Basic Fields */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Şarkı Adı</label>
          <input
            type="text"
            className={inputStyle}
            value={activeSong.title || ''}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Örn: Duydum ki Unutmuşsun"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Sanatçı</label>
          <input
            type="text"
            className={inputStyle}
            value={activeSong.artist || ''}
            onChange={(e) => handleChange('artist', e.target.value)}
            placeholder="Örn: Zeki Müren"
          />
        </div>

        {/* Technical specs in 2 cols */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Makam</label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.makam || ''}
              onChange={(e) => handleChange('makam', e.target.value)}
              placeholder="Örn: Nihavend"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Karar / Ton</label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.key || ''}
              onChange={(e) => handleChange('key', e.target.value)}
              placeholder="Örn: Rast"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
              <Activity size={10} className={activeTheme === 'geometric' ? 'text-amber-500' : 'text-blue-400'} /> Tempo (BPM)
            </label>
            <input
              type="number"
              className={inputStyle}
              value={activeSong.tempo || ''}
              min="30"
              max="300"
              onChange={(e) => handleChange('tempo', parseInt(e.target.value) || 0)}
              placeholder="Örn: 95"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
              <Clock size={10} className={activeTheme === 'geometric' ? 'text-amber-500' : 'text-blue-400'} /> Süre
            </label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.duration || ''}
              onChange={(e) => handleChange('duration', e.target.value)}
              placeholder="Örn: 04:15"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Tür</label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.genre || ''}
              onChange={(e) => handleChange('genre', e.target.value)}
              placeholder="Örn: Klasik"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Tarz</label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.style || ''}
              onChange={(e) => handleChange('style', e.target.value)}
              placeholder="Örn: Ağır Aksak"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
              <Volume2 size={10} className={activeTheme === 'geometric' ? 'text-amber-500' : 'text-blue-400'} /> Ritim
            </label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.rhythm || ''}
              onChange={(e) => handleChange('rhythm', e.target.value)}
              placeholder="Örn: Düyek 4/4"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
              <Calendar size={10} className={activeTheme === 'geometric' ? 'text-amber-500' : 'text-blue-400'} /> Yıl
            </label>
            <input
              type="text"
              className={inputStyle}
              value={activeSong.year || ''}
              onChange={(e) => handleChange('year', e.target.value)}
              placeholder="Örn: 1982"
            />
          </div>
        </div>

        {/* Notes area */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
            <AlignLeft size={10} className={activeTheme === 'geometric' ? 'text-amber-500' : 'text-blue-400'} /> Özel Sahne Notları
          </label>
          <textarea
            className={`${inputStyle} h-20 resize-none`}
            value={activeSong.notes || ''}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Giriş solosu, nakaratta seyirci katılımı vb..."
          />
        </div>

        {/* Dynamic Custom Fields */}
        <div className={`pt-2 border-t ${
          activeTheme === 'geometric' ? 'border-[#2A2A2A]' : 'border-slate-800'
        }`}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">Ekstra Alanlar</span>
            <button
              onClick={() => setShowAddFieldForm(!showAddFieldForm)}
              className={`p-1 transition-colors ${
                activeTheme === 'geometric'
                  ? 'bg-[#1E1E1E] border border-[#2A2A2A] text-slate-350 hover:text-amber-500 rounded'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded'
              }`}
              title="Yeni Alan Ekle"
              id="btn-add-custom-field-trigger"
            >
              <Plus size={12} />
            </button>
          </div>

          {showAddFieldForm && (
            <form onSubmit={handleAddCustomField} className={`flex gap-1 mb-3 p-2 border ${
              activeTheme === 'geometric' ? 'bg-[#1E1E1E] border-[#2A2A2A] rounded' : 'bg-slate-900 border-slate-700/50 rounded-lg'
            }`}>
              <input
                type="text"
                placeholder="Alan adı (Örn: Solist)"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                autoFocus
                className={`w-full text-xs text-white placeholder-slate-500 focus:outline-none px-2 py-1 ${
                  activeTheme === 'geometric' ? 'bg-black border border-[#333] rounded' : 'bg-slate-900 border border-slate-700 rounded'
                }`}
              />
              <button
                type="submit"
                className={`px-2.5 py-1 text-xs font-semibold ${
                  activeTheme === 'geometric'
                    ? 'bg-amber-500 text-black hover:bg-amber-400 rounded'
                    : 'bg-blue-600 hover:bg-blue-500 text-white rounded'
                }`}
                id="btn-confirm-add-custom-field"
              >
                Ekle
              </button>
            </form>
          )}

          {activeSong.customFields && Object.keys(activeSong.customFields).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(activeSong.customFields).map(([fieldName, fieldValue]) => (
                <div key={fieldName} className="group relative">
                  <div className="flex justify-between items-center mb-0.5 pr-6">
                    <span className="text-[10px] text-slate-400 font-medium">{fieldName}</span>
                    <button
                      onClick={() => handleDeleteCustomField(fieldName)}
                      className="absolute right-0 top-1 p-0.5 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                  <input
                    type="text"
                    className={inputStyle}
                    value={fieldValue || ''}
                    onChange={(e) => handleCustomFieldChange(fieldName, e.target.value)}
                    placeholder={`${fieldName} detay girin...`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-slate-500 italic">Ekstra özelleştirilmiş alan bulunmuyor.</p>
          )}
        </div>
      </div>
    </div>
  );
}
