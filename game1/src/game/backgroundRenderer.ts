export class BackgroundRenderer {
  private clouds: Array<{ x: number; y: number; speed: number; scale: number; opacity: number }> = [];

  constructor() {
    // Initialize 6 floating clouds
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: Math.random() * 1920,
        y: 40 + Math.random() * 160,
        speed: 0.15 + Math.random() * 0.25,
        scale: 0.7 + Math.random() * 0.6,
        opacity: 0.85 + Math.random() * 0.15,
      });
    }
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number, timeMs: number) {
    // 1. Sky Gradient (bright cartoon blue)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.65);
    skyGrad.addColorStop(0, '#4aa3f0');
    skyGrad.addColorStop(0.5, '#7bc4f8');
    skyGrad.addColorStop(1, '#c5e6fc');

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Clouds
    this.renderClouds(ctx, width, height);

    // 3. Distant Purple Snowy Mountains (as seen in image.png)
    this.renderDistantMountains(ctx, width, height);

    // 4. Rolling Snow Hills (Midground)
    this.renderSnowHills(ctx, width, height);

    // 5. Cartoon Pine Trees with snow coats
    this.renderPineTrees(ctx, width, height);

    // 6. Cartoon Snowman on the Left (matching image.png)
    this.renderSnowman(ctx, width, height, timeMs);
  }

  private renderClouds(ctx: CanvasRenderingContext2D, width: number, _height: number) {
    ctx.save();
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed;
      if (cloud.x > width + 200) {
        cloud.x = -200;
        cloud.y = 40 + Math.random() * 160;
      }

      ctx.save();
      ctx.translate(cloud.x, cloud.y);
      ctx.scale(cloud.scale, cloud.scale);
      ctx.fillStyle = `rgba(255, 255, 255, ${cloud.opacity})`;

      // Fluffy cloud puffs
      ctx.beginPath();
      ctx.arc(0, 0, 35, 0, Math.PI * 2);
      ctx.arc(28, -12, 28, 0, Math.PI * 2);
      ctx.arc(60, 2, 25, 0, Math.PI * 2);
      ctx.arc(-26, 4, 22, 0, Math.PI * 2);
      ctx.arc(25, 12, 26, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();

      // Soft cloud bottom shading
      ctx.fillStyle = 'rgba(215, 235, 252, 0.4)';
      ctx.beginPath();
      ctx.arc(10, 15, 30, 0, Math.PI);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  private renderDistantMountains(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    const baseH = height * 0.62;

    // Mountain peaks: purple/lavender silhouette with white snowy glaciers
    ctx.fillStyle = '#9b8dbf';
    ctx.beginPath();
    ctx.moveTo(0, baseH);
    ctx.lineTo(width * 0.15, baseH - height * 0.22);
    ctx.lineTo(width * 0.28, baseH - height * 0.12);
    ctx.lineTo(width * 0.45, baseH - height * 0.30);
    ctx.lineTo(width * 0.62, baseH - height * 0.18);
    ctx.lineTo(width * 0.78, baseH - height * 0.28);
    ctx.lineTo(width * 0.92, baseH - height * 0.15);
    ctx.lineTo(width, baseH - height * 0.24);
    ctx.lineTo(width, baseH);
    ctx.closePath();
    ctx.fill();

    // Snow caps on peaks
    ctx.fillStyle = '#ffffff';
    // Peak 1 snow
    this.drawSnowCap(ctx, width * 0.15, baseH - height * 0.22, 50, 45);
    // Peak 2 snow
    this.drawSnowCap(ctx, width * 0.45, baseH - height * 0.30, 70, 60);
    // Peak 3 snow
    this.drawSnowCap(ctx, width * 0.78, baseH - height * 0.28, 65, 55);

    ctx.restore();
  }

  private drawSnowCap(ctx: CanvasRenderingContext2D, peakX: number, peakY: number, w: number, h: number) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + w, peakY + h);
    // Jagged snowy bottom
    ctx.lineTo(peakX + w * 0.5, peakY + h * 0.8);
    ctx.lineTo(peakX, peakY + h * 0.95);
    ctx.lineTo(peakX - w * 0.5, peakY + h * 0.75);
    ctx.lineTo(peakX - w, peakY + h);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }

  private renderSnowHills(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();

    // Far hill (light blue-white)
    ctx.beginPath();
    ctx.moveTo(0, height * 0.68);
    ctx.bezierCurveTo(
      width * 0.25, height * 0.58,
      width * 0.55, height * 0.75,
      width, height * 0.62
    );
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const farHillGrad = ctx.createLinearGradient(0, height * 0.58, 0, height);
    farHillGrad.addColorStop(0, '#dcedfa');
    farHillGrad.addColorStop(0.4, '#eef6fc');
    farHillGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = farHillGrad;
    ctx.fill();

    // Foreground rolling hill
    ctx.beginPath();
    ctx.moveTo(0, height * 0.78);
    ctx.bezierCurveTo(
      width * 0.3, height * 0.85,
      width * 0.7, height * 0.70,
      width, height * 0.80
    );
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const nearHillGrad = ctx.createLinearGradient(0, height * 0.70, 0, height);
    nearHillGrad.addColorStop(0, '#f0f7fd');
    nearHillGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = nearHillGrad;
    ctx.fill();

    // Gentle hill outline
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#cce3f5';
    ctx.stroke();

    ctx.restore();
  }

  private renderPineTrees(ctx: CanvasRenderingContext2D, width: number, height: number) {
    // Trees placed strategically matching image.png:
    // Left cluster behind snowman, right side background trees
    const treeConfigs = [
      { x: width * 0.08, y: height * 0.72, scale: 0.9 },
      { x: width * 0.17, y: height * 0.68, scale: 0.7 },
      { x: width * 0.49, y: height * 0.69, scale: 0.55 },
      { x: width * 0.56, y: height * 0.71, scale: 0.6 },
      { x: width * 0.72, y: height * 0.70, scale: 1.1 },
      { x: width * 0.83, y: height * 0.66, scale: 0.95 },
      { x: width * 0.88, y: height * 0.72, scale: 0.8 },
    ];

    for (const tree of treeConfigs) {
      this.drawCartoonSnowPine(ctx, tree.x, tree.y, tree.scale);
    }
  }

  private drawCartoonSnowPine(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Trunk
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(-6, 0, 12, 28);

    // 3 tiered conical pine layers with snowy caps
    const tiers = [
      { yOffset: 4, width: 48, height: 35 },
      { yOffset: -22, width: 38, height: 32 },
      { yOffset: -46, width: 26, height: 28 },
    ];

    for (const tier of tiers) {
      // Dark green pine base
      ctx.beginPath();
      ctx.moveTo(0, tier.yOffset - tier.height);
      ctx.lineTo(tier.width, tier.yOffset);
      ctx.lineTo(-tier.width, tier.yOffset);
      ctx.closePath();
      ctx.fillStyle = '#2d6a4f';
      ctx.fill();

      // Thick cartoon rounded white snow layer on top of each tier
      ctx.beginPath();
      ctx.moveTo(0, tier.yOffset - tier.height);
      ctx.lineTo(tier.width * 0.9, tier.yOffset - 3);
      // Fluffy rounded scalloped bottom edge
      const scallops = 4;
      const step = (tier.width * 1.8) / scallops;
      for (let s = 0; s < scallops; s++) {
        const sx1 = tier.width * 0.9 - s * step;
        const sx2 = sx1 - step;
        ctx.quadraticCurveTo(
          (sx1 + sx2) / 2,
          tier.yOffset + 6,
          sx2,
          tier.yOffset - 3
        );
      }
      ctx.lineTo(-tier.width * 0.9, tier.yOffset - 3);
      ctx.closePath();

      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(160, 195, 225, 0.4)';
      ctx.shadowBlur = 4;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  // Cute cartoon snowman matching image.png on the left!
  private renderSnowman(ctx: CanvasRenderingContext2D, width: number, height: number, timeMs: number) {
    ctx.save();
    const x = width * 0.16;
    const y = height * 0.77;
    const scale = Math.min(width / 1366, height / 768) * 0.95;

    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Snow mound underneath
    ctx.fillStyle = '#e1effa';
    ctx.beginPath();
    ctx.ellipse(0, 50, 65, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // 1. Bottom Snowball
    ctx.beginPath();
    ctx.arc(0, 12, 44, 0, Math.PI * 2);
    const bodyGrad = ctx.createRadialGradient(-10, 0, 8, 0, 12, 45);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(0.8, '#f0f7fd');
    bodyGrad.addColorStop(1, '#c8e2f8');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#b0d4f2';
    ctx.stroke();

    // 3 Blue Coal Buttons on bottom body
    ctx.fillStyle = '#1864ab';
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      ctx.arc(0, -6 + b * 15, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stick Arms
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    // Left stick arm
    ctx.beginPath();
    ctx.moveTo(-35, -5);
    ctx.lineTo(-65, -18);
    ctx.lineTo(-75, -28);
    ctx.moveTo(-65, -18);
    ctx.lineTo(-72, -10);
    ctx.stroke();

    // 2. Head Snowball
    ctx.beginPath();
    ctx.arc(0, -42, 30, 0, Math.PI * 2);
    const headGrad = ctx.createRadialGradient(-8, -48, 6, 0, -42, 32);
    headGrad.addColorStop(0, '#ffffff');
    headGrad.addColorStop(0.8, '#f0f7fd');
    headGrad.addColorStop(1, '#c8e2f8');
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.stroke();

    // Eyes (black coal)
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.arc(-8, -48, 3.5, 0, Math.PI * 2);
    ctx.arc(8, -48, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-9, -49, 1.2, 0, Math.PI * 2);
    ctx.arc(7, -49, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Orange Carrot Nose
    ctx.fillStyle = '#ff922b';
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(24, -41);
    ctx.lineTo(0, -38);
    ctx.closePath();
    ctx.fill();

    // Coal Smile
    ctx.fillStyle = '#212529';
    const mouthAngles = [-0.6, -0.3, 0, 0.3, 0.6];
    for (const ma of mouthAngles) {
      ctx.beginPath();
      ctx.arc(Math.sin(ma) * 12, -34 + Math.cos(ma) * 5, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Blue Winter Scarf with tail
    ctx.fillStyle = '#1c7ed6';
    ctx.beginPath();
    ctx.ellipse(0, -18, 25, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Scarf tail swaying gently
    const scarfSway = Math.sin(timeMs * 0.003) * 4;
    ctx.beginPath();
    ctx.moveTo(-8, -16);
    ctx.lineTo(-24 + scarfSway, 8);
    ctx.lineTo(-12 + scarfSway, 12);
    ctx.lineTo(-2, -14);
    ctx.closePath();
    ctx.fill();

    // Dark Blue Bowler / Top Hat with Ribbon (matching image.png)
    ctx.fillStyle = '#1e3a5f';
    // Hat brim
    ctx.beginPath();
    ctx.ellipse(0, -68, 28, 7, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Hat crown
    ctx.beginPath();
    ctx.roundRect(-16, -96, 32, 30, [4, 4, 0, 0]);
    ctx.fill();

    // Hat cyan ribbon
    ctx.fillStyle = '#22b8cf';
    ctx.fillRect(-16, -75, 32, 7);

    ctx.restore();
  }
}
