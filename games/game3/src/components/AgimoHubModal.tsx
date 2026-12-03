import React from 'react';
import { X, Play, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react';

interface AgimoHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AgimoHubModal: React.FC<AgimoHubModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const games = [
    {
      id: 'pop_learn',
      number: '1',
      title: 'AGIMO Pop-Learn',
      theme: 'Musim Dingin & Balon Salju 🎈',
      description: 'Pecahkan balon matematika dan huruf dengan gesture jepit (pinch) sarung tangan kartun.',
      tag: 'Matematika & Huruf',
      color: '#38bdf8',
      accentColor: '#0284c7',
      icon: '🎈',
      isCurrent: false,
      url: 'http://localhost:5173',
      actionText: 'Buka Pop-Learn',
    },
    {
      id: 'sort_master',
      number: '2',
      title: 'AGIMO Sort-Master',
      theme: 'Hutan & Monster Lucu 🦖',
      description: 'Pilah kategori bentuk geometri, hewan & tumbuhan ke mulut monster lucu.',
      tag: 'Kategorisasi & Logika',
      color: '#4ade80',
      accentColor: '#16a34a',
      icon: '🦖',
      isCurrent: false,
      url: 'http://localhost:5174',
      actionText: 'Buka Sort-Master',
    },
    {
      id: 'step_hero',
      number: '3',
      title: 'AGIMO Step-Hero',
      theme: 'Bawah Laut & Ikan Kartun 🐠',
      description: 'Susun urutan alfabet, angka, daur hidup kupu-kupu, dan pola berulang ke slot ikan putih.',
      tag: 'Sekuensial & Tahapan',
      color: '#c084fc',
      accentColor: '#9333ea',
      icon: '🐠',
      isCurrent: true,
      url: '#',
      actionText: 'Sedang Dimainkan',
    },
  ];

  const handleLaunchGame = (game: (typeof games)[0]) => {
    if (game.isCurrent) {
      onClose();
      return;
    }
    const idMap: Record<string, string> = {
      pop_learn: 'game1',
      sort_master: 'game2',
      step_hero: 'game3',
    };
    const mappedId = idMap[game.id];
    if (mappedId && window.parent !== window) {
      window.parent.postMessage({ type: 'AGIMO_SWITCH_GAME', gameId: mappedId }, window.location.origin);
      onClose();
    } else {
      window.open(game.url, '_blank');
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '4.5px solid #000000',
          borderRadius: 32,
          padding: '24px 32px',
          width: '100%',
          maxWidth: 780,
          boxShadow: '0 12px 0 #000000',
          color: '#0f172a',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: '#f1f5f9',
            border: '2.5px solid #000000',
            borderRadius: 14,
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 3px 0 #000000',
          }}
          title="Tutup Menu AGIMO"
        >
          <X size={20} strokeWidth={2.6} />
        </button>

        {/* Hub Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#fef08a',
              border: '2px solid #000000',
              borderRadius: 14,
              padding: '4px 14px',
              fontSize: '0.8rem',
              fontWeight: 900,
              marginBottom: 6,
            }}
          >
            <Sparkles size={14} />
            <span>AGIMO MOTION-EDU ECOSYSTEM</span>
          </div>
          <h2
            style={{
              fontSize: '2.2rem',
              fontWeight: 900,
              color: '#0284c7',
              margin: '0 0 4px 0',
              letterSpacing: '-0.02em',
            }}
          >
            PILIHAN GAME AGIMO
          </h2>
          <p style={{ fontSize: '0.92rem', color: '#64748b', margin: 0, fontWeight: 700 }}>
            Tiga game edukasi berbasis webcam hand-tracking untuk anak-anak
          </p>
        </div>

        {/* 3 Games Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
            marginBottom: 20,
          }}
        >
          {games.map((g) => (
            <div
              key={g.id}
              style={{
                background: g.isCurrent ? '#fdf4ff' : '#f8fafc',
                border: g.isCurrent ? '3px solid #9333ea' : '2.5px solid #000000',
                borderRadius: 22,
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: g.isCurrent ? '0 5px 0 #9333ea' : '0 4px 0 #000000',
                position: 'relative',
              }}
            >
              {g.isCurrent && (
                <div
                  style={{
                    position: 'absolute',
                    top: -10,
                    right: 12,
                    background: '#9333ea',
                    color: '#ffffff',
                    border: '1.5px solid #000000',
                    borderRadius: 8,
                    padding: '2px 8px',
                    fontSize: '0.68rem',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCircle2 size={12} />
                  <span>AKTIF</span>
                </div>
              )}

              <div>
                {/* Game Icon & Number */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: g.color,
                      border: '2px solid #000000',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem',
                      boxShadow: '0 2px 0 #000000',
                    }}
                  >
                    {g.icon}
                  </div>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 900,
                      color: '#64748b',
                    }}
                  >
                    GAME {g.number}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '1.15rem',
                    fontWeight: 900,
                    color: '#0f172a',
                    margin: '0 0 4px 0',
                  }}
                >
                  {g.title}
                </h3>

                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    color: g.accentColor,
                    marginBottom: 8,
                  }}
                >
                  {g.tag}
                </div>

                <p
                  style={{
                    fontSize: '0.8rem',
                    color: '#475569',
                    margin: '0 0 14px 0',
                    lineHeight: '1.35',
                  }}
                >
                  {g.description}
                </p>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleLaunchGame(g)}
                style={{
                  background: g.isCurrent ? '#22c55e' : '#fef08a',
                  color: '#000000',
                  border: '2px solid #000000',
                  borderRadius: 12,
                  padding: '8px 12px',
                  fontSize: '0.85rem',
                  fontWeight: 900,
                  cursor: 'pointer',
                  boxShadow: g.isCurrent ? '0 2px 0 #15803d' : '0 2px 0 #ca8a04',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  width: '100%',
                }}
              >
                {g.isCurrent ? (
                  <>
                    <Play size={14} fill="#000000" />
                    <span>Lanjut Main</span>
                  </>
                ) : (
                  <>
                    <ExternalLink size={14} />
                    <span>{g.actionText}</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div style={{ textAlign: 'center', fontSize: '0.82rem', color: '#64748b', fontWeight: 700 }}>
          💡 Tip: Semua game AGIMO dapat dimainkan bergantian menggunakan satu webcam yang sama!
        </div>
      </div>
    </div>
  );
};
