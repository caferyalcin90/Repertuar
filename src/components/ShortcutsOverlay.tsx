import { Keyboard, X } from 'lucide-react';

interface ShortcutsOverlayProps {
  onClose: () => void;
}

export default function ShortcutsOverlay({ onClose }: ShortcutsOverlayProps) {
  const list = [
    { keys: ['Ctrl', 'F'], desc: 'Genel arama çubuğunu hemen odaklar' },
    { keys: ['Ctrl', 'S'], desc: 'Durumu elle kaydeder (Zaten otomatik kaydolur)' },
    { keys: ['Space'], desc: 'Otomatik kaydırmayı (Teleprompteri) başlatır / durdurur' },
    { keys: ['Enter'], desc: 'Düzenle moduna geçiş yapar / kaydeder (Şarkı adı, kategori)' },
    { keys: ['Esc'], desc: 'Modalları kapatır, Tam Ekran veya Sahne Modundan çıkar' },
    { keys: ['Alt', 'H'], desc: 'Seçili şarkının okuma sayısını (sayaç) el ile artırır' },
    { keys: ['Alt', 'P'], desc: 'Hızlıca PDF/Tarayıcı Yazdırma ekranını açar' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" id="shortcuts-overlay-modal">
      <div className="relative w-full max-w-lg rounded-xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 p-6">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          id="btn-close-shortcuts"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2.5 mb-6">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Keyboard size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Klavye Kısayolları</h2>
            <p className="text-xs text-slate-400">Performansınızı hızlandırın</p>
          </div>
        </div>

        <div className="space-y-3.5">
          {list.map((item, index) => (
            <div key={index} className="flex justify-between items-center text-xs pb-1.5 border-b border-slate-800/60 last:border-0 last:pb-0">
              <span className="text-slate-300 font-medium">{item.desc}</span>
              <div className="flex gap-1.5">
                {item.keys.map((key) => (
                  <kbd 
                    key={key} 
                    className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-indigo-300 font-semibold font-mono shadow"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/80 text-center text-[10px] text-slate-500">
          Kısayollar sahnede saniyeler kazanmanızı sağlar.
        </div>
      </div>
    </div>
  );
}
