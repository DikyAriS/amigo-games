import { Balloon, BalloonColor, BalloonVisualConfig } from '../../../types/game';

export const BALLOON_PALETTES: Record<BalloonColor, BalloonVisualConfig> = {
  red: {
    name: 'red',
    light: '#ff6b85',
    primary: '#d62839',
    dark: '#7e101f',
    shadow: 'rgba(90, 8, 18, 0.5)',
    glow: '#ff859c',
  },
  purple: {
    name: 'purple',
    light: '#be4bdb',
    primary: '#7928ca',
    dark: '#400965',
    shadow: 'rgba(48, 5, 78, 0.5)',
    glow: '#da77f2',
  },
  green: {
    name: 'green',
    light: '#69db7c',
    primary: '#2b8a3e',
    dark: '#13471e',
    shadow: 'rgba(15, 52, 23, 0.5)',
    glow: '#8ce99a',
  },
  yellow: {
    name: 'yellow',
    light: '#ffe066',
    primary: '#f59f00',
    dark: '#8c5000',
    shadow: 'rgba(105, 60, 0, 0.5)',
    glow: '#ffd43b',
  },
  blue: {
    name: 'blue',
    light: '#4dabf7',
    primary: '#1971c2',
    dark: '#0c3866',
    shadow: 'rgba(10, 42, 80, 0.5)',
    glow: '#74c0fc',
  },
  orange: {
    name: 'orange',
    light: '#ffa94d',
    primary: '#e8590c',
    dark: '#7a2900',
    shadow: 'rgba(95, 32, 0, 0.5)',
    glow: '#ff922b',
  },
  cyan: {
    name: 'cyan',
    light: '#66d9e8',
    primary: '#1098ad',
    dark: '#084852',
    shadow: 'rgba(6, 56, 64, 0.5)',
    glow: '#3bc9db',
  },
  pink: {
    name: 'pink',
    light: '#faa2c1',
    primary: '#d6336c',
    dark: '#701033',
    shadow: 'rgba(85, 12, 38, 0.5)',
    glow: '#f783ac',
  },
};

export class BalloonRenderer {
  public static drawBalloon(
    ctx: CanvasRenderingContext2D,
    balloon: Balloon,
    timeMs: number
  ) {
    if (balloon.isPopping) return;

    ctx.save();

    // Scale on hover with smooth interpolation
    const scale = balloon.hoverScale;
    ctx.translate(balloon.x, balloon.y);
    ctx.scale(scale, scale);
    ctx.rotate((balloon.swingAngle || 0));

    const palette = BALLOON_PALETTES[balloon.color] || BALLOON_PALETTES.red;
    const r = balloon.radius;
    const w = r * 0.9;
    const h = r * 1.15;

    // 1. Hover Sunburst Rays (as seen in image.png on the red balloon!)
    if (balloon.isHovered) {
      this.drawHoverSunburst(ctx, 0, -h * 0.2, r * 1.6, timeMs);
    }

    // 2. Trailing String
    this.drawBalloonString(ctx, 0, h, balloon.stringLength, timeMs + balloon.floatAngle * 100);

    // 3. Knot at base of balloon
    this.drawKnot(ctx, 0, h, r * 0.18, palette);

    // 4. Main 3D Balloon Body
    this.drawBalloonBody(ctx, w, h, palette);

    // 5. Specular Gloss Highlights (Curved Crescent + Rim)
    this.drawGlossHighlights(ctx, w, h);

    // 6. Embossed 3D Letter / Number (identical to B and N in image.png)
    this.drawEmbossedText(ctx, balloon.text, 0, -h * 0.05, r * 0.85);

    ctx.restore();
  }

  // Draw Sunburst Rays effect behind hovered balloon
  private static drawHoverSunburst(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    timeMs: number
  ) {
    ctx.save();
    const rayCount = 14;
    const rotation = (timeMs * 0.001) % (Math.PI * 2);

    for (let i = 0; i < rayCount; i++) {
      const angle = rotation + (i * Math.PI * 2) / rayCount;
      const angleNext = angle + (Math.PI * 2) / (rayCount * 2);

      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
      grad.addColorStop(0, 'rgba(255, 240, 160, 0.7)');
      grad.addColorStop(0.6, 'rgba(255, 200, 50, 0.35)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, angle, angleNext);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw smooth balloon body with 3D gradient
  private static drawBalloonBody(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: BalloonVisualConfig
  ) {
    ctx.save();

    // Balloon path: egg-like teardrop shape
    ctx.beginPath();
    ctx.moveTo(0, -h); // Top center

    // Top right curve
    ctx.bezierCurveTo(w * 0.75, -h, w * 1.05, -h * 0.4, w * 0.95, h * 0.25);
    // Bottom right to knot
    ctx.bezierCurveTo(w * 0.85, h * 0.75, w * 0.3, h * 0.95, 0, h);
    // Bottom left to knot
    ctx.bezierCurveTo(-w * 0.3, h * 0.95, -w * 0.85, h * 0.75, -w * 0.95, h * 0.25);
    // Top left curve
    ctx.bezierCurveTo(-w * 1.05, -h * 0.4, -w * 0.75, -h, 0, -h);
    ctx.closePath();

    // 3D Lighting Radial Gradient (light source from top-left)
    const lightX = -w * 0.3;
    const lightY = -h * 0.35;
    const bodyGrad = ctx.createRadialGradient(
      lightX,
      lightY,
      w * 0.1,
      0,
      0,
      h * 1.1
    );

    bodyGrad.addColorStop(0, palette.light);
    bodyGrad.addColorStop(0.35, palette.primary);
    bodyGrad.addColorStop(0.85, palette.dark);
    bodyGrad.addColorStop(1.0, palette.dark);

    // Soft drop shadow around balloon
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;

    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Subtle dark border stroke
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = palette.dark;
    ctx.stroke();

    ctx.restore();
  }

  // Draw gloss specular highlights (crescent reflection on top-left)
  private static drawGlossHighlights(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number
  ) {
    ctx.save();

    // 1. Primary Crescent Highlight (top-left edge)
    ctx.beginPath();
    const cx = -w * 0.45;
    const cy = -h * 0.38;
    const rw = w * 0.32;
    const rh = h * 0.48;
    const rot = -0.45;

    ctx.ellipse(cx, cy, rw, rh, rot, 0, Math.PI * 2);

    const glossGrad = ctx.createLinearGradient(
      cx - rw,
      cy - rh,
      cx + rw * 0.8,
      cy + rh * 0.8
    );
    glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
    glossGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.6)');
    glossGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0.15)');
    glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = glossGrad;
    ctx.fill();

    // 2. Small round pin-dot highlight at very top left
    ctx.beginPath();
    ctx.arc(-w * 0.4, -h * 0.62, w * 0.08, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fill();

    // 3. Secondary subtle rim reflection on bottom right
    ctx.beginPath();
    ctx.ellipse(w * 0.55, h * 0.4, w * 0.12, h * 0.3, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fill();

    ctx.restore();
  }

  // Draw knot puckered at base
  private static drawKnot(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    knotSize: number,
    palette: BalloonVisualConfig
  ) {
    ctx.save();
    ctx.translate(x, y);

    ctx.beginPath();
    ctx.moveTo(-knotSize * 0.5, 0);
    ctx.lineTo(knotSize * 0.5, 0);
    ctx.lineTo(knotSize * 0.8, knotSize * 0.9);
    ctx.lineTo(-knotSize * 0.8, knotSize * 0.9);
    ctx.closePath();

    ctx.fillStyle = palette.dark;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, knotSize * 0.3, knotSize * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = palette.primary;
    ctx.fill();

    ctx.restore();
  }

  // Draw swaying string
  private static drawBalloonString(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    time: number
  ) {
    ctx.save();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#2d3748';
    ctx.lineCap = 'round';

    const sway1 = Math.sin(time * 0.003) * 12;
    const sway2 = Math.cos(time * 0.0025) * 16;

    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.bezierCurveTo(
      x + sway1,
      y + length * 0.35,
      x - sway2,
      y + length * 0.7,
      x + sway1 * 0.5,
      y + length
    );
    ctx.stroke();

    ctx.restore();
  }

  // Draw 3D Embossed Text (identical to B and N in image.png)
  public static drawEmbossedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    cy: number,
    fontSize: number
  ) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(fontSize)}px "Fredoka", "Nunito", "Arial Black", sans-serif`;

    // 1. Deep 3D bottom extrusion / shadow layers
    const shadowOffset = Math.max(3, fontSize * 0.08);
    for (let s = shadowOffset; s >= 1; s--) {
      ctx.fillStyle = 'rgba(20, 20, 30, 0.45)';
      ctx.fillText(text, cx, cy + s);
    }

    // 2. Dark outer outline
    ctx.lineWidth = Math.max(3, fontSize * 0.06);
    ctx.strokeStyle = 'rgba(50, 50, 60, 0.5)';
    ctx.strokeText(text, cx, cy);

    // 3. Crisp white face with subtle bevel gradient
    const textGrad = ctx.createLinearGradient(cx, cy - fontSize * 0.4, cx, cy + fontSize * 0.4);
    textGrad.addColorStop(0, '#ffffff');
    textGrad.addColorStop(0.65, '#f5f5f7');
    textGrad.addColorStop(1, '#d8dbe0');

    ctx.fillStyle = textGrad;
    ctx.fillText(text, cx, cy);

    // 4. Subtle top specular highlight on the letter
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillText(text, cx, cy - 1);

    ctx.restore();
  }
}
