// High-quality custom cartoon vector illustrations for Sort-Master items

export class ItemIllustrations {
  // Draw an item illustration centered at (cx, cy) with given size
  public static drawItem(
    ctx: CanvasRenderingContext2D,
    iconKey: string | undefined,
    shapeConfig: { type: string; fillColor: string; strokeColor: string } | undefined,
    cx: number,
    cy: number,
    size: number
  ) {
    ctx.save();
    ctx.translate(cx, cy);

    if (shapeConfig) {
      this.drawShape(ctx, shapeConfig.type, shapeConfig.fillColor, shapeConfig.strokeColor, size);
    } else if (iconKey) {
      this.drawSubject(ctx, iconKey, size);
    }

    ctx.restore();
  }

  // Draw 2D geometric shapes matching image.png
  private static drawShape(
    ctx: CanvasRenderingContext2D,
    type: string,
    fillColor: string,
    strokeColor: string,
    size: number
  ) {
    ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = fillColor;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const half = size * 0.45;

    if (type === 'square') {
      // Matches green square in image.png
      ctx.beginPath();
      ctx.rect(-half, -half, half * 2, half * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === 'rectangle') {
      const w = size * 0.55;
      const h = size * 0.35;
      ctx.beginPath();
      ctx.rect(-w, -h, w * 2, h * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(0, -half * 1.05);
      ctx.lineTo(half * 1.05, half * 0.9);
      ctx.lineTo(-half * 1.05, half * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (type === 'hexagon') {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = Math.cos(angle) * half * 1.05;
        const y = Math.sin(angle) * half * 1.05;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (type === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, half, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Draw cartoon animal, plant, object, or concept
  private static drawSubject(ctx: CanvasRenderingContext2D, key: string, size: number) {
    const s = size / 100;
    ctx.scale(s, s);

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2d3748';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    switch (key) {
      case 'cat':
        this.drawCat(ctx);
        break;
      case 'fish':
        this.drawFish(ctx);
        break;
      case 'chicken':
        this.drawChicken(ctx);
        break;
      case 'butterfly':
        this.drawButterfly(ctx);
        break;
      case 'cow':
        this.drawCow(ctx);
        break;
      case 'flower':
        this.drawFlower(ctx);
        break;
      case 'tree':
        this.drawTree(ctx);
        break;
      case 'grass':
        this.drawGrass(ctx);
        break;
      case 'mango':
        this.drawMango(ctx);
        break;
      case 'rice':
        this.drawRice(ctx);
        break;
      case 'table':
        this.drawTable(ctx);
        break;
      case 'rock':
        this.drawRock(ctx);
        break;
      case 'book':
        this.drawBook(ctx);
        break;
      case 'bird':
        this.drawBird(ctx);
        break;
      case 'chair':
        this.drawChair(ctx);
        break;
      case 'sun':
        this.drawSun(ctx);
        break;
      case 'ice':
      case 'ice_cube':
        this.drawIce(ctx);
        break;
      case 'elephant':
        this.drawElephant(ctx);
        break;
      case 'ant':
        this.drawAnt(ctx);
        break;
      case 'fire':
        this.drawFire(ctx);
        break;
      default:
        // Default star badge
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
    }
  }

  // Cute cartoon cat
  private static drawCat(ctx: CanvasRenderingContext2D) {
    // Ears
    ctx.fillStyle = '#ff922b';
    ctx.beginPath();
    ctx.moveTo(-28, -12);
    ctx.lineTo(-34, -40);
    ctx.lineTo(-12, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(28, -12);
    ctx.lineTo(34, -40);
    ctx.lineTo(12, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ears pink
    ctx.fillStyle = '#ffa8a8';
    ctx.beginPath();
    ctx.moveTo(-25, -15);
    ctx.lineTo(-30, -34);
    ctx.lineTo(-15, -24);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(25, -15);
    ctx.lineTo(30, -34);
    ctx.lineTo(15, -24);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#ffa94d';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cheeks / Muzzle
    ctx.fillStyle = '#fff9db';
    ctx.beginPath();
    ctx.ellipse(0, 10, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.ellipse(-12, -4, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(12, -4, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye shines
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-14, -6, 2, 0, Math.PI * 2);
    ctx.arc(10, -6, 2, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#f06595';
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(4, 4);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();

    // Whiskers
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(-36, 6);
    ctx.moveTo(-16, 12);
    ctx.lineTo(-34, 16);
    ctx.moveTo(16, 8);
    ctx.lineTo(36, 6);
    ctx.moveTo(16, 12);
    ctx.lineTo(34, 16);
    ctx.stroke();
  }

  // Cute cartoon fish
  private static drawFish(ctx: CanvasRenderingContext2D) {
    // Tail
    ctx.fillStyle = '#ff922b';
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-44, -20);
    ctx.quadraticCurveTo(-34, 0, -44, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.ellipse(4, 0, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White stripes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(18, -6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1864ab';
    ctx.beginPath();
    ctx.arc(20, -6, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(19, -8, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Fin
    ctx.fillStyle = '#ffa94d';
    ctx.beginPath();
    ctx.ellipse(-2, 12, 10, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cute cartoon chicken
  private static drawChicken(ctx: CanvasRenderingContext2D) {
    // Body
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 6, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Comb (red crest)
    ctx.fillStyle = '#fa5252';
    ctx.beginPath();
    ctx.arc(-8, -26, 7, 0, Math.PI * 2);
    ctx.arc(0, -30, 8, 0, Math.PI * 2);
    ctx.arc(8, -26, 7, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#fd7e14';
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(32, 2);
    ctx.lineTo(14, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wattle
    ctx.fillStyle = '#fa5252';
    ctx.beginPath();
    ctx.ellipse(14, 12, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.arc(6, -8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(5, -9, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Wing
    ctx.fillStyle = '#f1f3f5';
    ctx.beginPath();
    ctx.ellipse(-8, 8, 14, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cartoon butterfly
  private static drawButterfly(ctx: CanvasRenderingContext2D) {
    // Wings
    ctx.fillStyle = '#9775fa';
    // Top-left
    ctx.beginPath();
    ctx.ellipse(-18, -14, 18, 14, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Top-right
    ctx.beginPath();
    ctx.ellipse(18, -14, 18, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bottom wings
    ctx.fillStyle = '#da77f2';
    ctx.beginPath();
    ctx.ellipse(-14, 14, 13, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(14, 14, 13, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wing spots
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.arc(-18, -14, 5, 0, Math.PI * 2);
    ctx.arc(18, -14, 5, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#343a40';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Antennae
    ctx.beginPath();
    ctx.moveTo(-2, -20);
    ctx.quadraticCurveTo(-10, -32, -14, -28);
    ctx.moveTo(2, -20);
    ctx.quadraticCurveTo(10, -32, 14, -28);
    ctx.stroke();
  }

  // Cartoon cow
  private static drawCow(ctx: CanvasRenderingContext2D) {
    // Horns
    ctx.fillStyle = '#fcc419';
    ctx.beginPath();
    ctx.moveTo(-18, -20);
    ctx.quadraticCurveTo(-26, -34, -30, -30);
    ctx.lineTo(-20, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(18, -20);
    ctx.quadraticCurveTo(26, -34, 30, -30);
    ctx.lineTo(20, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -6, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Black spots
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.arc(-12, -18, 10, 0, Math.PI * 2);
    ctx.fill();

    // Muzzle (pink)
    ctx.fillStyle = '#ffc9c9';
    ctx.beginPath();
    ctx.roundRect(-22, 4, 44, 24, 12);
    ctx.fill();
    ctx.stroke();

    // Nostrils
    ctx.fillStyle = '#c92a2a';
    ctx.beginPath();
    ctx.ellipse(-8, 16, 3, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(8, 16, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.arc(-10, -8, 4.5, 0, Math.PI * 2);
    ctx.arc(10, -8, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cartoon flower
  private static drawFlower(ctx: CanvasRenderingContext2D) {
    // Stem
    ctx.strokeStyle = '#2b8a3e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(-4, 25, 0, 42);
    ctx.stroke();

    // Leaves
    ctx.fillStyle = '#51cf66';
    ctx.beginPath();
    ctx.ellipse(-14, 26, 12, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Petals
    ctx.lineWidth = 3;
    ctx.fillStyle = '#ff6b85';
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6;
      const px = Math.cos(angle) * 16;
      const py = Math.sin(angle) * 16 - 8;
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Flower center
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.arc(0, -8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cartoon tree
  private static drawTree(ctx: CanvasRenderingContext2D) {
    // Trunk
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-14, 40);
    ctx.lineTo(14, 40);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Foliage (fluffy green circles)
    ctx.fillStyle = '#40c057';
    ctx.beginPath();
    ctx.arc(0, -18, 22, 0, Math.PI * 2);
    ctx.arc(-18, -4, 18, 0, Math.PI * 2);
    ctx.arc(18, -4, 18, 0, Math.PI * 2);
    ctx.arc(-8, 6, 16, 0, Math.PI * 2);
    ctx.arc(8, 6, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#237834';
    ctx.stroke();
  }

  // Cartoon grass
  private static drawGrass(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#51cf66';
    ctx.beginPath();
    // Blade 1
    ctx.moveTo(-28, 30);
    ctx.quadraticCurveTo(-26, -10, -34, -26);
    ctx.quadraticCurveTo(-18, -8, -16, 30);
    // Blade 2
    ctx.quadraticCurveTo(-8, -18, -6, -34);
    ctx.quadraticCurveTo(0, -10, 2, 30);
    // Blade 3
    ctx.quadraticCurveTo(14, -12, 22, -30);
    ctx.quadraticCurveTo(22, 0, 24, 30);
    // Blade 4
    ctx.quadraticCurveTo(34, 4, 38, -14);
    ctx.quadraticCurveTo(36, 16, 34, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cartoon mango
  private static drawMango(ctx: CanvasRenderingContext2D) {
    // Leaf
    ctx.fillStyle = '#2f9e44';
    ctx.beginPath();
    ctx.ellipse(8, -24, 14, 7, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stem
    ctx.strokeStyle = '#5c3a1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, -28);
    ctx.stroke();

    // Mango Fruit
    ctx.lineWidth = 3;
    ctx.fillStyle = '#fab005';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.bezierCurveTo(-26, -14, -30, 16, -12, 30);
    ctx.bezierCurveTo(4, 38, 28, 28, 22, 8);
    ctx.bezierCurveTo(18, -12, 10, -16, 0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blush
    ctx.fillStyle = '#ff6b6b';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(-8, 6, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }

  // Cartoon rice
  private static drawRice(ctx: CanvasRenderingContext2D) {
    // Stalks
    ctx.strokeStyle = '#fab005';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.quadraticCurveTo(-14, 10, -24, -20);
    ctx.moveTo(0, 38);
    ctx.quadraticCurveTo(12, 8, 20, -22);
    ctx.stroke();

    // Rice grains
    ctx.fillStyle = '#ffe066';
    const grainCoords = [
      [-24, -20], [-20, -14], [-16, -8], [-12, -2],
      [20, -22], [16, -16], [12, -10], [8, -4]
    ];
    for (const [gx, gy] of grainCoords) {
      ctx.beginPath();
      ctx.ellipse(gx, gy, 7, 4, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Table (benda mati)
  private static drawTable(ctx: CanvasRenderingContext2D) {
    // Legs
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-26, 2, 7, 34);
    ctx.strokeRect(-26, 2, 7, 34);
    ctx.fillRect(19, 2, 7, 34);
    ctx.strokeRect(19, 2, 7, 34);

    // Tabletop
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(-36, -14, 72, 18, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Rock (benda mati)
  private static drawRock(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#868e96';
    ctx.beginPath();
    ctx.moveTo(-32, 24);
    ctx.lineTo(-26, -12);
    ctx.lineTo(-8, -26);
    ctx.lineTo(16, -22);
    ctx.lineTo(34, 4);
    ctx.lineTo(28, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Texture facets
    ctx.fillStyle = '#adb5bd';
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(-6, -4);
    ctx.lineTo(-8, -26);
    ctx.closePath();
    ctx.fill();
  }

  // Book (benda mati)
  private static drawBook(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#339af0';
    ctx.beginPath();
    ctx.roundRect(-28, -26, 56, 52, 6);
    ctx.fill();
    ctx.stroke();

    // Pages
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-22, -22, 48, 44);

    // Bookmark ribbon
    ctx.fillStyle = '#fa5252';
    ctx.fillRect(4, -22, 6, 24);
  }

  // Bird (benda hidup)
  private static drawBird(ctx: CanvasRenderingContext2D) {
    // Body
    ctx.fillStyle = '#4dabf7';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wing
    ctx.fillStyle = '#1c7ed6';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 14, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Beak
    ctx.fillStyle = '#fd7e14';
    ctx.beginPath();
    ctx.moveTo(18, -4);
    ctx.lineTo(32, 0);
    ctx.lineTo(18, 6);
    ctx.closePath();
    ctx.fill();

    // Eye
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.arc(12, -5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chair (benda mati)
  private static drawChair(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#d97706';
    // Backrest
    ctx.fillRect(-20, -32, 6, 42);
    ctx.strokeRect(-20, -32, 6, 42);
    ctx.fillRect(-20, -32, 34, 8);
    ctx.strokeRect(-20, -32, 34, 8);

    // Seat
    ctx.fillRect(-24, 6, 46, 8);
    ctx.strokeRect(-24, 6, 46, 8);

    // Legs
    ctx.fillRect(-20, 14, 6, 22);
    ctx.strokeRect(-20, 14, 6, 22);
    ctx.fillRect(16, 14, 6, 22);
    ctx.strokeRect(16, 14, 6, 22);
  }

  // Sun (word pair - hot)
  private static drawSun(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = '#f59f00';
    ctx.lineWidth = 3.5;

    // Rays
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const rx = Math.cos(angle) * 32;
      const ry = Math.sin(angle) * 32;
      ctx.beginPath();
      ctx.moveTo(rx * 0.7, ry * 0.7);
      ctx.lineTo(rx, ry);
      ctx.stroke();
    }

    // Sun circle
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute smiling face
    ctx.fillStyle = '#e67700';
    ctx.beginPath();
    ctx.arc(-6, -3, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -3, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 4, 6, 0, Math.PI);
    ctx.stroke();
  }

  // Ice (word pair - cold)
  private static drawIce(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#a5d8ff';
    ctx.strokeStyle = '#339af0';
    ctx.beginPath();
    ctx.roundRect(-24, -24, 48, 48, 8);
    ctx.fill();
    ctx.stroke();

    // Cube bevels
    ctx.fillStyle = '#d0ebff';
    ctx.beginPath();
    ctx.moveTo(-20, -20);
    ctx.lineTo(16, -20);
    ctx.lineTo(20, -12);
    ctx.lineTo(-14, -12);
    ctx.closePath();
    ctx.fill();

    // Sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Elephant (word pair - big)
  private static drawElephant(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#adb5bd';
    // Body
    ctx.beginPath();
    ctx.arc(0, 4, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear
    ctx.fillStyle = '#ced4da';
    ctx.beginPath();
    ctx.ellipse(-14, -4, 14, 18, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Trunk
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.quadraticCurveTo(34, 12, 28, 26);
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#212529';
    ctx.beginPath();
    ctx.arc(10, -6, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ant (word pair - small)
  private static drawAnt(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#343a40';
    // 3 segments
    ctx.beginPath();
    ctx.ellipse(-16, 0, 10, 8, 0, 0, Math.PI * 2); // Abdomen
    ctx.ellipse(0, 0, 7, 6, 0, 0, Math.PI * 2);    // Thorax
    ctx.ellipse(14, 0, 8, 7, 0, 0, Math.PI * 2);   // Head
    ctx.fill();

    // Legs
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#212529';
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(-4, -18);
    ctx.moveTo(0, 6);  ctx.lineTo(-4, 18);
    ctx.moveTo(6, -6); ctx.lineTo(8, -18);
    ctx.moveTo(6, 6);  ctx.lineTo(8, 18);
    ctx.stroke();
  }

  // Fire (word pair - hot)
  private static drawFire(ctx: CanvasRenderingContext2D) {
    // Outer flame
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.bezierCurveTo(24, -14, 30, 20, 18, 30);
    ctx.bezierCurveTo(4, 38, -26, 34, -20, 16);
    ctx.bezierCurveTo(-14, 2, -18, -14, 0, -32);
    ctx.closePath();
    ctx.fill();

    // Inner flame
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(12, -4, 16, 14, 8, 24);
    ctx.bezierCurveTo(0, 30, -12, 26, -10, 14);
    ctx.bezierCurveTo(-8, 4, -8, -4, 0, -14);
    ctx.closePath();
    ctx.fill();
  }
}
