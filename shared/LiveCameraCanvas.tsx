import React, { useEffect, useRef } from 'react';
import {
  ActiveZoneBounds,
  Point2D,
  renderCameraPreviewCanvas,
} from './controllerCore';

export interface LiveCameraCanvasProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  hands?: ReadonlyArray<ReadonlyArray<Point2D>>;
  zone?: ActiveZoneBounds;
  smoothedCursor?: Point2D;
  isDetected?: boolean;
  isPinching?: boolean;
  nearEdge?: boolean;
  compact?: boolean;
  maxWidth?: number;
  showReticle?: boolean;
  active?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const LiveCameraCanvas: React.FC<LiveCameraCanvasProps> = ({
  videoRef,
  hands,
  zone,
  smoothedCursor,
  isDetected,
  isPinching,
  nearEdge,
  compact = false,
  maxWidth,
  showReticle = true,
  active = true,
  className,
  style,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const latestRef = useRef({
    hands,
    zone,
    smoothedCursor,
    isDetected,
    isPinching,
    nearEdge,
    compact,
    maxWidth,
    showReticle,
  });

  latestRef.current = {
    hands,
    zone,
    smoothedCursor,
    isDetected,
    isPinching,
    nearEdge,
    compact,
    maxWidth,
    showReticle,
  };

  useEffect(() => {
    if (!active) return;

    let animId = 0;
    const tick = () => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (canvas && video) {
        const opts = latestRef.current;
        renderCameraPreviewCanvas(canvas, video, {
          hands: opts.hands,
          zone: opts.zone,
          smoothedCursor: opts.smoothedCursor,
          isDetected: opts.isDetected,
          isPinching: opts.isPinching,
          nearEdge: opts.nearEdge,
          compact: opts.compact,
          maxWidth: opts.maxWidth,
          showReticle: opts.showReticle,
        });
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [active, videoRef]);

  return (
    <canvas
      ref={canvasRef}
      width={640}
      height={360}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        display: 'block',
        background: '#0f172a',
        ...style,
      }}
    />
  );
};
