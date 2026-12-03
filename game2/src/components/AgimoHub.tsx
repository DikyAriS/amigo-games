import React, { useState, useEffect } from 'react';
import { Sparkles, Play, Hand, Volume2, ShieldCheck, Camera, CheckCircle2, AlertTriangle } from 'lucide-react';
import { HandDetector } from '../vision/handDetector';

interface AgimoHubProps {
  onLaunchSortMaster: () => void;
  onLaunchPopLearn: () => void;
}

export const AgimoHub: React.FC<AgimoHubProps> = ({
  onLaunchSortMaster,
  onLaunchPopLearn,
}) => {
  const [cameraState, setCameraState] = useState<'granted' | 'prompt' | 'denied' | 'checking' | 'unknown'>('checking');

  useEffect(() => {
    HandDetector.checkPermission().then((res) => {
      if (res === 'granted' || res === 'prompt' || res === 'denied') {
        setCameraState(res);
      } else {
        setCameraState('unknown');
      }
    });
  }, []);

  const handleQuickRequestCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Browser ini tidak mendukung navigator.mediaDevices.getUserMedia. Akses via http://localhost atau http://127.0.0.1.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      stream.getTracks().forEach((track) => track.stop());
      setCameraState('granted');
    } catch (err: unknown) {
      console.warn('Camera request rejected or error:', err);
      setCameraState('denied');
    }
  };
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        maxWidth: '1280px',
        maxHeight: '720px',
        aspectRatio: '16 / 9',
        background: 'linear-gradient(135deg, #e6fcf5 0%, #e7f5ff 50%, #fff4e6 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 48px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 12px 48px rgba(0, 0, 0, 0.4)',
        borderRadius: '24px',
        border: '6px solid #ffffff',
      }}
    >
      {/* Decorative background clouds / organic blobs */}
      <div
        style={{
          position: 'absolute',
          top: '-60px',
          left: '-40px',
          width: '240px',
          height: '240px',
          borderRadius: '50%',
          background: 'rgba(56, 217, 169, 0.15)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-80px',
          right: '-50px',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'rgba(51, 154, 240, 0.12)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Header */}
      <div style={{ textAlign: 'center', marginBottom: '28px', zIndex: 2 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.9)', padding: '6px 18px', borderRadius: '20px', border: '2px solid #bbf0db', marginBottom: '10px' }}>
          <Hand size={18} color="#0ca678" />
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#0ca678', textTransform: 'uppercase', letterSpacing: '1px' }}>
            AGIMO Motion-Edu Suite • Kontrol Webcam Bebas Sentuh
          </span>
        </div>

        <h1
          style={{
            fontSize: '44px',
            fontWeight: 900,
            color: '#1971c2',
            textShadow: '0 3px 0 #a5d8ff',
            letterSpacing: '0.5px',
            marginBottom: '6px',
          }}
        >
          PILIH GAME AGIMO
        </h1>
        <p style={{ fontSize: '17px', fontWeight: 700, color: '#475569' }}>
          Belajar interaktif menyenangkan untuk anak SD menggunakan kecerdasan buatan pelacak gerakan tangan
        </p>
      </div>

      {/* Game Selection Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '28px',
          width: '100%',
          maxWidth: '960px',
          zIndex: 2,
        }}
      >
        {/* Game 2: Sort-Master (Featured New Game) */}
        <div
          onClick={onLaunchSortMaster}
          style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #f4fbf8 100%)',
            border: '4px solid #63e6be',
            borderRadius: '24px',
            padding: '28px 24px',
            boxShadow: '0 12px 32px rgba(56, 217, 169, 0.22)',
            cursor: 'pointer',
            transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)';
            e.currentTarget.style.borderColor = '#20c997';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'none';
            e.currentTarget.style.borderColor = '#63e6be';
          }}
        >
          {/* New Badge */}
          <div
            style={{
              position: 'absolute',
              top: '-14px',
              right: '24px',
              background: 'linear-gradient(90deg, #fa5252 0%, #ff8787 100%)',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 900,
              padding: '4px 14px',
              borderRadius: '14px',
              boxShadow: '0 4px 10px rgba(250, 82, 82, 0.35)',
              border: '2px solid #ffffff',
            }}
          >
            ⭐ GAME TERBARU
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <span style={{ fontSize: '48px' }}>🦖</span>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#1864ab' }}>
                  AGIMO Sort-Master
                </h2>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#0ca678' }}>
                  Pilah & Kelompokkan (Drag & Drop)
                </span>
              </div>
            </div>

            <p style={{ fontSize: '14px', fontWeight: 600, color: '#475569', lineHeight: 1.5, marginBottom: '16px' }}>
              Pilah objek akademis dan suapi monster kartun yang lapar! Latih klasifikasi bentuk, flora, fauna, dan benda hidup/mati.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#2b8a3e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓</span> Kontrol pinch tangan alami untuk memegang & menggeser objek
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#2b8a3e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓</span> Karakter monster interaktif yang bereaksi mengunyah objek
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#2b8a3e', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓</span> Suara narasi Text-to-Speech bahasa Indonesia
              </div>
            </div>
          </div>

          <button
            className="sm-btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '18px' }}
          >
            <Play size={20} fill="#ffffff" />
            <span>Mainkan Sort-Master</span>
            <Sparkles size={18} />
          </button>
        </div>

        {/* Game 1: Pop-Learn */}
        <div
          onClick={onLaunchPopLearn}
          style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #f8faff 100%)',
            border: '4px solid #a5d8ff',
            borderRadius: '24px',
            padding: '28px 24px',
            boxShadow: '0 12px 32px rgba(51, 154, 240, 0.16)',
            cursor: 'pointer',
            transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)';
            e.currentTarget.style.borderColor = '#339af0';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'none';
            e.currentTarget.style.borderColor = '#a5d8ff';
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
              <span style={{ fontSize: '48px' }}>🎈</span>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#1864ab' }}>
                  AGIMO Pop-Learn
                </h2>
                <span style={{ fontSize: '13px', fontWeight: 800, color: '#339af0' }}>
                  Pecahkan Balon (Math & Alfabet)
                </span>
              </div>
            </div>

            <p style={{ fontSize: '14px', fontWeight: 600, color: '#475569', lineHeight: 1.5, marginBottom: '16px' }}>
              Pecahkan balon jawaban yang benar dengan sarung tangan kartun! Latih penjumlahan, pengurangan, dan pengenalan huruf alfabet.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#1971c2', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓</span> Balon melayang realistis dengan fisika tali & ayunan
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#1971c2', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓</span> Kuis matematika 0-10 & huruf alfabet lengkap A-Z
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#1971c2', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓</span> Suara letusan balon sintetis Web Audio API
              </div>
            </div>
          </div>

          <button
            className="sm-btn-secondary"
            style={{ width: '100%', padding: '12px', fontSize: '18px', justifyContent: 'center' }}
          >
            <Play size={20} fill="#ffffff" />
            <span>Mainkan Pop-Learn</span>
          </button>
        </div>
      </div>

      {/* Footer system info */}
      <div
        style={{
          marginTop: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          fontSize: '12px',
          fontWeight: 700,
          color: '#64748b',
          zIndex: 2,
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={16} color="#40c057" /> MediaPipe Offline
        </span>
        <span>•</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Volume2 size={16} color="#339af0" /> Web Audio
        </span>
        <span>•</span>

        {/* Camera Permission Quick Status */}
        {cameraState === 'granted' ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2b8a3e', background: '#e6fcf5', padding: '3px 10px', borderRadius: '12px', border: '1px solid #b2f2bb' }}>
            <CheckCircle2 size={15} color="#40c057" /> Izin Kamera Aktif
          </span>
        ) : cameraState === 'denied' ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#c92a2a', background: '#fff5f5', padding: '3px 10px', borderRadius: '12px', border: '1px solid #ffc9c9' }}>
            <AlertTriangle size={15} color="#fa5252" /> Izin Kamera Ditolak (Klik Gembok URL)
          </span>
        ) : (
          <button
            onClick={handleQuickRequestCamera}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#e7f5ff',
              color: '#1971c2',
              border: '1px solid #a5d8ff',
              padding: '4px 12px',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 800,
              fontSize: '12px',
            }}
            title="Klik untuk meminta izin webcam di browser"
          >
            <Camera size={15} color="#228be6" />
            <span>Aktifkan / Cek Izin Kamera</span>
          </button>
        )}
      </div>
    </div>
  );
};
