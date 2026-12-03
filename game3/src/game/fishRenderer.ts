import { FishEntity, Slot, SvgIconType } from '../types/game';

export class FishRenderer {
  /**
   * Render a White Fish Target Slot
   */
  public static drawSlot(
    ctx: CanvasRenderingContext2D,
    slot: Slot,
    canvasWidth: number,
    canvasHeight: number,
    timeMs: number
  ) {
    const cx = slot.x * canvasWidth;
    let cy = slot.y * canvasHeight;
    const w = slot.width * canvasWidth;
    const h = slot.height * canvasHeight;

    // Apply shake animation if triggered by wrong drop
    if (slot.shakeTimer > 0) {
      const shakeProgress = slot.shakeTimer / 0.4;
      const shakeX = Math.sin(shakeProgress * Math.PI * 10) * 12 * shakeProgress;
      ctx.save();
      ctx.translate(shakeX, 0);
    } else {
      ctx.save();
    }

    ctx.translate(cx, cy);

    // Subtle gentle float for slots
    const slotFloat = Math.sin(timeMs * 0.003 + slot.index) * 2.5;
    ctx.translate(0, slotFloat);

    // Hover glow effect
    if (slot.isHovered && !slot.isFilled) {
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      this.drawFishPath(ctx, w * 0.52, h * 0.52);
      ctx.stroke();
      ctx.restore();
    }

    // Success celebrate aura
    if (slot.celebrateTimer > 0) {
      const p = slot.celebrateTimer / 0.6;
      ctx.save();
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 30 * p;
      ctx.strokeStyle = `rgba(250, 204, 21, ${p})`;
      ctx.lineWidth = 6;
      this.drawFishPath(ctx, w * 0.53, h * 0.53);
      ctx.stroke();
      ctx.restore();
    }

    // Base Fish Body (White with bold black outline)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Dorsal Fin (Top)
    this.drawDorsalFin(ctx, w * 0.5, h * 0.5, '#ffffff', '#000000');

    // 2. Tail Fin (Left / Back)
    this.drawTailFin(ctx, w * 0.5, h * 0.5, '#ffffff', '#000000');

    // 3. Main Oval Body
    this.drawFishBody(ctx, w * 0.5, h * 0.5, '#ffffff', '#000000');

    // 4. Smiling Face & Eye
    this.drawFace(ctx, w * 0.5, h * 0.5, true);

    // 5. Dotted Slot Number Hint inside if empty
    if (!slot.isFilled) {
      ctx.save();
      ctx.fillStyle = 'rgba(100, 116, 139, 0.45)';
      ctx.font = '800 24px "Fredoka", "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${slot.index + 1}`, -w * 0.08, 0);

      // Subtle dashed border inside slot to emphasize drop target
      ctx.beginPath();
      ctx.ellipse(-w * 0.08, 0, w * 0.24, h * 0.32, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Render a Draggable / Placed Purple Fish
   */
  public static drawFish(
    ctx: CanvasRenderingContext2D,
    fish: FishEntity,
    canvasWidth: number,
    canvasHeight: number,
    timeMs: number
  ) {
    const cx = fish.x * canvasWidth;
    const cy = fish.y * canvasHeight;
    const w = fish.width * canvasWidth * fish.scale;
    const h = fish.height * canvasHeight * fish.scale;

    ctx.save();
    ctx.translate(cx, cy);

    // Swimming motion (idle tail waggle and vertical oscillation)
    const swimAngle = Math.sin(timeMs * 0.005 + fish.swimOffset) * (fish.isGrabbed ? 0.04 : 0.02);
    const swimY = Math.sin(timeMs * 0.004 + fish.swimOffset) * (fish.isGrabbed ? 0 : 3.5);
    ctx.translate(0, swimY);
    ctx.rotate(fish.rotation + swimAngle);

    // Drop shadow when grabbed / lifted off seabed
    if (fish.isGrabbed) {
      ctx.save();
      ctx.translate(0, h * 0.55);
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.42, h * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 30, 60, 0.3)';
      ctx.filter = 'blur(6px)';
      ctx.fill();
      ctx.restore();
    }

    const bodyColor = fish.item.color || '#9b48af';
    const finColor = fish.item.finColor || '#732488';
    const strokeColor = '#000000';

    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Dorsal Fin (Top)
    this.drawDorsalFin(ctx, w * 0.5, h * 0.5, finColor, strokeColor);

    // 2. Tail Fin (Left / Back) with dynamic swim waggle
    const tailWag = Math.sin(timeMs * 0.008 + fish.swimOffset) * 0.08;
    ctx.save();
    ctx.translate(-w * 0.42, 0);
    ctx.rotate(tailWag);
    ctx.translate(w * 0.42, 0);
    this.drawTailFin(ctx, w * 0.5, h * 0.5, finColor, strokeColor);
    ctx.restore();

    // 3. Main Oval Body
    this.drawFishBody(ctx, w * 0.5, h * 0.5, bodyColor, strokeColor);

    // 4. Smiling Face & Eye
    this.drawFace(ctx, w * 0.5, h * 0.5, false, fish.isGrabbed || fish.isHovered);

    // 5. Letter / Content inside the purple body
    this.drawContent(ctx, fish, w, h);

    ctx.restore();
  }

  /**
   * Fish Body Path (Rounded oval facing right)
   */
  private static drawFishBody(
    ctx: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    fillColor: string,
    strokeColor: string
  ) {
    ctx.beginPath();
    // Offset slightly left so eye/mouth has room on the right
    ctx.ellipse(-rx * 0.12, 0, rx * 0.76, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    // Subtle 3D highlight on top-left edge
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(-rx * 0.16, -ry * 0.42, rx * 0.52, ry * 0.22, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fill();
    ctx.restore();
  }

  /**
   * Dorsal Fin (Top curved fin)
   */
  private static drawDorsalFin(
    ctx: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    fillColor: string,
    strokeColor: string
  ) {
    ctx.beginPath();
    ctx.moveTo(-rx * 0.42, -ry * 0.65);
    ctx.quadraticCurveTo(-rx * 0.05, -ry * 1.25, rx * 0.24, -ry * 0.68);
    ctx.quadraticCurveTo(0, -ry * 0.72, -rx * 0.42, -ry * 0.65);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  }

  /**
   * Tail Fin (Left scalloped lobes)
   */
  private static drawTailFin(
    ctx: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    fillColor: string,
    strokeColor: string
  ) {
    const tailBaseX = -rx * 0.78;
    const tailTipX = -rx * 1.28;

    ctx.beginPath();
    ctx.moveTo(tailBaseX, -ry * 0.18);
    // Upper lobe
    ctx.quadraticCurveTo(-rx * 0.95, -ry * 0.75, tailTipX, -ry * 0.55);
    // Upper curve to center notch
    ctx.quadraticCurveTo(-rx * 1.05, -ry * 0.08, -rx * 0.96, 0);
    // Lower curve from notch to lower lobe
    ctx.quadraticCurveTo(-rx * 1.05, ry * 0.08, tailTipX, ry * 0.55);
    // Lower lobe
    ctx.quadraticCurveTo(-rx * 0.95, ry * 0.75, tailBaseX, ry * 0.18);
    ctx.closePath();

    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  }

  /**
   * Smiling Face and Eye
   */
  private static drawFace(
    ctx: CanvasRenderingContext2D,
    rx: number,
    ry: number,
    isSlot: boolean,
    isLookingExcited: boolean = false
  ) {
    const eyeX = rx * 0.38;
    const eyeY = -ry * 0.16;
    const eyeRadius = rx * 0.14;

    // Eye White
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Pupil
    const pupilOffset = isLookingExcited ? -1.5 : 1.5;
    ctx.beginPath();
    ctx.arc(eyeX + pupilOffset, eyeY - 0.5, eyeRadius * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();

    // Pupil Sparkle Catchlight
    ctx.beginPath();
    ctx.arc(eyeX + pupilOffset - 1.8, eyeY - 2.5, eyeRadius * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Smile
    ctx.beginPath();
    ctx.arc(rx * 0.44, ry * 0.22, rx * 0.16, 0.2, Math.PI * 0.88);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.0;
    ctx.stroke();

    // Cheek Dimple / Blush
    if (!isSlot) {
      ctx.beginPath();
      ctx.ellipse(rx * 0.24, ry * 0.24, rx * 0.1, ry * 0.06, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 180, 220, 0.45)';
      ctx.fill();
    }
  }

  /**
   * Draw the content inside the fish body (Letter, Number, Icon, or Word)
   */
  private static drawContent(
    ctx: CanvasRenderingContext2D,
    fish: FishEntity,
    w: number,
    h: number
  ) {
    const item = fish.item;
    const centerX = -w * 0.12;
    const centerY = 0;

    if (item.type === 'letter' || item.type === 'number' || item.type === 'word_part') {
      ctx.save();
      // Font matches the chunky, clear, comic kindergarten font in image.png!
      const fontSize = Math.min(w * 0.42, 60);
      ctx.font = `900 ${fontSize}px "Fredoka", "Nunito", "Comic Sans MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Thick black outline around character
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 8;
      ctx.lineJoin = 'round';
      ctx.strokeText(item.label, centerX, centerY + 3);

      // Bright white character fill
      ctx.fillStyle = '#ffffff';
      ctx.fillText(item.label, centerX, centerY + 3);
      ctx.restore();
    } else if (item.type === 'lifecycle') {
      // Draw SVG Icon badge for butterfly life cycle
      this.drawSvgIconBadge(ctx, item.svgIcon, centerX, centerY - 6, w * 0.26);

      // Label below
      ctx.save();
      ctx.font = '800 15px "Fredoka", "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3.5;
      ctx.strokeText(item.label, centerX, centerY + h * 0.26);
      ctx.fillText(item.label, centerX, centerY + h * 0.26);
      ctx.restore();
    } else if (item.type === 'pattern') {
      // Draw Pattern shape
      this.drawSvgIconBadge(ctx, item.svgIcon, centerX, centerY, w * 0.32);
    }
  }

  /**
   * Draw custom cartoon vector icons (Egg, Caterpillar, Chrysalis, Butterfly, Shapes)
   */
  private static drawSvgIconBadge(
    ctx: CanvasRenderingContext2D,
    icon: SvgIconType | undefined,
    x: number,
    y: number,
    size: number
  ) {
    ctx.save();
    ctx.translate(x, y);

    if (icon === 'egg') {
      // Green leaf with small pearly white egg
      // Leaf
      ctx.beginPath();
      ctx.moveTo(-size * 0.9, size * 0.3);
      ctx.quadraticCurveTo(0, -size * 0.7, size * 0.9, size * 0.2);
      ctx.quadraticCurveTo(0, size * 0.7, -size * 0.9, size * 0.3);
      ctx.fillStyle = '#22c55e';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Shiny oval egg on leaf
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.08, size * 0.42, size * 0.52, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#fffef0';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Egg highlight
      ctx.beginPath();
      ctx.arc(-size * 0.12, -size * 0.25, size * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
    } else if (icon === 'caterpillar') {
      // Cute segmented green caterpillar
      const segments = [
        { x: -size * 0.5, y: size * 0.15, r: size * 0.28, color: '#4ade80' },
        { x: -size * 0.2, y: -size * 0.05, r: size * 0.3, color: '#22c55e' },
        { x: size * 0.15, y: size * 0.12, r: size * 0.3, color: '#16a34a' },
        { x: size * 0.5, y: -size * 0.1, r: size * 0.35, color: '#86efac' }, // Head
      ];

      for (const seg of segments) {
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, seg.r, 0, Math.PI * 2);
        ctx.fillStyle = seg.color;
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      // Caterpillar eyes
      ctx.beginPath();
      ctx.arc(size * 0.55, -size * 0.18, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else if (icon === 'chrysalis') {
      // Golden / green hanging chrysalis on twig
      // Twig
      ctx.beginPath();
      ctx.moveTo(-size * 0.8, -size * 0.6);
      ctx.lineTo(size * 0.8, -size * 0.5);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Cocoon body
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.55);
      ctx.quadraticCurveTo(size * 0.45, -size * 0.1, size * 0.3, size * 0.5);
      ctx.lineTo(0, size * 0.75);
      ctx.lineTo(-size * 0.3, size * 0.5);
      ctx.quadraticCurveTo(-size * 0.45, -size * 0.1, 0, -size * 0.55);
      ctx.fillStyle = '#a3e635';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (icon === 'butterfly') {
      // Beautiful cartoon butterfly
      // Left wings
      ctx.beginPath();
      ctx.ellipse(-size * 0.42, -size * 0.22, size * 0.38, size * 0.48, -0.3, 0, Math.PI * 2);
      ctx.ellipse(-size * 0.36, size * 0.32, size * 0.28, size * 0.35, 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#f43f5e';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Right wings
      ctx.beginPath();
      ctx.ellipse(size * 0.42, -size * 0.22, size * 0.38, size * 0.48, 0.3, 0, Math.PI * 2);
      ctx.ellipse(size * 0.36, size * 0.32, size * 0.28, size * 0.35, -0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Body & Head
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.12, size * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.stroke();
    } else if (icon === 'red_circle') {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Gloss highlight
      ctx.beginPath();
      ctx.arc(-size * 0.2, -size * 0.2, size * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();
    } else if (icon === 'blue_circle') {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
      ctx.fillStyle = '#3b82f6';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Gloss highlight
      ctx.beginPath();
      ctx.arc(-size * 0.2, -size * 0.2, size * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Helper outline path for fish
   */
  private static drawFishPath(ctx: CanvasRenderingContext2D, rx: number, ry: number) {
    ctx.beginPath();
    ctx.ellipse(-rx * 0.12, 0, rx * 0.78, ry * 0.9, 0, 0, Math.PI * 2);
  }
}
