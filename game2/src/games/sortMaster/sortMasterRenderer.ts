import { RuntimeCategory, RuntimeItem } from '../../types/sortMaster';
import { ItemIllustrations } from './itemIllustrations';

export class SortMasterRenderer {
  // Render full backdrop matching image.png
  public static renderBackground(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number
  ) {
    ctx.save();

    // 1. Soft mint-to-white pastel gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#eafbf5');
    bgGrad.addColorStop(0.5, '#f4fbf8');
    bgGrad.addColorStop(1, '#e6f7f0');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Soft pastel organic hills / clouds at bottom and sides
    this.drawPastelHills(ctx, width, height, timeMs);

    // 3. Tropical cartoon leaves at top-left corner
    this.drawTopLeftLeaves(ctx, width, height);

    // 4. Subtle bottom mounds / bushes
    this.drawBottomBushes(ctx, width, height);

    // 5. Bottom-left pill badge "AGIMO Sort-Master"
    this.drawBrandPill(ctx, width, height);

    ctx.restore();
  }

  // Draw soft pastel organic mounds at bottom/sides
  private static drawPastelHills(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    _timeMs: number
  ) {
    ctx.save();

    // Left side soft pale teal mound
    ctx.fillStyle = 'rgba(215, 245, 235, 0.65)';
    ctx.beginPath();
    ctx.ellipse(0, height * 0.5, width * 0.18, height * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Right side soft pale teal mound
    ctx.beginPath();
    ctx.ellipse(width, height * 0.5, width * 0.18, height * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bottom central soft white/mint mound
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height + 40, width * 0.42, height * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Draw tropical cartoon monstera/palm leaves at top-left
  private static drawTopLeftLeaves(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    ctx.translate(0, 0);

    const scale = Math.min(width / 1280, height / 720);

    // Leaf 1: Pale mint background leaf
    ctx.fillStyle = '#bbf0db';
    ctx.beginPath();
    ctx.ellipse(80 * scale, 10 * scale, 120 * scale, 55 * scale, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Leaf 2: Main tropical fan leaf
    ctx.fillStyle = '#9fe8cb';
    ctx.beginPath();
    ctx.ellipse(40 * scale, 60 * scale, 100 * scale, 48 * scale, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Leaf 3: Crisp foreground monstera leaf with cuts
    ctx.fillStyle = '#7de0b9';
    ctx.beginPath();
    ctx.ellipse(10 * scale, 95 * scale, 85 * scale, 42 * scale, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Decorative pale leaf lobe curves
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.arc(110 * scale, 30 * scale, 40 * scale, 0.2, 1.2);
    ctx.stroke();

    ctx.restore();
  }

  // Bottom bushes and grass clumps
  private static drawBottomBushes(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();

    // Bottom-left dark teal bush (under the sign)
    ctx.fillStyle = '#499b84';
    ctx.beginPath();
    ctx.arc(width * 0.14, height - 10, 48, 0, Math.PI * 2);
    ctx.arc(width * 0.19, height, 42, 0, Math.PI * 2);
    ctx.arc(width * 0.08, height + 10, 50, 0, Math.PI * 2);
    ctx.fill();

    // Bush highlights
    ctx.fillStyle = '#6ab8a2';
    ctx.beginPath();
    ctx.arc(width * 0.14, height - 16, 32, 0, Math.PI * 2);
    ctx.fill();

    // Bottom-right dark teal bush
    ctx.fillStyle = '#499b84';
    ctx.beginPath();
    ctx.arc(width * 0.86, height - 10, 48, 0, Math.PI * 2);
    ctx.arc(width * 0.81, height, 42, 0, Math.PI * 2);
    ctx.arc(width * 0.92, height + 10, 50, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6ab8a2';
    ctx.beginPath();
    ctx.arc(width * 0.86, height - 16, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Brand pill badge at bottom-left ("AGIMO Sort-Master")
  private static drawBrandPill(ctx: CanvasRenderingContext2D, _width: number, height: number) {
    ctx.save();
    const pillW = 160;
    const pillH = 32;
    const pillX = 24;
    const pillY = height - pillH - 16;

    ctx.fillStyle = 'rgba(74, 85, 104, 0.75)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 16);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AGIMO Sort-Master', pillX + pillW / 2, pillY + pillH / 2);

    ctx.restore();
  }

  // Render a Category Sign & Blue Creature
  public static renderCategory(
    ctx: CanvasRenderingContext2D,
    cat: RuntimeCategory,
    cursorX: number,
    cursorY: number,
    timeMs: number
  ) {
    const { bounds, expression, mouthOpenAmount, chewTimer, shakeOffset, isHovered } = cat;

    ctx.save();

    // Apply shake offset if wrong answer
    if (shakeOffset !== 0) {
      ctx.translate(shakeOffset, 0);
    }

    // Determine orientation based on position
    const isRightSide = cat.config.position === 'top_right' || cat.config.position === 'bottom_right' || cat.config.position === 'right';
    const isBottom = cat.config.position === 'bottom_left' || cat.config.position === 'bottom_right';

    // 1. Draw Wooden Support Legs for bottom signs
    if (isBottom) {
      this.drawWoodenLegs(ctx, bounds);
    }

    // 2. Draw Blue Creature (Monster) connected to the sign
    this.drawCuteBlueCreature(
      ctx,
      cat,
      bounds,
      isRightSide,
      expression,
      mouthOpenAmount,
      chewTimer,
      cursorX,
      cursorY,
      timeMs
    );

    // 3. Draw Wooden Signboard with screws & white card
    this.drawWoodenSignboard(ctx, cat, bounds, isHovered);

    ctx.restore();
  }

  // Draw wooden support posts / legs going into ground
  private static drawWoodenLegs(
    ctx: CanvasRenderingContext2D,
    bounds: { x: number; y: number; width: number; height: number }
  ) {
    ctx.save();
    const legW = 18;
    const legH = 60;
    const legY = bounds.y + bounds.height - 10;

    // Left leg
    const leftLegX = bounds.x + bounds.width * 0.25 - legW / 2;
    // Right leg
    const rightLegX = bounds.x + bounds.width * 0.75 - legW / 2;

    ctx.fillStyle = '#b8824f';
    ctx.strokeStyle = '#855325';
    ctx.lineWidth = 3;

    // Left leg
    ctx.beginPath();
    ctx.rect(leftLegX, legY, legW, legH);
    ctx.fill();
    ctx.stroke();

    // Right leg
    ctx.beginPath();
    ctx.rect(rightLegX, legY, legW, legH);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // Draw wooden signboard with screws, white plaque, and speaker button
  private static drawWoodenSignboard(
    ctx: CanvasRenderingContext2D,
    cat: RuntimeCategory,
    bounds: { x: number; y: number; width: number; height: number },
    isHovered: boolean
  ) {
    ctx.save();

    // Signboard outer shadow
    ctx.shadowColor = isHovered ? 'rgba(51, 154, 240, 0.4)' : 'rgba(0, 0, 0, 0.18)';
    ctx.shadowBlur = isHovered ? 18 : 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;

    // Wooden plank body
    ctx.fillStyle = isHovered ? '#f3be8a' : '#e6ab71';
    ctx.strokeStyle = '#99602e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, 14);
    ctx.fill();
    ctx.stroke();

    // Reset shadow
    ctx.shadowColor = 'transparent';

    // 4 Corner screws / wooden dowels
    const screwOffset = 14;
    const screwR = 5;
    const screwCoords = [
      [bounds.x + screwOffset, bounds.y + screwOffset],
      [bounds.x + bounds.width - screwOffset, bounds.y + screwOffset],
      [bounds.x + screwOffset, bounds.y + bounds.height - screwOffset],
      [bounds.x + bounds.width - screwOffset, bounds.y + bounds.height - screwOffset],
    ];

    ctx.fillStyle = '#b3753c';
    ctx.strokeStyle = '#784419';
    ctx.lineWidth = 2;
    for (const [sx, sy] of screwCoords) {
      ctx.beginPath();
      ctx.arc(sx, sy, screwR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Screw slot line
      ctx.beginPath();
      ctx.moveTo(sx - 3, sy - 2);
      ctx.lineTo(sx + 3, sy + 2);
      ctx.stroke();
    }

    // Inner White Card / Plaque (matches image.png)
    const cardPad = 14;
    const cardX = bounds.x + cardPad;
    const cardY = bounds.y + cardPad;
    const cardW = bounds.width - cardPad * 2;
    const cardH = bounds.height - cardPad * 2;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 8);
    ctx.fill();
    ctx.stroke();

    // Speaker Icon in cyan circle (matches image.png)
    const speakerR = 15;
    const speakerX = cardX + speakerR + 10;
    const speakerY = cardY + cardH / 2;

    ctx.fillStyle = '#38d9a9';
    ctx.beginPath();
    ctx.arc(speakerX, speakerY, speakerR, 0, Math.PI * 2);
    ctx.fill();

    // Speaker icon graphics (white)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.rect(speakerX - 6, speakerY - 4, 4, 8);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(speakerX - 2, speakerY - 4);
    ctx.lineTo(speakerX + 3, speakerY - 8);
    ctx.lineTo(speakerX + 3, speakerY + 8);
    ctx.lineTo(speakerX - 2, speakerY + 4);
    ctx.closePath();
    ctx.fill();

    // Sound waves
    ctx.beginPath();
    ctx.arc(speakerX + 3, speakerY, 5, -0.6, 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(speakerX + 3, speakerY, 8, -0.7, 0.7);
    ctx.stroke();

    // Category Label Text (e.g. "Triangles", "Squares", "HEWAN", "TUMBUHAN")
    ctx.fillStyle = '#334155';
    ctx.font = '800 20px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat.config.name, speakerX + speakerR + 10, speakerY);

    ctx.restore();
  }

  // Draw the Cute Blue Dragon / Creature matching image.png
  private static drawCuteBlueCreature(
    ctx: CanvasRenderingContext2D,
    cat: RuntimeCategory,
    bounds: { x: number; y: number; width: number; height: number },
    isRightSide: boolean,
    _expression: string,
    mouthOpenAmount: number,
    chewTimer: number,
    cursorX: number,
    cursorY: number,
    timeMs: number
  ) {
    ctx.save();

    // Position of creature head relative to sign:
    // It sits facing toward the center of the screen
    let headX: number;
    let headY: number;

    const isTop = cat.config.position === 'top_left' || cat.config.position === 'top_right';

    if (isRightSide) {
      headX = bounds.x - 45;
      headY = isTop ? bounds.y + bounds.height + 40 : bounds.y - 20;
    } else {
      headX = bounds.x + bounds.width + 45;
      headY = isTop ? bounds.y + bounds.height + 40 : bounds.y - 20;
    }

    // Save creature mouth target coordinate for item attraction
    cat.mouthTarget = { x: headX, y: headY };

    // Gentle breathing bob
    const bob = Math.sin(timeMs * 0.004 + (isRightSide ? 1 : 0)) * 3;
    ctx.translate(headX, headY + bob);

    // If on right side, mirror so head faces left (center)
    if (isRightSide) {
      ctx.scale(-1, 1);
    }

    // 1. Bendy blue neck / tail curving behind the wooden sign
    ctx.strokeStyle = '#1971c2';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.bezierCurveTo(-45, 15, -70, -20, -95, -25);
    ctx.stroke();

    // Neck highlight stripe
    ctx.strokeStyle = '#4dabf7';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.bezierCurveTo(-45, 11, -70, -24, -95, -29);
    ctx.stroke();

    // 2. Creature Back Spines / Ridges (turquoise spikes)
    const spineCoords = [
      [-50, -18],
      [-36, -8],
      [-22, -2],
      [-8, 6],
    ];
    ctx.fillStyle = '#38d9a9';
    ctx.strokeStyle = '#0ca678';
    ctx.lineWidth = 2.5;
    for (const [sx, sy] of spineCoords) {
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy);
      ctx.lineTo(sx, sy - 14);
      ctx.lineTo(sx + 6, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 3. Cute Blue Head & Body (matching image.png)
    ctx.fillStyle = '#1c7ed6';
    ctx.strokeStyle = '#1864ab';
    ctx.lineWidth = 3.5;

    // Chewing animation wiggle
    const chewOffset = chewTimer > 0 ? Math.sin(timeMs * 0.05) * 8 : 0;
    const mouthGap = Math.max(8, mouthOpenAmount * 28 + chewOffset);

    // Main head shape
    ctx.beginPath();
    ctx.moveTo(25, -20);
    ctx.quadraticCurveTo(45, -15, 45, 5); // Upper snout tip
    ctx.lineTo(25, 2);                   // Upper mouth interior
    ctx.lineTo(25, mouthGap);            // Lower mouth interior
    ctx.lineTo(40, mouthGap + 8);        // Lower jaw tip
    ctx.quadraticCurveTo(35, 34, 10, 34);// Chin
    ctx.quadraticCurveTo(-25, 34, -25, 10); // Back of jaw
    ctx.quadraticCurveTo(-25, -20, 25, -20); // Top of head
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Sharp triangular cartoon teeth inside mouth (matching image.png)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ced4da';
    ctx.lineWidth = 1.5;

    // Top teeth
    ctx.beginPath();
    ctx.moveTo(26, 2);
    ctx.lineTo(31, 8);
    ctx.lineTo(36, 2);
    ctx.lineTo(41, 8);
    ctx.lineTo(44, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bottom teeth
    ctx.beginPath();
    ctx.moveTo(26, mouthGap);
    ctx.lineTo(30, mouthGap - 6);
    ctx.lineTo(34, mouthGap);
    ctx.lineTo(38, mouthGap - 6);
    ctx.lineTo(41, mouthGap);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. Cute turquoise/cyan spots on chin/cheek (matching image.png)
    const spots = [
      [8, 24, 4.5],
      [18, 26, 3.5],
      [26, 22, 4],
      [2, 16, 3],
    ];
    ctx.fillStyle = '#63e6be';
    for (const [sx, sy, sr] of spots) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Expressive Big Cartoon Eye (matching image.png)
    const eyeX = 14;
    const eyeY = -12;
    const eyeR = 14;

    // Eye socket / white sclera
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1864ab';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye tracking logic: pupil looks towards cursor / center
    const targetDx = isRightSide ? -(cursorX - headX) : (cursorX - headX);
    const targetDy = cursorY - headY;
    const lookAngle = Math.atan2(targetDy, targetDx);
    const lookDist = Math.min(4, Math.hypot(targetDx, targetDy) * 0.008);
    const pupilX = eyeX + Math.cos(lookAngle) * lookDist + 2;
    const pupilY = eyeY + Math.sin(lookAngle) * lookDist;

    // Iris (bright blue)
    ctx.fillStyle = '#1971c2';
    ctx.beginPath();
    ctx.arc(pupilX, pupilY, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupil (black)
    ctx.fillStyle = '#0b2847';
    ctx.beginPath();
    ctx.arc(pupilX + 1, pupilY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye shines (sparkles)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pupilX - 2, pupilY - 2.5, 2.5, 0, Math.PI * 2);
    ctx.arc(pupilX + 2, pupilY + 2, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyelid highlight
    ctx.strokeStyle = '#4dabf7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY - 2, eyeR * 0.9, -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.stroke();

    ctx.restore();
  }

  // Render the current active Item in the center (or dragged by hand)
  public static renderItem(
    ctx: CanvasRenderingContext2D,
    item: RuntimeItem,
    _timeMs: number
  ) {
    if (item.status === 'eaten' && item.eatenProgress >= 1) return;

    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rotation);

    // Scale calculation (grows when grabbed, shrinks when eaten)
    let currentScale = item.scale;
    if (item.status === 'eaten') {
      currentScale *= (1 - item.eatenProgress);
    }
    ctx.scale(currentScale, currentScale);

    const baseSize = 130;

    // 1. Dynamic Drop Shadow
    ctx.save();
    const shadowDist = item.isGrabbed ? 24 : 10;
    const shadowBlur = item.isGrabbed ? 28 : 14;
    const shadowAlpha = item.isGrabbed ? 0.35 : 0.2;
    ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = shadowDist;

    // 2. Center Card Frame (Soft White Card with rounded corners)
    const cardHalf = baseSize * 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = item.isGrabbed ? '#339af0' : '#d0ebff';
    ctx.lineWidth = item.isGrabbed ? 4.5 : 3;
    ctx.beginPath();
    ctx.roundRect(-cardHalf, -cardHalf, baseSize, baseSize, 22);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Draw Item Illustration (Shape or Subject Vector Art)
    const illustrationSize = baseSize * 0.72;
    ItemIllustrations.drawItem(
      ctx,
      item.data.iconKey,
      item.data.shapeConfig,
      0,
      -8,
      illustrationSize
    );

    // 4. Object Name Plaque below illustration
    ctx.fillStyle = '#334155';
    ctx.font = '800 15px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.data.name, 0, cardHalf - 18);

    ctx.restore();
  }

  // Render Top Header: Instruction Badge, Hearts, Progress, Pause
  public static renderTopUI(
    ctx: CanvasRenderingContext2D,
    width: number,
    instruction: string,
    lives: number,
    maxLives: number,
    score: number,
    currentIndex: number,
    totalItems: number,
    _onSpeakerClick?: () => void
  ) {
    ctx.save();

    // 1. Center Instruction Banner (matches image.png gray rounded box)
    const bannerW = Math.min(480, width * 0.44);
    const bannerH = 54;
    const bannerX = (width - bannerW) / 2;
    const bannerY = 16;

    ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bannerX, bannerY, bannerW, bannerH, 14);
    ctx.fill();
    ctx.stroke();

    // Cyan speaker icon in circle
    const spkR = 15;
    const spkX = bannerX + spkR + 12;
    const spkY = bannerY + bannerH / 2;

    ctx.fillStyle = '#22b8cf';
    ctx.beginPath();
    ctx.arc(spkX, spkY, spkR, 0, Math.PI * 2);
    ctx.fill();

    // Speaker glyph
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.rect(spkX - 5, spkY - 4, 3, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(spkX - 2, spkY - 4);
    ctx.lineTo(spkX + 4, spkY - 7);
    ctx.lineTo(spkX + 4, spkY + 7);
    ctx.lineTo(spkX - 2, spkY + 4);
    ctx.closePath();
    ctx.fill();

    // Sound wave curves
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(spkX + 4, spkY, 5, -0.6, 0.6);
    ctx.stroke();

    // Instruction text
    ctx.fillStyle = '#334155';
    ctx.font = '700 15px Nunito, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(instruction, spkX + spkR + 12, spkY);

    // 2. Top-Right Hearts ❤️ ❤️ ❤️ (matches image.png)
    const heartSpacing = 34;
    const startHeartX = width - 36 - maxLives * heartSpacing;
    const heartY = 28;

    for (let i = 0; i < maxLives; i++) {
      const hx = startHeartX + i * heartSpacing;
      const isAlive = i < lives;
      this.drawGlossyHeart(ctx, hx, heartY, isAlive);
    }

    // 3. Top-Right Score & Progress Pill
    const scorePillX = width - 180;
    const scorePillY = 56;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = '#94d82d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(scorePillX, scorePillY, 150, 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2b8a3e';
    ctx.font = '800 14px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⭐ ${score}  |  ${Math.min(currentIndex + 1, totalItems)}/${totalItems}`, scorePillX + 75, scorePillY + 16);

    ctx.restore();
  }

  // Draw cute glossy cartoon heart
  private static drawGlossyHeart(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    isAlive: boolean
  ) {
    ctx.save();
    ctx.translate(x, y);

    const size = 26;
    ctx.fillStyle = isAlive ? '#fa5252' : '#cbd5e1';
    ctx.strokeStyle = isAlive ? '#e03131' : '#adb5bd';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
    ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 2, 0, size);
    ctx.bezierCurveTo(0, (size + topCurveHeight) / 2, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isAlive) {
      // White glossy glint on left lobe
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-size * 0.22, topCurveHeight * 0.7, 3.5, 2, -0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
