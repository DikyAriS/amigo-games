import React from 'react';

interface TabletFrameProps {
  children: React.ReactNode;
}

export const TabletFrame: React.FC<TabletFrameProps> = ({ children }) => {
  return (
    <div className="tablet-container">
      {/* Green Cartoon Tablet Bezel matching image.png */}
      <div className="tablet-bezel">
        {/* Left Side Hardware Details (Camera hole, speaker slot) */}
        <div className="tablet-hardware-left">
          <div className="tablet-sensor-dot" />
          <div className="tablet-camera-lens" title="Webcam Sensor" />
          <div className="tablet-speaker-pill" />
        </div>

        {/* 16:9 Inner Screen Glass */}
        <div className="tablet-screen">
          {children}
        </div>
      </div>
    </div>
  );
};
