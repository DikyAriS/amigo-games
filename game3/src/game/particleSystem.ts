import { Particle } from '../types/game';

export class ParticleSystem {
  private particles: Particle[] = [];
  private maxParticles: number = 200;

  public update(dtSeconds: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dtSeconds;

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      // Physics based on particle type
      if (p.type === 'bubble') {
        p.vy -= 18 * dtSeconds; // Buoyancy upwards
        p.vx += Math.sin(p.life * 10) * 12 * dtSeconds; // Slight side-to-side drift
        p.x += p.vx * dtSeconds;
        p.y += p.vy * dtSeconds;
      } else {
        p.vy += 80 * dtSeconds; // Gravity for sparkles & confetti
        p.vx *= Math.pow(0.96, dtSeconds * 60);
        p.vy *= Math.pow(0.96, dtSeconds * 60);
        p.x += p.vx * dtSeconds;
        p.y += p.vy * dtSeconds;
      }

      p.rotation += p.vRot * dtSeconds;
      const progress = p.life / p.maxLife;
      p.alpha = Math.max(0, 1 - progress);
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;

      if (p.type === 'bubble') {
        // Shimmering water bubble
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.stroke();

        // Bubble highlight reflection
        ctx.beginPath();
        ctx.arc(-p.size * 0.35, -p.size * 0.35, p.size * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fill();
      } else if (p.type === 'star') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        this.drawStar(ctx, 0, 0, 5, p.size, p.size * 0.45);
        ctx.fill();
      } else if (p.type === 'ripple') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (1 + p.life * 2), 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        // Sparkle / circle
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number
  ) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  public emitWaterBurst(x: number, y: number, count: number = 18) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 40 + Math.random() * 90;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 5 + Math.random() * 8,
        color: 'rgba(255, 255, 255, 0.85)',
        alpha: 1,
        life: 0,
        maxLife: 0.8 + Math.random() * 0.6,
        rotation: 0,
        vRot: 0,
        type: 'bubble',
      });
    }

    // Add water ripple
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 16,
      color: 'rgba(125, 211, 252, 0.8)',
      alpha: 1,
      life: 0,
      maxLife: 0.6,
      rotation: 0,
      vRot: 0,
      type: 'ripple',
    });
  }

  public emitSuccessStars(x: number, y: number, count: number = 16) {
    const starColors = ['#fde047', '#fbbf24', '#f59e0b', '#67e8f9', '#a7f3d0'];
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 120;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        size: 7 + Math.random() * 8,
        color: starColors[Math.floor(Math.random() * starColors.length)],
        alpha: 1,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        type: 'star',
      });
    }
  }

  public clear() {
    this.particles = [];
  }
}
