/**
 * MITHILA MATSYA POND — AMBIENT FULL-PAGE BACKGROUND CANVAS (DARK MODE)
 * Clean background edition: no sound, no HUD buttons, no canvas border frame.
 * Extends across the entire document height from Hero sky/surface to Footer riverbed.
 */
(function () {
  const canvas = document.getElementById('pondCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const PALETTE = {
    skyTop: '#080E1A',
    skyBottom: '#111C33',
    waterBg: '#0B1426',
    waterTint: 'rgba(38, 108, 190, 0.16)',
    ray0: 'rgba(253, 190, 17, 0.18)',
    ray1: 'rgba(253, 190, 17, 0.045)',
    ink: '#070B12',
    headCream: '#F4EFE5',
    vermilion: '#E8196A',
    saffron: '#EE7B22',
    emerald: '#3B6E52',
    emeraldLight: '#5A7A56',
    cobalt: '#3A78C2',
    ochre: '#FDBE11',
    ochreLight: '#F3C86A',
    lotusPink: '#E8627F',
    lotusDeep: '#BD2B4D',
    sandFill: '#1B2842',
    sandHatch: 'rgba(244, 239, 229, 0.22)',
    laharStroke: 'rgba(92, 147, 209, 0.25)',
    laharInner: 'rgba(244, 239, 229, 0.08)',
    waveHighlight: 'rgba(244, 239, 229, 0.42)',
    ripple: 'rgba(92, 147, 209, ',
    rippleGold: 'rgba(253, 190, 17, ',
    foodFill: '#FDBE11',
    foodStroke: '#070B12'
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  const BORDER_MARGIN = 0;
  let paperGrainPattern = null;
  let lastFrameTime = 0;
  let rafId = null;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function isLowEndOrMobile() {
    return width < 768 || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  }

  function getFishSizeScale() {
    if (width < 480) return 0.56;
    if (width < 768) return 0.72;
    if (width < 1024) return 0.86;
    return 1.0;
  }

  let fishes = [];
  let frySchool = [];
  let foods = [];
  let ripples = [];
  let bubbles = [];
  let skyClouds = [];
  let skyBirds = [];
  let sideFlora = [];
  let pondPebbles = [];
  let riverShells = [];

  let lastPointerRipple = 0;
  let lastPointerPos = { x: -999, y: -999 };

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function getScaleBandColors() {
    return [PALETTE.vermilion, PALETTE.saffron, PALETTE.emerald, PALETTE.cobalt];
  }

  function getWaterSurfaceY() {
    const hero = document.getElementById('top');
    if (hero && hero.offsetHeight > 120) {
      return Math.round(hero.offsetTop + hero.offsetHeight * 0.5);
    }
    return Math.max(280, Math.min(480, window.innerHeight * 0.5));
  }

  function getFooterTopY() {
    const footer = document.querySelector('footer');
    return footer ? footer.offsetTop : height;
  }

  function getPondFloorY() {
    const footerTop = getFooterTopY();
    return Math.max(getWaterSurfaceY() + 300, footerTop - 48);
  }

  function buildPaperGrain() {
    const off = document.createElement('canvas');
    off.width = 128;
    off.height = 128;
    const octx = off.getContext('2d');
    const img = octx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 5;
    }
    octx.putImageData(img, 0, 0);
    paperGrainPattern = ctx.createPattern(off, 'repeat');
  }

  function resize() {
    const newW = document.documentElement.clientWidth || window.innerWidth;
    const newH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    if (newW === width && Math.abs(newH - height) < 4) return;
    width = newW;
    height = newH;
    const lowPower = isLowEndOrMobile();
    dpr = lowPower ? 1 : (height > 2400 ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 1.5));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!paperGrainPattern && !lowPower) buildPaperGrain();
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      setupEnvironmentDetails();
    }, 100);
  });

  if (typeof ResizeObserver === 'function' && document.body) {
    const ro = new ResizeObserver(() => {
      const prevH = height;
      const prevW = width;
      resize();
      if (Math.abs(height - prevH) > 40 || Math.abs(width - prevW) > 20) {
        setupEnvironmentDetails();
      }
    });
    ro.observe(document.body);
  }

  class Ripple {
    constructor(x, y, maxRadius = 75, isAccent = false, speed = 0.85) {
      this.x = x;
      this.y = y;
      this.radius = 4;
      this.maxRadius = maxRadius;
      this.isAccent = isAccent;
      this.speed = speed;
      this.alpha = 0.75;
    }
    update() {
      this.radius += this.speed;
      const p = this.radius / this.maxRadius;
      this.alpha = Math.max(0, 0.75 * (1 - p * p));
      return this.radius < this.maxRadius;
    }
    draw(ctx) {
      if (this.alpha <= 0.01) return;
      const col = this.isAccent ? PALETTE.rippleGold : PALETTE.ripple;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(this.x, this.y, this.radius, this.radius * 0.21, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `${col}${this.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.45;
      ctx.stroke();

      if (this.radius > 12) {
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.radius - 7, (this.radius - 7) * 0.21, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `${col}${(this.alpha * 0.52).toFixed(3)})`;
        ctx.lineWidth = 0.95;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  class FoodMorsel {
    constructor(x, y, forceSurface = false) {
      const surfaceY = getWaterSurfaceY();
      this.x = x + rand(-16, 16);
      this.y = forceSurface ? surfaceY + rand(2, 8) : Math.max(surfaceY + 4, y + rand(-8, 8));
      this.vy = rand(0.32, 0.58);
      this.size = rand(3.6, 5.4);
      this.angle = rand(0, Math.PI * 2);
      this.phase = rand(0, Math.PI * 2);
      this.life = 1.0;
      this.eaten = false;
    }
    update(time) {
      const pad = 22;
      const floorY = getPondFloorY() - 6;
      const surfaceY = getWaterSurfaceY() + 4;

      if (this.y < floorY) {
        this.y += this.vy;
        this.x += Math.sin(time * 0.003 + this.phase) * 0.28;
      } else {
        this.y = floorY;
      }
      if (this.y < surfaceY) this.y = surfaceY;

      this.x = Math.max(pad, Math.min(width - pad, this.x));
      this.life -= 0.00045;
      return !this.eaten && this.life > 0;
    }
    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.globalAlpha = Math.min(1, this.life * 2.2);

      ctx.beginPath();
      ctx.ellipse(0, 0, this.size, this.size * 0.62, 0, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.foodFill;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = PALETTE.foodStroke;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.foodStroke;
      ctx.fill();
      ctx.restore();
    }
  }

  class AirBubble {
    constructor() {
      this.reset(true);
    }
    reset(randomY = false) {
      const pad = 40;
      this.x = rand(pad, Math.max(pad + 50, width - pad));
      this.y = randomY ? rand(getWaterSurfaceY() + 20, getPondFloorY() - 10) : getPondFloorY() - 8;
      this.r = rand(2.2, 5.2);
      this.speed = rand(0.45, 1.05);
      this.phase = rand(0, Math.PI * 2);
    }
    update(time) {
      this.y -= this.speed;
      this.x += Math.sin(time * 0.003 + this.phase) * 0.35;
      if (this.y <= getWaterSurfaceY() + 3) {
        if (Math.random() < 0.28) {
          ripples.push(new Ripple(this.x, getWaterSurfaceY(), 24, false, 0.55));
        }
        this.reset(false);
      }
    }
    draw(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.headCream;
      ctx.globalAlpha = 0.52;
      ctx.fill();
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(this.x - this.r * 0.3, this.y - this.r * 0.3, this.r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.ink;
      ctx.fill();
      ctx.restore();
    }
  }

  class MithilaFry {
    constructor(idx) {
      const pad = 60;
      this.x = rand(pad, Math.max(pad + 80, width - pad));
      this.y = rand(getWaterSurfaceY() + 45, getPondFloorY() - 35);
      this.dir = Math.random() < 0.5 ? 1 : -1;
      this.facing = this.dir;
      this.speed = rand(0.65, 0.95);
      this.phase = rand(0, Math.PI * 2);
      this.idx = idx;
    }
    update(time) {
      const pad = 55;
      const minY = getWaterSurfaceY() + 35;
      const maxY = getPondFloorY() - 30;

      this.x += this.dir * this.speed;
      this.y += Math.sin(time * 0.0025 + this.phase) * 0.25;
      this.y = Math.max(minY, Math.min(maxY, this.y));

      if (this.x < pad) this.dir = 1;
      if (this.x > width - pad) this.dir = -1;
      this.facing += (this.dir - this.facing) * 0.08;
    }
    draw(ctx, time) {
      const tailWag = Math.sin(time * 0.012 + this.phase) * 2.2;
      const col = getScaleBandColors()[this.idx % 4];
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(this.facing, 1);

      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-17, -5 + tailWag);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-17, 5 + tailWag);
      ctx.closePath();
      ctx.fillStyle = PALETTE.ochre;
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.quadraticCurveTo(0, -6.5, -11, 0);
      ctx.quadraticCurveTo(0, 6.5, 12, 0);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(6.5, -0.6, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.headCream;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6.7, -0.6, 0.8, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.ink;
      ctx.fill();

      ctx.restore();
    }
  }

  class MithilaFish {
    constructor(x, y, scale = 1, colorOffset = 0) {
      this.scale = scale;
      this.colorOffset = colorOffset;
      this.sideX = x;
      this.sideY = Math.max(getWaterSurfaceY() + 55, Math.min(getPondFloorY() - 55, y));
      this.sideDir = Math.random() < 0.5 ? 1 : -1;
      this.facingScale = this.sideDir;
      this.baseSpeed = rand(1.05, 1.48);
      this.maxSpeed = 2.65;
      this.sideVx = this.sideDir * this.baseSpeed * 1.15;
      this.sideVy = 0;

      this.bobPhase = rand(0, Math.PI * 2);
      this.swimPhase = rand(0, Math.PI * 2);
      this.swimFreq = rand(0.082, 0.112);
      this.wanderTimer = Math.floor(rand(0, 180));
    }

    getPaletteSequence() {
      const base = getScaleBandColors();
      const seq = [];
      for (let i = 0; i < 4; i++) seq.push(base[(i + this.colorOffset) % 4]);
      return seq;
    }

    update(allFishes, foodList, time) {
      this.wanderTimer++;
      const surfaceY = getWaterSurfaceY();
      const floorY = getPondFloorY();
      const minY = surfaceY + 48 * this.scale;
      const maxY = floorY - 48 * this.scale;
      const padX = 95 * this.scale;

      this.swimPhase += this.swimFreq * 1.05;

      let nearestFood = null;
      let minFoodDist = 300;
      for (let f of foodList) {
        if (f.eaten) continue;
        const d = Math.hypot(f.x - this.sideX, f.y - this.sideY);
        if (d < minFoodDist) {
          minFoodDist = d;
          nearestFood = f;
        }
      }

      let desiredVx = this.sideDir * this.baseSpeed * 1.25;
      let desiredVy = Math.sin(time * 0.0018 + this.bobPhase) * 0.36;

      if (nearestFood) {
        const dx = nearestFood.x - this.sideX;
        const dy = nearestFood.y - this.sideY;
        if (Math.abs(dx) > 12) this.sideDir = dx >= 0 ? 1 : -1;
        const dist = Math.max(1, Math.hypot(dx, dy));
        desiredVx = (dx / dist) * this.maxSpeed * 0.94;
        desiredVy = (dy / dist) * this.maxSpeed * 0.74;

        const mouthX = this.sideX + this.facingScale * 50 * this.scale;
        const mouthY = this.sideY - 2 * this.scale;
        if (Math.hypot(nearestFood.x - mouthX, nearestFood.y - mouthY) < 25 * this.scale) {
          nearestFood.eaten = true;
          ripples.push(new Ripple(nearestFood.x, surfaceY, 44, true, 0.78));
        }
      } else {
        if (this.wanderTimer % 260 === 0 && Math.random() < 0.45) {
          this.sideDir *= -1;
        }
        for (let other of allFishes) {
          if (other === this) continue;
          const dx = this.sideX - other.sideX;
          const dy = this.sideY - other.sideY;
          const d = Math.hypot(dx, dy);
          if (d > 0 && d < 80) {
            desiredVy += (dy / d) * 0.68;
          }
        }
      }

      if (this.sideX < padX) {
        this.sideDir = 1;
        desiredVx = Math.abs(desiredVx);
      } else if (this.sideX > width - padX) {
        this.sideDir = -1;
        desiredVx = -Math.abs(desiredVx);
      }

      this.facingScale += (this.sideDir - this.facingScale) * 0.085;
      this.sideVx += (desiredVx - this.sideVx) * 0.04;
      this.sideVy += (desiredVy - this.sideVy) * 0.045;

      this.sideX += this.sideVx;
      this.sideY = Math.max(minY, Math.min(maxY, this.sideY + this.sideVy));
    }

    draw(ctx) {
      const s = this.scale * 1.14 * getFishSizeScale();
      const colors = this.getPaletteSequence();
      const tailWag = Math.sin(this.swimPhase) * 4.6 * s;
      const finFlutter = Math.sin(this.swimPhase - 0.8) * 0.14;
      const pitch = Math.max(-0.22, Math.min(0.22, this.sideVy * 0.08)) * this.facingScale;

      ctx.save();
      ctx.translate(this.sideX, this.sideY);
      ctx.scale(this.facingScale, 1);
      ctx.rotate(pitch);

      const snoutX = 56 * s;
      const snoutY = 2 * s;
      const tailBaseX = -46 * s;
      const tailBaseY = 2 * s + tailWag * 0.35;

      // Dorsal Fin
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-4 * s, -22 * s);
      ctx.quadraticCurveTo(-16 * s, -39 * s, -32 * s, -33 * s);
      ctx.quadraticCurveTo(-27 * s, -23 * s, -24 * s, -17 * s);
      ctx.closePath();
      ctx.fillStyle = colors[1];
      ctx.fill();
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      for (let r = 0; r < 5; r++) {
        const t = r / 4;
        ctx.moveTo((-8 - t * 14) * s, -20 * s);
        ctx.lineTo((-14 - t * 16) * s, (-34 + t * 3) * s);
      }
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();

      // Tail Lobes
      ctx.save();
      ctx.translate(tailBaseX, tailBaseY);
      ctx.rotate(Math.sin(this.swimPhase - 1.5) * 0.15);

      const tailLobes = [
        { y0: -7, cp1x: -16, cp1y: -18, cp2x: -28, cp2y: -28, endX: -36, endY: -24, w: 6.5 },
        { y0: -2.5, cp1x: -18, cp1y: -7, cp2x: -30, cp2y: -12, endX: -40, endY: -8, w: 6.2 },
        { y0: 2.5, cp1x: -18, cp1y: 7, cp2x: -30, cp2y: 12, endX: -40, endY: 8, w: 6.2 },
        { y0: 7, cp1x: -16, cp1y: 18, cp2x: -28, cp2y: 28, endX: -36, endY: 24, w: 6.5 }
      ];

      tailLobes.forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(-2 * s, (l.y0 - l.w * 0.45) * s);
        ctx.bezierCurveTo(l.cp1x * s, (l.cp1y - l.w * 0.5) * s, l.cp2x * s, (l.cp2y - l.w * 0.45) * s, l.endX * s, l.endY * s);
        ctx.bezierCurveTo(l.cp2x * s, (l.cp2y + l.w * 0.55) * s, l.cp1x * s, (l.cp1y + l.w * 0.5) * s, -2 * s, (l.y0 + l.w * 0.45) * s);
        ctx.closePath();

        ctx.fillStyle = PALETTE.ochre;
        ctx.fill();
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = PALETTE.ink;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-4 * s, l.y0 * s);
        ctx.bezierCurveTo(l.cp1x * s, l.cp1y * s, l.cp2x * s, l.cp2y * s, l.endX * 0.92 * s, l.endY * s);
        ctx.lineWidth = 1.0;
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.roundRect(-6 * s, -10.5 * s, 9 * s, 21 * s, 3.5 * s);
      ctx.fillStyle = PALETTE.headCream;
      ctx.fill();
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-1.5 * s, -10 * s);
      ctx.lineTo(-1.5 * s, 10 * s);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      for (let dy = -6.5; dy <= 6.6; dy += 4.3) {
        ctx.beginPath();
        ctx.arc(-3.6 * s, dy * s, 1.15 * s, 0, Math.PI * 2);
        ctx.arc(0.8 * s, dy * s, 1.15 * s, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.ink;
        ctx.fill();
      }
      ctx.restore();

      const traceSideTorso = () => {
        ctx.beginPath();
        ctx.moveTo(snoutX, snoutY);
        ctx.bezierCurveTo(32 * s, -26 * s, -14 * s, -28 * s, tailBaseX, tailBaseY - 9 * s);
        ctx.lineTo(tailBaseX, tailBaseY + 9 * s);
        ctx.bezierCurveTo(-16 * s, 24 * s, 24 * s, 24 * s, snoutX, snoutY);
        ctx.closePath();
      };

      traceSideTorso();
      ctx.fillStyle = PALETTE.headCream;
      ctx.fill();

      ctx.save();
      traceSideTorso();
      ctx.clip();

      const scaleCols = 9;
      const scaleRows = 5;
      const scaleR = 6.2 * s;

      for (let col = scaleCols - 1; col >= 0; col--) {
        const tCol = col / (scaleCols - 1);
        const baseX = (18 - tCol * 60) * s;
        const archTopY = (-22 + Math.pow(tCol - 0.35, 2) * 26) * s;
        const bandColor = colors[col % 4];

        for (let row = 0; row < scaleRows; row++) {
          const sy = archTopY + row * (scaleR * 1.12);
          const sx = baseX + (row % 2) * (scaleR * 0.45);

          ctx.beginPath();
          ctx.arc(sx, sy, scaleR, -Math.PI * 0.65, Math.PI * 0.65);
          ctx.closePath();
          ctx.fillStyle = bandColor;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(sx - 1.4 * s, sy, scaleR * 0.55, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      const ribbonBands = 11;
      const ribStartX = 18 * s;
      const ribEndX = -45 * s;
      const ribStep = (ribEndX - ribStartX) / ribbonBands;

      for (let b = 0; b < ribbonBands; b++) {
        const x0 = ribStartX + b * ribStep;
        const x1 = x0 + ribStep;
        const midX = (x0 + x1) * 0.5;
        const norm = b / ribbonBands;

        const wave0 = Math.sin(norm * Math.PI * 1.35) * 4.5 * s;
        const wave1 = Math.sin(((b + 1) / ribbonBands) * Math.PI * 1.35) * 4.5 * s;

        const topY0 = (4 - norm * 6) * s + wave0;
        const topY1 = (4 - ((b + 1) / ribbonBands) * 6) * s + wave1;
        const botY0 = (21 - norm * 11) * s + wave0 * 0.6;
        const botY1 = (21 - ((b + 1) / ribbonBands) * 11) * s + wave1 * 0.6;

        ctx.beginPath();
        ctx.moveTo(x0, topY0);
        ctx.lineTo(x1, topY1);
        ctx.quadraticCurveTo(x1 + 3.5 * s, (topY1 + botY1) * 0.5, x1, botY1);
        ctx.lineTo(x0, botY0);
        ctx.quadraticCurveTo(x0 + 3.5 * s, (topY0 + botY0) * 0.5, x0, topY0);
        ctx.closePath();

        ctx.fillStyle = colors[b % 4];
        ctx.fill();
        ctx.lineWidth = 1.65;
        ctx.strokeStyle = PALETTE.ink;
        ctx.stroke();

        const innerTop0 = topY0 + 3.2 * s;
        const innerTop1 = topY1 + 3.2 * s;
        const innerBot0 = botY0 - 3.2 * s;
        const innerBot1 = botY1 - 3.2 * s;

        if (innerBot0 - innerTop0 > 2.5 * s) {
          ctx.beginPath();
          ctx.moveTo(x0, innerTop0);
          ctx.lineTo(x1, innerTop1);
          ctx.lineTo(x1, innerBot1);
          ctx.lineTo(x0, innerBot0);
          ctx.closePath();
          ctx.fillStyle = PALETTE.headCream;
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(midX - 2.2 * s, innerTop0);
          ctx.lineTo(midX + 1.8 * s, innerBot0);
          ctx.moveTo(x0 - 1.2 * s, innerTop0);
          ctx.lineTo(midX - 1.0 * s, innerBot0);
          ctx.lineWidth = 1.05;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.moveTo(snoutX, snoutY);
      ctx.lineTo(20 * s, -26 * s);
      ctx.quadraticCurveTo(10 * s, 0, 20 * s, 26 * s);
      ctx.closePath();
      ctx.fillStyle = PALETTE.headCream;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(38 * s, 0, 24 * s, Math.PI * 0.68, Math.PI * 1.32);
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(43 * s, 0, 24 * s, Math.PI * 0.68, Math.PI * 1.32);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      for (let a = 0.74; a <= 1.27; a += 0.085) {
        const rad = a * Math.PI;
        const gx = 40.5 * s + Math.cos(rad) * 24 * s;
        const gy = Math.sin(rad) * 24 * s;

        ctx.beginPath();
        ctx.arc(gx, gy, 1.3 * s, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.ink;
        ctx.fill();
      }

      ctx.restore();

      traceSideTorso();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(snoutX - 1 * s, snoutY);
      ctx.quadraticCurveTo(47 * s, 6.5 * s, 40 * s, 5.5 * s);
      ctx.quadraticCurveTo(47 * s, 3.0 * s, snoutX - 1 * s, snoutY);
      ctx.fillStyle = PALETTE.vermilion;
      ctx.fill();
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      const eyeX = 33 * s;
      const eyeY = -3.2 * s;
      const eyeR = 6.2 * s;

      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.headCream;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeR * 0.74, 0, Math.PI * 2);
      ctx.lineWidth = 0.95;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(eyeX + 0.5 * s, eyeY, eyeR * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.ink;
      ctx.fill();

      ctx.save();
      ctx.translate(15 * s, 14 * s);
      ctx.rotate(finFlutter);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8 * s, 16 * s, -22 * s, 14 * s);
      ctx.quadraticCurveTo(-15 * s, 5 * s, -11 * s, 0);
      ctx.closePath();
      ctx.fillStyle = PALETTE.ochre;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-3 * s, 2 * s);
      ctx.lineTo(-17 * s, 11 * s);
      ctx.moveTo(-6 * s, 1 * s);
      ctx.lineTo(-13 * s, 6 * s);
      ctx.lineWidth = 0.95;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }
  }

  function setupEnvironmentDetails() {
    const isTiny = width < 420;
    const isMobile = width < 640;
    const isCompact = width < 960;

    skyClouds = [];

    skyBirds = isTiny
      ? [{ x: width * 0.65, yRatio: 0.38, scale: 0.72, speed: 0.20, phase: 0.4 }]
      : isMobile
      ? [
          { x: width * 0.28, yRatio: 0.44, scale: 0.78, speed: 0.22, phase: 0.4 },
          { x: width * 0.68, yRatio: 0.34, scale: 0.7, speed: 0.19, phase: 2.2 }
        ]
      : [
          { x: width * 0.32, yRatio: 0.48, scale: 0.9, speed: 0.24, phase: 0.4 },
          { x: width * 0.38, yRatio: 0.41, scale: 0.72, speed: 0.24, phase: 1.5 },
          { x: width * 0.62, yRatio: 0.32, scale: 0.82, speed: 0.20, phase: 2.6 }
        ];

    if (isTiny) {
      sideFlora = [
        { nx: 0.14, type: 'lotus', heightRatio: 1.0, phase: 0.4, scale: 0.78 }
      ];
    } else if (isMobile) {
      sideFlora = [
        { nx: 0.13, type: 'lotus', heightRatio: 1.0, phase: 0.4, scale: 0.82 },
        { nx: 0.87, type: 'reed', heightRatio: 0.58, phase: 2.8, scale: 0.84 }
      ];
    } else if (isCompact) {
      sideFlora = [
        { nx: 0.10, type: 'lotus', heightRatio: 1.0, phase: 0.4, scale: 0.95 },
        { nx: 0.22, type: 'reed', heightRatio: 0.62, phase: 1.5, scale: 0.92 },
        { nx: 0.50, type: 'pad', heightRatio: 1.0, phase: 2.3, scale: 0.9 },
        { nx: 0.80, type: 'lotus', heightRatio: 1.0, phase: 3.1, scale: 0.96 },
        { nx: 0.90, type: 'reed', heightRatio: 0.64, phase: 4.2, scale: 0.95 }
      ];
    } else {
      sideFlora = [
        { nx: 0.11, type: 'lotus', heightRatio: 1.0, phase: 0.4, scale: 1.05 },
        { nx: 0.16, type: 'bud', heightRatio: 1.0, phase: 0.9, scale: 0.88 },
        { nx: 0.21, type: 'reed', heightRatio: 0.64, phase: 1.5, scale: 1.0 },
        { nx: 0.31, type: 'pad', heightRatio: 1.0, phase: 2.3, scale: 1.0 },
        { nx: 0.44, type: 'ribbonWeed', heightRatio: 0.48, phase: 1.1, scale: 0.95 },
        { nx: 0.58, type: 'reed', heightRatio: 0.58, phase: 2.8, scale: 0.92 },
        { nx: 0.72, type: 'pad', heightRatio: 1.0, phase: 3.6, scale: 1.05 },
        { nx: 0.81, type: 'lotus', heightRatio: 1.0, phase: 3.1, scale: 1.1 },
        { nx: 0.86, type: 'bud', heightRatio: 1.0, phase: 3.9, scale: 0.85 },
        { nx: 0.91, type: 'reed', heightRatio: 0.68, phase: 4.2, scale: 1.05 }
      ];
    }

    const pebbleCount = Math.max(6, Math.min(32, Math.round(width / 42)));
    pondPebbles = [];
    for (let i = 0; i < pebbleCount; i++) {
      pondPebbles.push({
        nx: (i + 0.5) / pebbleCount + rand(-0.008, 0.008),
        rx: rand(10, 20) * (isMobile ? 0.75 : 1),
        ry: rand(5, 10) * (isMobile ? 0.78 : 1),
        colorIdx: i % 5
      });
    }

    riverShells = isTiny
      ? [{ nx: 0.76, scale: 0.78, flip: -1 }]
      : isMobile
      ? [
          { nx: 0.22, scale: 0.82, flip: 1 },
          { nx: 0.78, scale: 0.8, flip: -1 }
        ]
      : [
          { nx: 0.26, scale: 1.0, flip: 1 },
          { nx: 0.64, scale: 0.88, flip: -1 },
          { nx: 0.88, scale: 0.95, flip: 1 }
        ];

    const targetBubbles = isMobile ? Math.max(8, Math.min(18, Math.round(height / 240))) : Math.max(20, Math.min(44, Math.round(height / 115)));
    while (bubbles.length < targetBubbles) bubbles.push(new AirBubble());
    if (bubbles.length > targetBubbles) bubbles.length = targetBubbles;

    const targetFry = isMobile ? Math.max(5, Math.min(12, Math.round(height / 360))) : Math.max(10, Math.min(24, Math.round(height / 190)));
    while (frySchool.length < targetFry) frySchool.push(new MithilaFry(frySchool.length));
    if (frySchool.length > targetFry) frySchool.length = targetFry;

    const targetFish = isMobile ? Math.max(5, Math.min(10, Math.round(height / 480))) : Math.max(10, Math.min(18, Math.round(height / 270)));
    while (fishes.length < targetFish) {
      const idx = fishes.length;
      const minY = getWaterSurfaceY() + 60;
      const maxY = Math.max(minY + 60, getPondFloorY() - 60);
      const bandY = minY + ((idx % 6) / 6) * (maxY - minY) + rand(0, (maxY - minY) / 7);
      spawnFish(undefined, Math.min(maxY, bandY), idx);
    }
    if (fishes.length > targetFish) fishes.length = targetFish;
  }

  function initPond() {
    resize();
    fishes = [];
    const isMobile = width < 640;
    const initialFish = isMobile ? Math.max(5, Math.min(10, Math.round(height / 480))) : Math.max(10, Math.min(18, Math.round(height / 270)));
    const minY = getWaterSurfaceY() + 60;
    const maxY = Math.max(minY + 60, getPondFloorY() - 60);
    for (let i = 0; i < initialFish; i++) {
      const bandY = minY + (i / initialFish) * (maxY - minY);
      spawnFish(undefined, bandY, i);
    }
    setupEnvironmentDetails();
  }

  function spawnFish(x, y, idx = fishes.length) {
    const padX = 95;
    const minY = getWaterSurfaceY() + 52;
    const maxY = getPondFloorY() - 52;
    const fx = x !== undefined ? x : rand(padX, Math.max(padX + 60, width - padX));
    const fy = y !== undefined ? y : rand(minY, Math.max(minY + 40, maxY));
    const scale = rand(0.84, 1.14);
    fishes.push(new MithilaFish(fx, fy, scale, idx % 4));
  }

  function drawDaylightSky(ctx, time, surfaceY) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, surfaceY);
    skyGrad.addColorStop(0, PALETTE.skyTop);
    skyGrad.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, surfaceY);

    skyBirds.forEach((b) => {
      b.x += b.speed;
      if (b.x > width + 50) b.x = -50;
      const by = Math.max(24, surfaceY * b.yRatio + Math.sin(time * 0.002 + b.phase) * 3);
      const wingFlap = Math.sin(time * 0.0075 + b.phase) * 5 * b.scale;
      drawMithilaBird(ctx, b.x, by, b.scale, wingFlap);
    });
  }

  function drawMithilaCloud(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    ctx.beginPath();
    ctx.moveTo(-34, 8);
    ctx.arc(-20, 4, 13, Math.PI * 0.85, Math.PI * 1.85);
    ctx.arc(-3, -4, 16, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(16, 2, 13, Math.PI * 1.15, Math.PI * 0.15);
    ctx.closePath();

    ctx.fillStyle = PALETTE.headCream;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(34, 98, 173, 0.18)';
    ctx.fillRect(-40, 0, 80, 14);
    ctx.beginPath();
    for (let hx = -30; hx <= 30; hx += 5) {
      ctx.moveTo(hx, 8);
      ctx.lineTo(hx + 3, 1);
    }
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = PALETTE.cobalt;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawMithilaBird(ctx, x, y, s, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    ctx.beginPath();
    ctx.moveTo(-14, -4 + flap);
    ctx.quadraticCurveTo(-6, -9, 0, -2);
    ctx.quadraticCurveTo(6, -9, 14, -4 + flap);
    ctx.quadraticCurveTo(6, -5, 0, 1);
    ctx.quadraticCurveTo(-6, -5, -14, -4 + flap);
    ctx.closePath();

    ctx.fillStyle = PALETTE.cobalt;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();
    ctx.restore();
  }

  function drawDaylightPondEnvironment(ctx, time) {
    const surfaceY = getWaterSurfaceY();
    const floorY = getPondFloorY();

    drawDaylightSky(ctx, time, surfaceY);

    ctx.fillStyle = PALETTE.waterBg;
    ctx.fillRect(0, surfaceY, width, height - surfaceY);
    ctx.fillStyle = PALETTE.waterTint;
    ctx.fillRect(0, surfaceY, width, floorY - surfaceY);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, surfaceY, width, floorY - surfaceY);
    ctx.clip();

    const sunOriginX = width * 0.86;
    const beamTargets = width < 480
      ? [0.54]
      : width < 768
      ? [0.34, 0.68]
      : width < 1100
      ? [0.24, 0.50, 0.74]
      : [0.18, 0.36, 0.54, 0.72];
    beamTargets.forEach((ratio, idx) => {
      const topX = sunOriginX - (1 - ratio) * width * 0.45 + Math.sin(time * 0.0007 + idx) * 14;
      const botX = ratio * width - (width < 480 ? 12 : 40);
      const beamW = (width < 480 ? 32 : width < 768 ? 38 : 46) + idx * 10;

      const rayGrad = ctx.createLinearGradient(topX, surfaceY, botX, floorY);
      rayGrad.addColorStop(0, PALETTE.ray0);
      rayGrad.addColorStop(0.65, PALETTE.ray1);
      rayGrad.addColorStop(1, 'rgba(255, 250, 232, 0)');

      ctx.beginPath();
      ctx.moveTo(topX - beamW * 0.35, surfaceY);
      ctx.lineTo(topX + beamW * 0.35, surfaceY);
      ctx.lineTo(botX + beamW * 1.15, floorY);
      ctx.lineTo(botX - beamW * 1.15, floorY);
      ctx.closePath();
      ctx.fillStyle = rayGrad;
      ctx.fill();
    });

    const stepX = width < 640 ? 112 : 84;
    const stepY = width < 640 ? 68 : 52;
    const driftX = Math.sin(time * 0.0005) * 12;
    const viewTop = Math.max(surfaceY, window.scrollY - 120);
    const viewBot = Math.min(floorY, window.scrollY + window.innerHeight + 120);
    const startRow = Math.max(0, Math.floor((viewTop - surfaceY) / stepY) - 1);
    const endRow = Math.min(Math.ceil((floorY - surfaceY) / stepY) + 1, Math.ceil((viewBot - surfaceY) / stepY) + 1);
    ctx.lineWidth = 1.15;
    for (let row = startRow; row <= endRow; row++) {
      const offset = (row % 2) * (stepX * 0.5);
      for (let col = -1; col < width / stepX + 2; col++) {
        const cx = col * stepX + offset + driftX;
        const cy = surfaceY + row * stepY;
        ctx.beginPath();
        ctx.arc(cx, cy, 36, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.strokeStyle = PALETTE.laharStroke;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 29, 0.16 * Math.PI, 0.84 * Math.PI);
        ctx.strokeStyle = PALETTE.laharInner;
        ctx.stroke();
      }
    }
    ctx.restore();

    sideFlora.forEach((item) => {
      const baseX = item.nx * width;
      const sway = Math.sin(time * 0.0012 + item.phase) * 15;

      if (item.type === 'lotus' || item.type === 'bud' || item.type === 'pad') {
        const topY = surfaceY;
        const topX = baseX + sway * 0.55;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(baseX, floorY);
        ctx.bezierCurveTo(
          baseX + sway,
          floorY - (floorY - topY) * 0.35,
          topX - sway * 0.75,
          topY + (floorY - topY) * 0.35,
          topX,
          topY
        );
        ctx.lineWidth = 4.4;
        ctx.strokeStyle = PALETTE.emerald;
        ctx.stroke();
        ctx.lineWidth = 1.45;
        ctx.strokeStyle = PALETTE.ink;
        ctx.stroke();

        const midStemX = (baseX + topX) * 0.5 + sway * 0.15;
        const midStemY = (floorY + topY) * 0.52;
        ctx.beginPath();
        ctx.ellipse(midStemX + 8, midStemY, 9, 4, -0.35, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.emeraldLight;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.stroke();

        if (item.type === 'lotus') {
          ctx.translate(topX, topY - 3);
          ctx.scale(item.scale, item.scale);
          drawSideProfileLotus(ctx, 27);
        } else if (item.type === 'bud') {
          ctx.translate(topX, topY - 12);
          ctx.scale(item.scale, item.scale);
          drawSideProfileLotusBud(ctx, 18);
        } else {
          ctx.translate(topX, topY);
          ctx.scale(item.scale, item.scale);
          ctx.beginPath();
          ctx.ellipse(0, 0, 30, 7.5, 0, 0, Math.PI * 2);
          ctx.fillStyle = PALETTE.emerald;
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-18, 0);
          ctx.lineTo(18, 0);
          ctx.moveTo(0, -4);
          ctx.lineTo(0, 4);
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
        ctx.restore();
      } else if (item.type === 'reed') {
        const bladeH = (floorY - surfaceY) * item.heightRatio;
        [-13, 0, 13].forEach((dx, idx) => {
          const tipX = baseX + dx + sway * (0.85 + idx * 0.15);
          const tipY = floorY - bladeH * (0.78 + (idx % 2) * 0.24);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(baseX + dx - 3.5, floorY);
          ctx.quadraticCurveTo(baseX + dx + sway * 0.4, floorY - bladeH * 0.5, tipX, tipY);
          ctx.quadraticCurveTo(baseX + dx + 5.5 + sway * 0.4, floorY - bladeH * 0.5, baseX + dx + 4.5, floorY);
          ctx.closePath();
          ctx.fillStyle = idx === 1 ? PALETTE.emerald : PALETTE.ochre;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(baseX + dx + 0.5, floorY - 3);
          ctx.quadraticCurveTo(baseX + dx + sway * 0.35, floorY - bladeH * 0.48, tipX, tipY + 4);
          ctx.lineWidth = 0.85;
          ctx.stroke();
          ctx.restore();
        });
      } else if (item.type === 'ribbonWeed') {
        const ribbonH = (floorY - surfaceY) * item.heightRatio;
        [-8, 8].forEach((dx, idx) => {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(baseX + dx, floorY);
          const steps = 6;
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const wx = baseX + dx + Math.sin(time * 0.002 + item.phase + t * 4 + idx) * (8 * t);
            const wy = floorY - ribbonH * t;
            ctx.lineTo(wx, wy);
          }
          ctx.lineWidth = 5.5;
          ctx.lineCap = 'round';
          ctx.strokeStyle = PALETTE.emeraldLight;
          ctx.stroke();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();
          ctx.restore();
        });
      }
    });

    drawHoveringDragonfly(ctx, time, surfaceY);

    ctx.save();
    const waveStep = 36;
    const waveShift = (time * 0.025) % waveStep;

    ctx.beginPath();
    ctx.moveTo(0, surfaceY - 1.5);
    for (let x = -waveStep; x <= width + waveStep; x += waveStep) {
      const wx = x + waveShift;
      ctx.quadraticCurveTo(wx + waveStep * 0.5, surfaceY - 10, wx + waveStep, surfaceY - 1.5);
    }
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = PALETTE.waveHighlight;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, surfaceY);
    for (let x = -waveStep; x <= width + waveStep; x += waveStep) {
      const wx = x + waveShift;
      ctx.quadraticCurveTo(wx + waveStep * 0.5, surfaceY - 8, wx + waveStep, surfaceY);
    }
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PALETTE.cobalt;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, surfaceY + 4.5);
    for (let x = -waveStep; x <= width + waveStep; x += waveStep) {
      const wx = x + waveShift;
      ctx.quadraticCurveTo(wx + waveStep * 0.5, surfaceY - 3.5, wx + waveStep, surfaceY + 4.5);
    }
    ctx.lineWidth = 1.35;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();
    ctx.restore();

    const colors = getScaleBandColors().concat([PALETTE.ochre]);
    ctx.save();
    pondPebbles.forEach((p) => {
      const px = p.nx * width;
      ctx.beginPath();
      ctx.ellipse(px, floorY + 2, p.rx, p.ry, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = colors[p.colorIdx];
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(px - p.rx * 0.4, floorY - p.ry * 0.6);
      ctx.lineTo(px - p.rx * 0.2, floorY + 1);
      ctx.moveTo(px + p.rx * 0.1, floorY - p.ry * 0.7);
      ctx.lineTo(px + p.rx * 0.3, floorY + 1);
      ctx.lineWidth = 1.0;
      ctx.stroke();
    });

    riverShells.forEach((sh, i) => {
      drawMithilaShankha(ctx, sh.nx * width, floorY - 7 * sh.scale, sh.scale, sh.flip, i === 1 ? PALETTE.ochreLight : PALETTE.headCream);
    });

    const footerTop = getFooterTopY();
    ctx.fillStyle = PALETTE.sandFill;
    ctx.fillRect(0, floorY, width, Math.max(0, footerTop - floorY));

    ctx.beginPath();
    for (let x = 0; x < width; x += 14) {
      ctx.moveTo(x, floorY + 5);
      ctx.lineTo(x + 8, footerTop);
    }
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = PALETTE.sandHatch;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.lineWidth = 2.0;
    ctx.strokeStyle = 'rgba(244, 239, 229, 0.42)';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, floorY + 5);
    ctx.lineTo(width, floorY + 5);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = PALETTE.ochre;
    ctx.stroke();
    ctx.restore();
  }

  function drawSideProfileLotus(ctx, r) {
    const petals = [
      { angle: -0.78, len: r * 0.95, wid: r * 0.34, fill: PALETTE.lotusDeep },
      { angle: 0.78, len: r * 0.95, wid: r * 0.34, fill: PALETTE.lotusDeep },
      { angle: -0.40, len: r * 1.05, wid: r * 0.38, fill: PALETTE.lotusPink },
      { angle: 0.40, len: r * 1.05, wid: r * 0.38, fill: PALETTE.lotusPink },
      { angle: 0, len: r * 1.18, wid: r * 0.42, fill: PALETTE.headCream }
    ];

    petals.forEach((p) => {
      ctx.save();
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(p.wid * 0.7, -p.len * 0.35, p.wid * 0.6, -p.len * 0.8, 0, -p.len);
      ctx.bezierCurveTo(-p.wid * 0.6, -p.len * 0.8, -p.wid * 0.7, -p.len * 0.35, 0, 2);
      ctx.closePath();
      ctx.fillStyle = p.fill;
      ctx.fill();
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(0, -p.len * 0.84);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(0, -2, r * 0.24, Math.PI, Math.PI * 2);
    ctx.fillStyle = PALETTE.ochre;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();
  }

  function drawSideProfileLotusBud(ctx, r) {
    [-0.38, 0.38].forEach((ang) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(6, -4, 0, -r * 0.78);
      ctx.quadraticCurveTo(-6, -4, 0, 6);
      ctx.closePath();
      ctx.fillStyle = PALETTE.emerald;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();
      ctx.restore();
    });

    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(r * 0.55, -r * 0.3, r * 0.45, -r * 0.85, 0, -r * 1.15);
    ctx.bezierCurveTo(-r * 0.45, -r * 0.85, -r * 0.55, -r * 0.3, 0, 4);
    ctx.closePath();
    ctx.fillStyle = PALETTE.lotusPink;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, -r * 0.95);
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  function drawHoveringDragonfly(ctx, time, surfaceY) {
    const anchorX = width * 0.13 + Math.sin(time * 0.0018) * 18;
    const anchorY = surfaceY - 34 + Math.cos(time * 0.0026) * 7;
    const wingBeat = Math.sin(time * 0.045) * 0.25;

    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(-0.15);

    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(1, side);
      ctx.rotate(wingBeat);

      ctx.beginPath();
      ctx.ellipse(2, -11, 4.2, 12, 0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = PALETTE.ink;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-3, -9, 3.6, 10, -0.18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(-16, 1.5);
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.vermilion;
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(3, 0, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.cobalt;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(6.5, 0, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.ochre;
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawMithilaShankha(ctx, x, y, s, flip, fillCol) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * flip, s);

    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(-8, -11, 5, -9);
    ctx.quadraticCurveTo(16, -6, 18, 2);
    ctx.quadraticCurveTo(14, 9, 2, 8);
    ctx.quadraticCurveTo(-9, 8, -16, 4);
    ctx.closePath();

    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = PALETTE.ink;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(4, -1, 4.5, 0, Math.PI * 1.65);
    ctx.moveTo(-4, -6);
    ctx.quadraticCurveTo(-2, 1, -4, 7);
    ctx.moveTo(-9, -3);
    ctx.quadraticCurveTo(-8, 1, -9, 6);
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.restore();
  }

  function animate(time) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    const lowPower = isLowEndOrMobile();
    if (lowPower && time - lastFrameTime < 32) {
      rafId = requestAnimationFrame(animate);
      return;
    }
    lastFrameTime = time;

    const viewTop = Math.max(0, window.scrollY - 140);
    const viewBot = Math.min(height, window.scrollY + window.innerHeight + 140);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, viewTop, width, Math.max(1, viewBot - viewTop));
    ctx.clip();

    drawDaylightPondEnvironment(ctx, time);

    ripples = ripples.filter((r) => {
      const alive = r.update();
      if (alive && r.y >= viewTop - 80 && r.y <= viewBot + 80) r.draw(ctx);
      return alive;
    });

    for (let b of bubbles) {
      b.update(time);
      if (b.y >= viewTop - 20 && b.y <= viewBot + 20) b.draw(ctx);
    }

    for (let fry of frySchool) {
      fry.update(time);
      if (fry.y >= viewTop - 40 && fry.y <= viewBot + 40) fry.draw(ctx, time);
    }

    foods = foods.filter((f) => {
      const alive = f.update(time);
      if (alive && f.y >= viewTop - 20 && f.y <= viewBot + 20) f.draw(ctx);
      return alive;
    });

    for (let fish of fishes) {
      fish.update(fishes, foods, time);
      if (fish.sideY >= viewTop - 110 && fish.sideY <= viewBot + 110) fish.draw(ctx);
    }

    if (paperGrainPattern && !lowPower) {
      ctx.save();
      ctx.fillStyle = paperGrainPattern;
      ctx.fillRect(0, viewTop, width, Math.max(1, viewBot - viewTop));
      ctx.restore();
    }

    ctx.restore();

    if (!(reducedMotionQuery && reducedMotionQuery.matches)) {
      rafId = requestAnimationFrame(animate);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId && !(reducedMotionQuery && reducedMotionQuery.matches)) {
      rafId = requestAnimationFrame(animate);
    }
  });

  function feedAt(x, y, count = 4) {
    const cx = Math.max(18, Math.min(width - 18, x));
    const surfaceY = getWaterSurfaceY();
    const rippleY = y > surfaceY + 40 ? y : surfaceY;

    ripples.push(new Ripple(cx, rippleY, 78, true, 1.0));
    setTimeout(() => ripples.push(new Ripple(cx, rippleY, 52, false, 0.85)), 110);

    for (let i = 0; i < count; i++) {
      if (foods.length < 40) {
        foods.push(new FoodMorsel(cx, y, y <= surfaceY + 14));
      }
    }
  }

  window.addEventListener('pointerdown', (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('a, button, input, textarea, select, [role="button"], article, #product-modal, #newsletter-modal')) return;
    feedAt(e.pageX, e.pageY, 4);
  });

  window.addEventListener('pointermove', (e) => {
    const x = e.pageX;
    const y = e.pageY;
    const dist = Math.hypot(x - lastPointerPos.x, y - lastPointerPos.y);
    const now = performance.now();

    if (dist > 34 && now - lastPointerRipple > 110) {
      const surfaceY = getWaterSurfaceY();
      const rippleY = y > surfaceY + 40 ? y : surfaceY;
      ripples.push(new Ripple(x, rippleY, 38, false, 0.72));
      lastPointerRipple = now;
      lastPointerPos = { x, y };
    }
  }, { passive: true });

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => {
      initPond();
      requestAnimationFrame(animate);
    });
  } else {
    initPond();
    requestAnimationFrame(animate);
  }
})();
