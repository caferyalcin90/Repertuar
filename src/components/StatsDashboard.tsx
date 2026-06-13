import { Category, Song } from '../types';
import { BarChart3, PieChart, Sparkles, X, Award, Flame, Disc, Heart } from 'lucide-react';

interface StatsDashboardProps {
  songs: Record<string, Song>;
  categories: Category[];
  onClose: () => void;
}

export default function StatsDashboard({ songs, categories, onClose }: StatsDashboardProps) {
  const songsList = Object.values(songs);
  const totalSongs = songsList.length;
  const totalCategories = categories.length;
  
  // Favorites
  const totalFavorites = songsList.filter(s => s.isFavorite).length;
  
  // Average rating
  const avgRating = totalSongs > 0 
    ? (songsList.reduce((sum, s) => sum + s.rating, 0) / totalSongs).toFixed(1)
    : '0';

  // Artist distribution
  const artistCountMap: Record<string, number> = {};
  songsList.forEach(s => {
    const artist = s.artist.trim() || 'Bilinmeyen Sanatçı';
    artistCountMap[artist] = (artistCountMap[artist] || 0) + 1;
  });
  const totalArtists = Object.keys(artistCountMap).length;
  const topArtists = Object.entries(artistCountMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Genre distribution
  const genreCountMap: Record<string, number> = {};
  songsList.forEach(s => {
    const genre = s.genre.trim() || 'Belirtilmemiş';
    genreCountMap[genre] = (genreCountMap[genre] || 0) + 1;
  });

  // Most played song
  const highestUsageSong = [...songsList].sort((a, b) => b.usageCount - a.usageCount)[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" id="stats-dashboard-modal">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl text-slate-100 p-6 md:p-8">
        
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          id="btn-close-stats"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-600/10 text-blue-400 rounded-xl">
            <BarChart3 size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Repertuar İstatistikleri</h2>
            <p className="text-sm text-slate-400">Aktif repertuarınızın genel analiz ve istatistikleri</p>
          </div>
        </div>

        {/* Counter cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-800/50 border border-slate-700/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Disc size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Toplam Şarkı</p>
              <h3 className="text-2xl font-bold text-emerald-400">{totalSongs}</h3>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-pink-500/10 text-pink-400 rounded-lg">
              <Heart size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Favori Şarkı</p>
              <h3 className="text-2xl font-bold text-pink-400">{totalFavorites}</h3>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-lg">
              <Award size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium font-mono">Ortalama Puan</p>
              <h3 className="text-2xl font-bold text-amber-400 font-mono">⭐ {avgRating}</h3>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700/60 p-4 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg">
              <Sparkles size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Kategori Sayısı</p>
              <h3 className="text-2xl font-bold text-purple-400">{totalCategories}</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top category / Genere Distribution */}
          <div className="bg-slate-800/30 border border-slate-700/40 p-5 rounded-xl">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-4 pb-2 border-b border-slate-700/40">
              <PieChart size={16} /> Tür / Tarz Dağılımı
            </h4>
            <div className="space-y-3">
              {Object.keys(genreCountMap).length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4">Veri bulunmuyor</p>
              ) : (
                Object.entries(genreCountMap).map(([genre, count]) => {
                  const pct = Math.round((count / totalSongs) * 100);
                  return (
                    <div key={genre} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>{genre}</span>
                        <span className="text-slate-400 font-semibold">{count} şarkı (%{pct})</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Top Artists or Most Used Song */}
          <div className="bg-slate-800/30 border border-slate-700/40 p-5 rounded-xl flex flex-col justify-between">
            <div>
              <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-4 pb-2 border-b border-slate-700/40">
                <Flame size={16} /> En Popüler Sanatçılar
              </h4>
              <div className="space-y-3">
                {topArtists.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-4 font-mono">Henüz veri yok</p>
                ) : (
                  topArtists.map(([artist, count], i) => (
                    <div key={artist} className="flex justify-between items-center text-xs pb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 flex items-center justify-center rounded bg-slate-700 text-[10px] text-slate-300 font-bold">{i + 1}</span>
                        <span className="text-slate-200 font-medium">{artist}</span>
                      </div>
                      <span className="text-slate-400 font-mono font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">{count} Şarkı</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {highestUsageSong && (
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold">En Çok Söylenen Şarkı</p>
                  <p className="text-sm font-semibold text-slate-100 mt-1">{highestUsageSong.title}</p>
                  <p className="text-xs text-slate-400">{highestUsageSong.artist}</p>
                </div>
                <div className="bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-500/20 text-center font-mono">
                  <div className="text-lg font-bold">{highestUsageSong.usageCount}</div>
                  <div className="text-[9px] uppercase tracking-wider">Okuma</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-8 pt-4 border-t border-slate-700/60 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
          <span>Sanatçı Repertuar Yönetimi v1.0.0</span>
          <span>Sahne performanslarını kolaylaştırmak için tasarlandı.</span>
        </div>

      </div>
    </div>
  );
}
