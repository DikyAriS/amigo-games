export class HandCursorRenderer {
  public static drawCartoonHandCursor(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isPinching: boolean,
    pinchStrength: number,
    timeMs: number
  ) {
    ctx.save();
    ctx.translate(x, y);

    // Subtle breathing / floating motion
    const floatY = Math.sin(timeMs * 0.005) * 2;
    ctx.translate(0, floatY);

    // 1. Pinch Glow / Burst Indicator when pinching
    if (pinchStrength > 0.05) {
      this.drawPinchEffect(ctx, 0, 0, pinchStrength, timeMs);
    }

    // Scale of the cartoon glove
    const scale = 0.85;
    ctx.scale(scale, scale);

    // 2. Draw Classic White Cartoon Glove (pointing hand)
    // Offset so index finger tip sits exactly at (0, 0)
    ctx.translate(0, 0);

    // Shadow underneath hand
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;

    this.renderGloveBody(ctx, isPinching, pinchStrength);
    ctx.restore();

    ctx.restore();
  }

  private static renderGloveBody(
    ctx: CanvasRenderingContext2D,
    isPinching: boolean,
    pinchStrength: number
  ) {
    ctx.save();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#1e293b';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Palm / Back of hand
    ctx.fillStyle = '#ffffff';

    // 1. Pointing Index Finger (tip at 0, 0)
    ctx.beginPath();
    ctx.moveTo(0, 0); // Fingertip
    ctx.quadraticCurveTo(10, 4, 18, 18);
    ctx.lineTo(26, 32);
    ctx.lineTo(12, 38);
    ctx.lineTo(2, 22);
    ctx.quadraticCurveTo(-6, 8, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Thumb: if pinching, thumb tip touches index finger tip (0, 0)
    // If open, thumb is spread to the right/lower
    const thumbTargetX = isPinching ? 2 : 18;
    const thumbTargetY = isPinching ? 8 : 28;

    ctx.beginPath();
    ctx.moveTo(16, 26);
    ctx.quadraticCurveTo(28 - pinchStrength * 10, 20, thumbTargetX + 16, thumbTargetY + 4);
    ctx.quadraticCurveTo(thumbTargetX + 8, thumbTargetY - 4, thumbTargetX, thumbTargetY);
    ctx.quadraticCurveTo(8, 22, 14, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Middle, Ring, Pinky curled fingers (forming fist)
    ctx.beginPath();
    ctx.moveTo(26, 32);
    // Middle finger knuckle
    ctx.quadraticCurveTo(46, 30, 48, 44);
    // Ring finger knuckle
    ctx.quadraticCurveTo(50, 56, 46, 64);
    // Pinky knuckle
    ctx.quadraticCurveTo(40, 74, 26, 72);
    // Wrist connection
    ctx.lineTo(16, 68);
    ctx.lineTo(12, 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Three classic black dart creases on back of glove
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#334155';
    // Dart 1
    ctx.beginPath();
    ctx.moveTo(24, 46);
    ctx.lineTo(36, 44);
    ctx.stroke();
    // Dart 2
    ctx.beginPath();
    ctx.moveTo(22, 54);
    ctx.lineTo(36, 54);
    ctx.stroke();
    // Dart 3
    ctx.beginPath();
    ctx.moveTo(20, 62);
    ctx.lineTo(32, 64);
    ctx.stroke();

    // 5. Glove Cuff at wrist
    ctx.fillStyle = '#f1f5f9';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(4, 66, 30, 14, 6);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // Draw golden sparkling pulse on pinch
  private static drawPinchEffect(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    strength: number,
    timeMs: number
  ) {
    ctx.save();
    const ringRadius = 16 + strength * 22;
    const ringAlpha = 0.5 + strength * 0.5;

    // Glowing outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 215, 0, ${ringAlpha})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Sparkle star at pinch point
    const rot = (timeMs * 0.008) % (Math.PI * 2);
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ringRadius * 0.8, 0);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.restore();
  }
}
