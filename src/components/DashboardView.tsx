import React, { useMemo, useState } from 'react';
import {
  Camera,
  Gamepad2,
  MousePointer,
  Play,
  Search,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { GAMES_CATALOG } from '../data/gamesCatalog';
import { GameCatalogEntry, GameId, PortalCategory, PortalProgressMap } from '../types/portal';

interface DashboardViewProps {
  progress: PortalProgressMap;
  onLaunchGame: (gameId: GameId) => void;
}

const CATEGORY_TABS: Array<{ id: PortalCategory; label: string }> = [
  { id: 'all', label: 'Semua (8)' },
  { id: 'matematika', label: 'Matematika & Logika' },
  { id: 'bahasa', label: 'Bahasa & Menulis' },
  { id: 'sains', label: 'Sains & Pengetahuan' },
  { id: 'inklusif', label: 'Inklusif & Isyarat' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({ progress, onLaunchGame }) => {
  const [selectedCategory, setSelectedCategory] = useState<PortalCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const totals = useMemo(() => {
    let totalStars = 0;
    let totalCompletedLevels = 0;
    let playedGames = 0;
    for (const entry of GAMES_CATALOG) {
      const p = progress[entry.id];
      if (!p) continue;
      totalStars += p.stars;
      totalCompletedLevels += p.completedLevels;
      if (p.playedCount > 0 || p.completedLevels > 0) playedGames += 1;
    }
    return { totalStars, totalCompletedLevels, playedGames };
  }, [progress]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES_CATALOG.filter((game) => {
      const matchCat = selectedCategory === 'all' || game.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        game.title.toLowerCase().includes(q) ||
        game.subtitle.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q) ||
        game.categoryLabel.toLowerCase().includes(q) ||
        game.gestureLabel.toLowerCase().includes(q) ||
        game.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div style={{ minHeight: '100vh', padding: '24px 20px 42px' }}>
      <div style={{ maxWidth: 1220, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Hero Toybox Header */}
        <header
          style={{
            background: '#fef7e6',
            border: '3.5px solid #18181b',
            borderRadius: 28,
            padding: '22px 26px',
            boxShadow: '0 7px 0 #18181b',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, flex: '1 1 360px' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: 'linear-gradient(135deg, #fde047 0%, #fb923c 100%)',
                border: '3px solid #18181b',
                boxShadow: '0 4px 0 #18181b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                flexShrink: 0,
              }}
            >
              🖐️
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#dcfce7',
                  border: '2px solid #18181b',
                  borderRadius: 999,
                  padding: '3px 12px',
                  fontSize: '0.76rem',
                  fontWeight: 900,
                  marginBottom: 6,
                }}
              >
                <Sparkles size={13} />
                <span>Portal Terpadu AGIMO Motion-Edu</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', fontWeight: 800, lineHeight: 1.15 }}>
                Ruang Belajar Interaktif 8 Game
              </h1>
              <p style={{ color: '#52525b', fontWeight: 800, fontSize: '0.96rem', marginTop: 4 }}>
                Mainkan seluruh game edukasi gerakan tangan (Game 1–8) langsung dari satu website.
              </p>
            </div>
          </div>

          {/* Live Stats Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <StatPill icon={<Gamepad2 size={18} />} label="Total Game" value="8 Game" bg="#dbeafe" />
            <StatPill
              icon={<Star size={18} fill="#f59e0b" color="#18181b" />}
              label="Total Bintang"
              value={String(totals.totalStars)}
              bg="#fef08a"
            />
            <StatPill
              icon={<Trophy size={18} color="#059669" />}
              label="Level Tuntas"
              value={String(totals.totalCompletedLevels)}
              bg="#dcfce7"
            />
          </div>
        </header>

        {/* Filter & Search Bar */}
        <section
          aria-label="Filter dan Pencarian Game"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  data-filter-category={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  className="tactile-btn"
                  style={{
                    background: active ? '#18181b' : '#ffffff',
                    color: active ? '#fef08a' : '#18181b',
                    border: '2.5px solid #18181b',
                    borderRadius: 999,
                    padding: '8px 16px',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    boxShadow: active ? 'none' : '0 3px 0 #18181b',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ position: 'relative', minWidth: 250, flex: '0 1 310px' }}>
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: 13,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#71717a',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="portal-input"
              aria-label="Cari game atau materi"
              placeholder="Cari materi (jam, huruf, pecahan...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 36px 9px 38px',
                borderRadius: 14,
                border: '2.5px solid #18181b',
                background: '#ffffff',
                fontFamily: 'inherit',
                fontWeight: 800,
                fontSize: '0.9rem',
                color: '#18181b',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="tactile-btn"
                aria-label="Hapus pencarian"
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: '#f4f4f5',
                  borderRadius: 8,
                  width: 24,
                  height: 24,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </section>

        {/* 8-Game Grid */}
        {filteredGames.length === 0 ? (
          <div
            style={{
              background: '#ffffff',
              border: '3px solid #18181b',
              borderRadius: 24,
              padding: '42px 24px',
              textAlign: 'center',
              boxShadow: '0 5px 0 #18181b',
            }}
          >
            <div style={{ fontSize: '2.4rem', marginBottom: 8 }}>🔍</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>
              Game tidak ditemukan
            </h2>
            <p style={{ color: '#52525b', fontWeight: 700, marginBottom: 14 }}>
              Coba kata kunci lain atau tampilkan semua 8 game AGIMO.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="tactile-btn"
              style={{
                background: '#fde047',
                border: '2.5px solid #18181b',
                borderRadius: 12,
                padding: '8px 18px',
                fontWeight: 900,
                boxShadow: '0 3px 0 #18181b',
              }}
            >
              Tampilkan Semua Game
            </button>
          </div>
        ) : (
          <main
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(272px, 1fr))',
              gap: 18,
            }}
          >
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                summary={progress[game.id]}
                onLaunch={() => onLaunchGame(game.id)}
              />
            ))}
          </main>
        )}

        {/* Quick Classroom Guide Strip */}
        <footer
          style={{
            background: '#ffffff',
            border: '3px solid #18181b',
            borderRadius: 22,
            padding: '14px 20px',
            boxShadow: '0 4px 0 #18181b',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: '0.88rem' }}>
            <Camera size={18} color="#0284c7" />
            <span>Kamera Hand-Tracking bekerja offline langsung di browser (MediaPipe lokal).</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: '0.88rem' }}>
            <MousePointer size={18} color="#d97706" />
            <span>Tanpa webcam? Semua game mendukung Mode Mouse / Keyboard / Simulator Tangan.</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

const StatPill: React.FC<{ icon: React.ReactNode; label: string; value: string; bg: string }> = ({
  icon,
  label,
  value,
  bg,
}) => (
  <div
    style={{
      background: bg,
      border: '2.5px solid #18181b',
      borderRadius: 16,
      padding: '8px 14px',
      boxShadow: '0 3px 0 #18181b',
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      flexShrink: 0,
    }}
  >
    {icon}
    <div>
      <div style={{ fontSize: '0.68rem', fontWeight: 900, color: '#3f3f46' }}>{label}</div>
      <div className="tabular-nums font-display" style={{ fontSize: '1.05rem', fontWeight: 800 }}>
        {value}
      </div>
    </div>
  </div>
);

const GameCard: React.FC<{
  game: GameCatalogEntry;
  summary: PortalProgressMap[GameId];
  onLaunch: () => void;
}> = ({ game, summary, onLaunch }) => {
  return (
    <article
      className="game-card"
      style={{
        background: '#ffffff',
        border: '3px solid #18181b',
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: '0 6px 0 #18181b',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top World Banner */}
      <div>
        <div
          style={{
            background: game.bannerBg,
            borderBottom: '3px solid #18181b',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 15,
                background: '#ffffff',
                border: '2.5px solid #18181b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.7rem',
                flexShrink: 0,
              }}
            >
              {game.icon}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#18181b' }}>
                Game {game.number} • {game.ageLabel}
              </div>
              <div
                style={{
                  fontWeight: 900,
                  fontSize: '0.84rem',
                  color: '#18181b',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {game.subtitle}
              </div>
            </div>
          </div>

          <span
            style={{
              background: 'rgba(255,255,255,0.92)',
              border: '2px solid #18181b',
              borderRadius: 999,
              padding: '3px 9px',
              fontSize: '0.72rem',
              fontWeight: 900,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {game.gestureLabel}
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: '14px 16px 10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
            <h2 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#18181b' }}>{game.title}</h2>
          </div>
          <div style={{ fontSize: '0.78rem', fontWeight: 900, color: game.accent, marginBottom: 8 }}>
            {game.categoryLabel}
          </div>
          <p style={{ fontSize: '0.86rem', color: '#3f3f46', fontWeight: 700, lineHeight: 1.4, marginBottom: 12 }}>
            {game.description}
          </p>

          {/* Topic Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {game.topics.map((topic) => (
              <span
                key={topic}
                style={{
                  background: '#f4f4f5',
                  border: '1.5px solid #d4d4d8',
                  borderRadius: 999,
                  padding: '2px 9px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: '#27272a',
                }}
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer CTA + Progress */}
      <div
        style={{
          padding: '10px 16px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div className="tabular-nums" style={{ fontSize: '0.78rem', fontWeight: 900, color: '#52525b' }}>
          {summary.stars > 0 ? (
            <span style={{ color: '#b45309' }}>⭐ {summary.stars} • {summary.completedLevels} Tuntas</span>
          ) : summary.playedCount > 0 ? (
            <span style={{ color: '#0369a1' }}>Dimainkan {summary.playedCount}x</span>
          ) : (
            <span>Siap dimainkan</span>
          )}
        </div>

        <button
          data-launch-game={game.id}
          onClick={onLaunch}
          className="tactile-btn"
          style={{
            background: '#22c55e',
            color: '#0f172a',
            border: '2.5px solid #18181b',
            borderRadius: 13,
            padding: '8px 16px',
            fontWeight: 900,
            fontSize: '0.92rem',
            boxShadow: '0 3px 0 #15803d',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            flexShrink: 0,
          }}
        >
          <Play size={15} fill="#0f172a" />
          <span>Mainkan</span>
        </button>
      </div>
    </article>
  );
};
