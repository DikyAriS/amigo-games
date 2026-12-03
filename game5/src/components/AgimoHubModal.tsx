import React from 'react';
import { X, Play, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react';

interface AgimoHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentGameId?: string;
}

export const AGIMO_GAMES = [
  { id: 'game1', number: '1', title: 'AGIMO Pop-Learn', tag: 'Matematika & Huruf', icon: '🎈', color: '#38bdf8', url: 'http://127.0.0.1:5173', desc: 'Pecahkan balon angka & huruf dengan gesture pinch.' },
  { id: 'game2', number: '2', title: 'AGIMO Sort-Master', tag: 'Kategorisasi & Logika', icon: '🦖', color: '#4ade80', url: 'http://127.0.0.1:5174', desc: 'Pilah bentuk, hewan & tumbuhan ke monster lucu.' },
  { id: 'game3', number: '3', title: 'AGIMO Step-Hero', tag: 'Urutan & Pola', icon: '🐠', color: '#c084fc', url: 'http://127.0.0.1:5175', desc: 'Susun urutan huruf, angka & daur hidup kupu-kupu.' },
  { id: 'game4', number: '4', title: 'AGIMO Trace-Magic', tag: 'Pra-Menulis & Jiplak', icon: '🪄', color: '#fbbf24', url: 'http://127.0.0.1:5176', desc: 'Jiplak huruf, angka & bentuk di studio lukis kunang-kunang.' },
  { id: 'game5', number: '5', title: 'AGIMO Finger-Count', tag: 'Berhitung Jari 1–10', icon: '🖐️', color: '#fb7185', url: 'http://127.0.0.1:5177', desc: 'Angkat jari asli 1–10 untuk menghitung buah & penjumlahan.' },
  { id: 'game6', number: '6', title: 'AGIMO Match-Link', tag: 'Menjodohkan & Jam', icon: '🌈', color: '#60a5fa', url: 'http://127.0.0.1:5178', desc: 'Tarik kabel pelangi: jam analog, kosakata & panca indra.' },
  { id: 'game7', number: '7', title: 'AGIMO Balance-Quest', tag: 'Timbangan & Pecahan', icon: '⚖️', color: '#34d399', url: 'http://127.0.0.1:5179', desc: 'Seimbangkan timbangan, bandingkan < = > & pecahan kue.' },
  { id: 'game8', number: '8', title: 'AGIMO Sign-Hero', tag: 'Bahasa Isyarat Dasar', icon: '🤟', color: '#f472b6', url: 'http://127.0.0.1:5180', desc: 'Belajar isyarat angka, huruf & salam ramah inklusif.' },
];

export const AgimoHubModal: React.FC<AgimoHubModalProps> = ({
  isOpen,
  onClose,
  currentGameId = 'game4',
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 60,
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          background: '#fffdf7',
          border: '4px solid #1e293b',
          borderRadius: 28,
          padding: '22px 26px',
          width: '100%',
          maxWidth: 920,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 10px 0 #0f172a',
          color: '#0f172a',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          className="tactile-btn"
          aria-label="Tutup Menu AGIMO"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 40,
            height: 40,
            borderRadius: 12,
            border: '2.5px solid #0f172a',
            background: '#f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 3px 0 #0f172a',
          }}
        >
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#fef08a',
              border: '2px solid #0f172a',
              borderRadius: 999,
              padding: '4px 14px',
              fontSize: '0.78rem',
              fontWeight: 900,
              marginBottom: 6,
            }}
          >
            <Sparkles size={14} />
            <span>AGIMO MOTION-EDU SUITE</span>
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0f172a' }}>
            Ekosistem Game Edukasi AGIMO (1–8)
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
            gap: 12,
          }}
        >
          {AGIMO_GAMES.map((g) => {
            const isCurrent = g.id === currentGameId;
            return (
              <div
                key={g.id}
                style={{
                  background: isCurrent ? '#fefce8' : '#f8fafc',
                  border: isCurrent ? '3px solid #d97706' : '2.5px solid #1e293b',
                  borderRadius: 18,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: isCurrent ? '0 4px 0 #b45309' : '0 3px 0 #1e293b',
                  position: 'relative',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        background: g.color,
                        border: '2px solid #0f172a',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        flexShrink: 0,
                      }}
                    >
                      {g.icon}
                    </div>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 900,
                        color: isCurrent ? '#b45309' : '#64748b',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      {isCurrent && <CheckCircle2 size={13} />}
                      GAME {g.number}
                    </span>
                  </div>
                  <div style={{ fontWeight: 900, fontSize: '0.98rem', marginBottom: 2 }}>{g.title}</div>
                  <div style={{ fontWeight: 800, fontSize: '0.72rem', color: '#0369a1', marginBottom: 6 }}>{g.tag}</div>
                  <p style={{ fontSize: '0.76rem', color: '#475569', lineHeight: 1.35, marginBottom: 10 }}>{g.desc}</p>
                </div>

                <button
                  onClick={() => {
                    if (isCurrent) {
                      onClose();
                    } else if (window.parent !== window) {
                      window.parent.postMessage({ type: 'AGIMO_SWITCH_GAME', gameId: g.id }, window.location.origin);
                      onClose();
                    } else {
                      window.open(g.url, '_blank');
                    }
                  }}
                  className="tactile-btn"
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    borderRadius: 10,
                    border: '2px solid #0f172a',
                    background: isCurrent ? '#22c55e' : '#fef08a',
                    fontWeight: 900,
                    fontSize: '0.78rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    color: '#0f172a',
                  }}
                >
                  {isCurrent ? <Play size={13} fill="#0f172a" /> : <ExternalLink size={13} />}
                  <span>{isCurrent ? 'Sedang Dimainkan' : `Buka Game ${g.number}`}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
