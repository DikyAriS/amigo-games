import React from 'react';
import { Crosshair, RotateCcw, Sliders } from 'lucide-react';
import { ControllerSettings } from './controllerCore';

interface ControllerCalibrationControlsProps {
  settings: ControllerSettings;
  isHandDetected: boolean;
  nearCameraEdge?: boolean;
  onChangeReachGain: (reachGain: number) => void;
  onChangePinchSensitivity?: (pinchSensitivity: number) => void;
  onCalibrateCenter: () => void;
  onResetDefaults: () => void;
  showPinchSlider?: boolean;
  compact?: boolean;
}

export const ControllerCalibrationControls: React.FC<ControllerCalibrationControlsProps> = ({
  settings,
  isHandDetected,
  nearCameraEdge = false,
  onChangeReachGain,
  onChangePinchSensitivity,
  onCalibrateCenter,
  onResetDefaults,
  showPinchSlider = false,
  compact = false,
}) => {
  return (
    <div
      style={{
        background: '#f8fafc',
        border: '2px solid #cbd5e1',
        borderRadius: 14,
        padding: compact ? '8px 10px' : '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 8 : 10,
        textAlign: 'left',
      }}
    >
      {/* Reach Gain Slider */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.78rem',
            fontWeight: 900,
            color: '#1e293b',
            marginBottom: 4,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Sliders size={14} color="#0284c7" />
            <span>Jangkauan Gerak Tangan</span>
          </span>
          <span style={{ color: '#0369a1' }}>{settings.reachGain.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min="1.0"
          max="2.4"
          step="0.05"
          aria-label="Jangkauan Gerak Tangan"
          value={settings.reachGain}
          onChange={(e) => onChangeReachGain(parseFloat(e.target.value))}
          style={{ width: '100%', cursor: 'pointer', accentColor: '#0284c7' }}
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.68rem',
            fontWeight: 700,
            color: '#64748b',
          }}
        >
          <span>1.0x (Gerak Lebar)</span>
          <span>1.75x (Nyaman)</span>
          <span>2.4x (Ringkas)</span>
        </div>
      </div>

      {/* Optional Pinch Sensitivity Slider */}
      {showPinchSlider && onChangePinchSensitivity && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.78rem',
              fontWeight: 900,
              color: '#1e293b',
              marginBottom: 4,
            }}
          >
            <span>Sensitivitas Cubitan (Pinch)</span>
            <span style={{ color: '#0369a1' }}>{Math.round(settings.pinchSensitivity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.7"
            max="1.5"
            step="0.05"
            aria-label="Sensitivitas Pinch"
            value={settings.pinchSensitivity}
            onChange={(e) => onChangePinchSensitivity(parseFloat(e.target.value))}
            style={{ width: '100%', cursor: 'pointer', accentColor: '#d97706' }}
          />
        </div>
      )}

      {/* Quick Center & Reset */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          onClick={onCalibrateCenter}
          disabled={!isHandDetected}
          title={
            isHandDetected
              ? 'Jadikan posisi tangan sekarang sebagai pusat area nyaman'
              : 'Arahkan tangan ke kamera terlebih dahulu'
          }
          style={{
            flex: '1 1 160px',
            background: isHandDetected ? '#e0f2fe' : '#e2e8f0',
            color: isHandDetected ? '#0c4a6e' : '#64748b',
            border: '2px solid #0f172a',
            borderRadius: 10,
            padding: '6px 10px',
            fontSize: '0.76rem',
            fontWeight: 900,
            cursor: isHandDetected ? 'pointer' : 'not-allowed',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <Crosshair size={14} />
          <span>Pusatkan ke Posisi Tangan</span>
        </button>

        <button
          type="button"
          onClick={onResetDefaults}
          title="Kembalikan pengaturan controller standar"
          style={{
            background: '#ffffff',
            color: '#334155',
            border: '2px solid #94a3b8',
            borderRadius: 10,
            padding: '6px 10px',
            fontSize: '0.76rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <RotateCcw size={13} />
          <span>Reset</span>
        </button>
      </div>

      <div
        style={{
          fontSize: '0.71rem',
          fontWeight: 800,
          color: nearCameraEdge ? '#b45309' : '#475569',
          lineHeight: 1.35,
        }}
      >
        {nearCameraEdge
          ? '⚠️ Tangan mendekati tepi kamera — geser sedikit ke tengah kotak biru.'
          : '💡 Gerakkan tangan di dalam kotak biru untuk menjangkau seluruh sudut layar tanpa keluar kamera.'}
      </div>
    </div>
  );
};
