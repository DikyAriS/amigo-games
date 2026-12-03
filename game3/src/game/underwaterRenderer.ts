export class UnderwaterRenderer {
  private bubbles: Array<{
    x: number;
    y: number;
    radius: number;
    speed: number;
    wobbleSpeed: number;
    wobbleOffset: number;
  }> = [];

  constructor() {
    // Ambient rising background bubbles
    for (let i = 0; i < 24; i++) {
      this.bubbles.push({
        x: Math.random(),
        y: Math.random(),
        radius: 3 + Math.random() * 6,
        speed: 0.03 + Math.random() * 0.05,
        wobbleSpeed: 2 + Math.random() * 3,
        wobbleOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  public update(dtSeconds: number) {
    for (const b of this.bubbles) {
      b.y -= b.speed * dtSeconds;
      if (b.y < 0.08) {
        b.y = 0.95;
        b.x = Math.random();
      }
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number
  ) {
    ctx.save();

    // 1. Water Gradient Background (Aquatic Blue)
    const waterGrad = ctx.createLinearGradient(0, 0, 0, height);
    waterGrad.addColorStop(0, '#66d5ed'); // Surface bright cyan
    waterGrad.addColorStop(0.12, '#35c0ec');
    waterGrad.addColorStop(0.7, '#1eaae1');
    waterGrad.addColorStop(1.0, '#1697ca'); // Deeper seabed blue
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Wavy Waterline / Surface Transition (like in image.png)
    const waveY = height * 0.12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, waveY);

    const waveCount = 14;
    const waveStep = width / waveCount;
    for (let i = 0; i <= waveCount; i++) {
      const cx = (i - 0.5) * waveStep;
      const cy = waveY + Math.sin(timeMs * 0.003 + i * 0.7) * 4;
      const ex = i * waveStep;
      const ey = waveY;
      ctx.quadraticCurveTo(cx, cy - 8, ex, ey);
    }

    ctx.lineTo(width, 0);
    ctx.closePath();
    ctx.fillStyle = '#7fe0ee';
    ctx.fill();

    // Black stroke on wave crest
    ctx.beginPath();
    ctx.moveTo(0, waveY);
    for (let i = 0; i <= waveCount; i++) {
      const cx = (i - 0.5) * waveStep;
      const cy = waveY + Math.sin(timeMs * 0.003 + i * 0.7) * 4;
      const ex = i * waveStep;
      const ey = waveY;
      ctx.quadraticCurveTo(cx, cy - 8, ex, ey);
    }
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 3. Subtle Caustic Sunlight Rays
    this.drawSunlightRays(ctx, width, height, timeMs);

    // 4. Ambient Rising Bubbles
    this.drawBubbles(ctx, width, height, timeMs);

    // 5. Seabed Sand Dunes (Bottom)
    this.drawSeabed(ctx, width, height);

    // 6. Left Rocks & Swaying Seaweed (Bottom-Left)
    this.drawSeaweedAndRocks(ctx, width, height, timeMs);

    ctx.restore();
  }

  private drawSunlightRays(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number
  ) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const numRays = 4;
    for (let i = 0; i < numRays; i++) {
      const angle = -0.3 + (i * 0.2) + Math.sin(timeMs * 0.001 + i) * 0.04;
      const startX = width * (0.2 + i * 0.22);

      const rayGrad = ctx.createLinearGradient(startX, 0, startX + Math.sin(angle) * height, height);
      rayGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      rayGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.04)');
      rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

      ctx.beginPath();
      ctx.moveTo(startX - 25, 0);
      ctx.lineTo(startX + 25, 0);
      ctx.lineTo(startX + Math.sin(angle) * height + 60, height);
      ctx.lineTo(startX + Math.sin(angle) * height - 60, height);
      ctx.closePath();
      ctx.fillStyle = rayGrad;
      ctx.fill();
    }
    ctx.restore();
  }

  private drawBubbles(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number
  ) {
    ctx.save();
    for (const b of this.bubbles) {
      const wobble = Math.sin(timeMs * 0.002 * b.wobbleSpeed + b.wobbleOffset) * 6;
      const bx = b.x * width + wobble;
      const by = b.y * height;

      ctx.beginPath();
      ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.stroke();

      // Catchlight
      ctx.beginPath();
      ctx.arc(bx - b.radius * 0.35, by - b.radius * 0.35, b.radius * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSeabed(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const sandY = height * 0.85;

    ctx.save();
    // Warm tan / sandy floor
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, sandY + 12);
    ctx.quadraticCurveTo(width * 0.28, sandY - 14, width * 0.58, sandY + 16);
    ctx.quadraticCurveTo(width * 0.82, sandY + 28, width, sandY + 4);
    ctx.lineTo(width, height);
    ctx.closePath();

    ctx.fillStyle = '#dfb889';
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Sand texture speckles / pebbles
    ctx.fillStyle = '#b78c5d';
    const pebbleCoords = [
      [0.08, 0.94, 3],
      [0.18, 0.96, 2],
      [0.32, 0.92, 4],
      [0.45, 0.95, 2.5],
      [0.55, 0.91, 3.5],
      [0.68, 0.97, 2],
      [0.78, 0.93, 3],
      [0.91, 0.95, 2.5],
    ];

    for (const [px, py, pr] of pebbleCoords) {
      ctx.beginPath();
      ctx.arc(px * width, py * height, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawSeaweedAndRocks(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    timeMs: number
  ) {
    ctx.save();

    // Rock base at bottom left
    const rx = width * 0.08;
    const ry = height * 0.92;

    // Rock 1 (Dark grey)
    ctx.beginPath();
    ctx.ellipse(rx + 20, ry + 10, 36, 22, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rock 2 (Overlap)
    ctx.beginPath();
    ctx.ellipse(rx - 12, ry + 16, 28, 18, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cartoon Green Seaweed fronds swaying from rocks
    const seaweedFronds = [
      { originX: rx - 5, heightFrac: 0.26, swaySpeed: 0.002, swayAmount: 22, color: '#16a34a' },
      { originX: rx + 14, heightFrac: 0.32, swaySpeed: 0.0025, swayAmount: 28, color: '#22c55e' },
      { originX: rx + 32, heightFrac: 0.22, swaySpeed: 0.0018, swayAmount: 18, color: '#15803d' },
    ];

    for (let fIdx = 0; fIdx < seaweedFronds.length; fIdx++) {
      const f = seaweedFronds[fIdx];
      const startX = f.originX;
      const startY = ry;
      const frondH = height * f.heightFrac;
      const sway = Math.sin(timeMs * f.swaySpeed + fIdx * 1.5) * f.swayAmount;

      ctx.beginPath();
      ctx.moveTo(startX - 6, startY);
      ctx.quadraticCurveTo(startX + sway * 0.5 - 4, startY - frondH * 0.5, startX + sway, startY - frondH);
      ctx.quadraticCurveTo(startX + sway * 0.5 + 8, startY - frondH * 0.5, startX + 6, startY);
      ctx.closePath();

      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Leaf rib
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(startX + sway * 0.5, startY - frondH * 0.5, startX + sway, startY - frondH);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.restore();
  }
}
