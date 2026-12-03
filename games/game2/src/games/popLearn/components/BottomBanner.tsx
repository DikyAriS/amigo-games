import React from 'react';
import { GameMode } from '../../../types/game';

interface BottomBannerProps {
  mode: GameMode;
}

export const BottomBanner: React.FC<BottomBannerProps> = ({ mode }) => {
  const bannerText = mode === 'letters'
    ? 'Learn Letters by Popping Balloons'
    : 'Learn Math by Popping Balloons';

  return (
    <div className="bottom-banner-bar">
      <div className="bottom-brand-badge">AGIMO Motion-Edu</div>
      <div className="bottom-banner-content">
        <span className="bottom-banner-text">{bannerText}</span>
      </div>
    </div>
  );
};
