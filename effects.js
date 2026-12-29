/* =========================================================
   Celebration Visual Effects Engine (2-Layer 60 FPS Canvas)
   - Starry night sky & clouds
   - Bat-Signal style sweeping light beams with Unicorn Silhouettes
   - Surrounding 3D-shaded floating balloons (back & front depth layers)
   - Colourful explosions of confetti raining down
   - Colourful lights flashing directly at the viewer (lens flares & starbursts)
   ========================================================= */

(function (global) {
  'use strict';

  const CONFETTI_COLORS = [
    '#FF2A85', '#FFE600', '#00E5FF', '#39FF14',
    '#FF6B00', '#B537F2', '#FF3B30', '#00FFAA',
    '#FF66D9', '#38BDF8', '#FACC15', '#FFFFFF'
  ];

  const BALLOON_PALETTES = [
    { light: '#FF85B8', mid: '#FF2A85', dark: '#9B0A4B' },
    { light: '#80F6FF', mid: '#00D4FF', dark: '#006E96' },
    { light: '#FFF085', mid: '#FFD000', dark: '#B37E00' },
    { light: '#C084FC', mid: '#9333EA', dark: '#4C1D95' },
    { light: '#86EFAC', mid: '#22C55E', dark: '#146C35' },
    { light: '#FDBA74', mid: '#FF6B00', dark: '#9A3412' },
    { light: '#FDA4AF', mid: '#F43F5E', dark: '#881337' },
    { light: '#93C5FD', mid: '#3B82F6', dark: '#1E3A8A' }
  ];

  const FLASH_COLORS = [
    { r: 255, g: 30, b: 150 },  // Hot Magenta
    { r: 0, g: 240, b: 255 },   // Electric Cyan
    { r: 255, g: 224, b: 0 },   // Sunburst Gold
    { r: 57, g: 255, b: 20 },   // Neon Lime
    { r: 190, g: 70, b: 255 },  // Ultraviolet
    { r: 255, g: 110, b: 0 }    // Party Orange
  ];

  // Crisp, unmistakable rearing/prancing Unicorn silhouette path
  // Normalized around (0, 0) spanning roughly [-68..72, -62..62]
  function traceUnicornPath(ctx) {
    ctx.beginPath();
    // Start at tip of iconic long spiral horn pointing up-right!
    ctx.moveTo(68, -56);
    // Upper edge of horn down to forehead
    ctx.lineTo(34, -33);
    // Pointed unicorn ear
    ctx.lineTo(31, -45);
    ctx.lineTo(22, -34);
    // Flowing dramatic wavy mane sweeping down the arched neck
    ctx.bezierCurveTo(10, -40, 2, -28, -5, -24);
    ctx.bezierCurveTo(3, -19, -4, -13, -14, -10);
    ctx.bezierCurveTo(-5, -5, -14, 2, -24, 3);
    // Sweeping back to croup/rump
    ctx.bezierCurveTo(-36, 4, -46, 10, -50, 18);
    // Flowing majestic unicorn tail whipping left!
    ctx.bezierCurveTo(-60, 12, -70, 22, -64, 34);
    ctx.bezierCurveTo(-72, 34, -74, 46, -60, 50);
    ctx.bezierCurveTo(-50, 48, -46, 36, -45, 29);
    // Back hind leg (planted/pushing off)
    ctx.lineTo(-42, 46);
    ctx.lineTo(-52, 60);
    ctx.lineTo(-44, 62);
    ctx.lineTo(-32, 47);
    ctx.lineTo(-27, 33);
    // Second hind leg
    ctx.lineTo(-22, 52);
    ctx.lineTo(-14, 59);
    ctx.lineTo(-8, 56);
    ctx.lineTo(-16, 40);
    ctx.lineTo(-14, 28);
    // Sleek belly curving up to chest
    ctx.bezierCurveTo(-4, 27, 8, 22, 16, 13);
    // Rearing lifted far front leg
    ctx.lineTo(28, 22);
    ctx.lineTo(42, 17);
    ctx.lineTo(44, 23);
    ctx.lineTo(27, 31);
    ctx.lineTo(17, 22);
    // Rearing lifted near front leg (classic heroic unicorn pose!)
    ctx.lineTo(35, 3);
    ctx.lineTo(51, 8);
    ctx.lineTo(49, 15);
    ctx.lineTo(34, 12);
    ctx.lineTo(22, 2);
    // Proud chest & curved throat up to jawline
    ctx.bezierCurveTo(27, -6, 31, -14, 32, -20);
    // Muzzle / nose & jaw
    ctx.lineTo(45, -15);
    ctx.quadraticCurveTo(51, -16, 49, -22);
    ctx.lineTo(39, -28);
    // Lower edge of horn back out to sharp tip!
    ctx.lineTo(68, -56);
    ctx.closePath();
  }

  function createEffectsEngine(bgCanvas, fgCanvas, flashLayerEl) {
    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars = [];
    const clouds = [];
    const bgBalloons = [];
    const fgBalloons = [];
    const confetti = [];
    const burstRings = [];
    const viewerLights = [];
    const sultryVibes = []; // Floating glowing hearts & sax music notes rising from the slow-jam dinos!

    let nextAutoExplosion = 0.25;
    let nextVibeTimer = 0.45;
    let screenFlashAlpha = 0;
    let screenFlashColor = 'rgba(255, 30, 150, 0.35)';

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      [bgCanvas, fgCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
        c.style.width = width + 'px';
        c.style.height = height + 'px';
      });
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initSceneEntities() {
      stars.length = 0;
      for (let i = 0; i < 110; i++) {
        stars.push({
          x: Math.random(),
          y: Math.random() * 0.72,
          r: 0.7 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 3.5
        });
      }

      clouds.length = 0;
      for (let i = 0; i < 9; i++) {
        clouds.push({
          x: Math.random(),
          y: 0.08 + Math.random() * 0.36,
          rx: 130 + Math.random() * 190,
          ry: 38 + Math.random() * 55,
          speed: (0.004 + Math.random() * 0.007) * (Math.random() < 0.5 ? 1 : -1),
          alpha: 0.14 + Math.random() * 0.16
        });
      }

      bgBalloons.length = 0;
      for (let i = 0; i < 18; i++) {
        bgBalloons.push(makeBalloon(false, Math.random() * height));
      }

      fgBalloons.length = 0;
      for (let i = 0; i < 12; i++) {
        fgBalloons.push(makeBalloon(true, Math.random() * height));
      }

      // Light rigs aimed DIRECTLY at the viewer around top & sides
      viewerLights.length = 0;
      const rigCoords = [
        [0.07, 0.10], [0.22, 0.06], [0.40, 0.05],
        [0.60, 0.05], [0.78, 0.06], [0.93, 0.10],
        [0.04, 0.42], [0.96, 0.42],
        [0.06, 0.76], [0.94, 0.76]
      ];
      rigCoords.forEach(([nx, ny], idx) => {
        viewerLights.push({
          nx,
          ny,
          color: FLASH_COLORS[idx % FLASH_COLORS.length],
          intensity: 0.25,
          angleOffset: Math.random() * Math.PI
        });
      });
    }

    function makeBalloon(isForeground, startY) {
      const palette = BALLOON_PALETTES[Math.floor(Math.random() * BALLOON_PALETTES.length)];
      // Foreground balloons gently frame left & right edges so they surround the dinos without hiding faces!
      let xNorm;
      if (isForeground) {
        const leftSide = Math.random() < 0.5;
        xNorm = leftSide ? 0.02 + Math.random() * 0.16 : 0.82 + Math.random() * 0.16;
      } else {
        xNorm = 0.03 + Math.random() * 0.94;
      }
      const phoneFactor = width < 640 ? 0.72 : 1;
      const scale = (isForeground
        ? 0.85 + Math.random() * 0.45
        : 0.55 + Math.random() * 0.42) * phoneFactor;

      return {
        xNorm,
        x: xNorm * width,
        y: startY !== undefined ? startY : height + 70 + Math.random() * 140,
        rx: 26 * scale,
        ry: 32 * scale,
        vy: (isForeground ? 36 : 24) + Math.random() * 28,
        swayAmp: 14 + Math.random() * 24,
        swayFreq: 0.8 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        palette,
        stringLen: (58 + Math.random() * 34) * scale,
        isForeground
      };
    }

    // Trigger a colourful explosion of confetti that bursts outward & rains down!
    function spawnConfettiExplosion(cx, cy, count) {
      const originX = cx !== undefined ? cx : width * (0.14 + Math.random() * 0.72);
      const originY = cy !== undefined ? cy : height * (0.12 + Math.random() * 0.40);
      const total = count || 68;
      const ringColor = CONFETTI_COLORS[Math.floor(Math.random() * (CONFETTI_COLORS.length - 1))];

      burstRings.push({
        x: originX,
        y: originY,
        radius: 8,
        maxRadius: 95 + Math.random() * 65,
        alpha: 1,
        color: ringColor
      });

      const shapes = ['rect', 'ribbon', 'circle', 'star'];
      for (let i = 0; i < total; i++) {
        const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.45;
        const speed = 130 + Math.random() * 420;
        confetti.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 95,
          gravity: 220 + Math.random() * 135,
          drag: 0.968 + Math.random() * 0.016,
          size: 6 + Math.random() * 9,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 11,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 4 + Math.random() * 8,
          flutterAmp: 25 + Math.random() * 45,
          flutterPhase: Math.random() * Math.PI * 2,
          life: 1
        });
      }

      // Cap total confetti smoothly for rock-solid 60 FPS on mobile
      if (confetti.length > 720) {
        confetti.splice(0, confetti.length - 720);
      }
    }

    // Spawn a cheeky floating glowing heart or sax musical note rising from the dinosaurs!
    function spawnSultryVibe(count) {
      const n = count || 1;
      const symbols = ['♥', '♪', '♫', '♥', '✨'];
      const colors = ['#FF3B9A', '#FF66C4', '#FFE600', '#FF1493', '#D946EF'];
      for (let i = 0; i < n; i++) {
        sultryVibes.push({
          x: width * (0.14 + Math.random() * 0.72),
          y: height * (0.56 + Math.random() * 0.16),
          vy: 38 + Math.random() * 34,
          swayAmp: 14 + Math.random() * 20,
          swayPhase: Math.random() * Math.PI * 2,
          size: (width < 640 ? 18 : 24) + Math.random() * 14,
          symbol: symbols[Math.floor(Math.random() * symbols.length)],
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.95,
          life: 0,
          maxLife: 2.3 + Math.random() * 1.1
        });
      }
      if (sultryVibes.length > 36) {
        sultryVibes.splice(0, sultryVibes.length - 36);
      }
    }

    // Trigger colourful direct-at-viewer light flashes (called on music beats & timer!)
    function triggerViewerLightFlash(strong) {
      const numToFlash = strong ? 4 : 2;
      let chosenColor = FLASH_COLORS[Math.floor(Math.random() * FLASH_COLORS.length)];
      for (let i = 0; i < numToFlash; i++) {
        const lamp = viewerLights[Math.floor(Math.random() * viewerLights.length)];
        chosenColor = FLASH_COLORS[Math.floor(Math.random() * FLASH_COLORS.length)];
        lamp.color = chosenColor;
        lamp.intensity = strong ? 1.25 : 0.95;
        lamp.angleOffset = Math.random() * Math.PI;
      }

      // Subtle colourful viewer-directed wash flash
      screenFlashAlpha = strong ? 0.34 : 0.20;
      const { r, g, b } = chosenColor;
      screenFlashColor = `radial-gradient(circle at ${25 + Math.random() * 50}% ${18 + Math.random() * 35}%, rgba(255,255,255,0.55) 0%, rgba(${r},${g},${b},0.48) 28%, rgba(${r},${g},${b},0.16) 62%, transparent 88%)`;
      if (flashLayerEl) {
        flashLayerEl.style.background = screenFlashColor;
        flashLayerEl.style.opacity = screenFlashAlpha.toFixed(2);
      }
    }

    // Draw one Bat-Signal style beam projecting a crisp Unicorn silhouette into the night sky!
    function drawUnicornBatSignal(ctx, originX, originY, targetX, targetY, discRadius, beamRGB, flipX, pulse) {
      ctx.save();

      // Calculate angle & geometry from ground projector to glowing sky disc
      const dx = targetX - originX;
      const dy = targetY - originY;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      const originHalfW = Math.max(10, discRadius * 0.14);

      // 1. Volumetric Searchlight Cone Beam (Bat-Signal beam cutting through night clouds!)
      const coneGrad = ctx.createLinearGradient(originX, originY, targetX, targetY);
      coneGrad.addColorStop(0, `rgba(${beamRGB}, ${0.52 + pulse * 0.14})`);
      coneGrad.addColorStop(0.55, `rgba(${beamRGB}, ${0.26 + pulse * 0.08})`);
      coneGrad.addColorStop(1, `rgba(${beamRGB}, ${0.36 + pulse * 0.1})`);

      ctx.beginPath();
      ctx.moveTo(originX + perpX * originHalfW, originY + perpY * originHalfW);
      ctx.lineTo(targetX + perpX * discRadius * 1.06, targetY + perpY * discRadius * 1.06);
      ctx.lineTo(targetX - perpX * discRadius * 1.06, targetY - perpY * discRadius * 1.06);
      ctx.lineTo(originX - perpX * originHalfW, originY - perpY * originHalfW);
      ctx.closePath();
      ctx.fillStyle = coneGrad;
      ctx.fill();

      // Inner bright core ray of the searchlight
      ctx.beginPath();
      ctx.moveTo(originX + perpX * originHalfW * 0.45, originY + perpY * originHalfW * 0.45);
      ctx.lineTo(targetX + perpX * discRadius * 0.55, targetY + perpY * discRadius * 0.55);
      ctx.lineTo(targetX - perpX * discRadius * 0.55, targetY - perpY * discRadius * 0.55);
      ctx.lineTo(originX - perpX * originHalfW * 0.45, originY - perpY * originHalfW * 0.45);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 255, 240, ${0.14 + pulse * 0.06})`;
      ctx.fill();

      // 2. Outer hazy atmospheric cloud glow around the Bat-Signal oval
      const haloGrad = ctx.createRadialGradient(
        targetX, targetY, discRadius * 0.65,
        targetX, targetY, discRadius * 1.65
      );
      haloGrad.addColorStop(0, `rgba(${beamRGB}, ${0.42 + pulse * 0.12})`);
      haloGrad.addColorStop(0.55, `rgba(${beamRGB}, 0.14)`);
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(targetX, targetY, discRadius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // 3. Crisp Glowing Bat-Signal Projected Oval Disc in the Sky
      ctx.save();
      ctx.translate(targetX, targetY);
      const tiltAngle = (dx / Math.max(dist, 1)) * 0.24;
      ctx.rotate(tiltAngle);
      ctx.scale(1.12, 0.92);

      const discGrad = ctx.createRadialGradient(0, 0, discRadius * 0.1, 0, 0, discRadius);
      discGrad.addColorStop(0, 'rgba(255, 254, 238, 0.96)');
      discGrad.addColorStop(0.62, `rgba(${beamRGB}, 0.88)`);
      discGrad.addColorStop(0.92, `rgba(${beamRGB}, 0.58)`);
      discGrad.addColorStop(1, `rgba(${beamRGB}, 0.0)`);

      ctx.beginPath();
      ctx.arc(0, 0, discRadius, 0, Math.PI * 2);
      ctx.fillStyle = discGrad;
      ctx.fill();

      // Subtle bright spotlight ring border
      ctx.beginPath();
      ctx.arc(0, 0, discRadius * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 4. CRISP UNICORN SILHOUETTE projected inside the Bat-Signal!
      ctx.save();
      const unicornScale = (discRadius / 78) * 0.95;
      ctx.scale(flipX ? -unicornScale : unicornScale, unicornScale);
      traceUnicornPath(ctx);
      ctx.fillStyle = '#090922';
      ctx.shadowColor = 'rgba(5, 5, 22, 0.75)';
      ctx.shadowBlur = 7;
      ctx.fill();
      ctx.restore();

      ctx.restore();
      ctx.restore();
    }

    function drawSweepingAmbientBeam(ctx, originX, originY, angleRad, spreadRad, len, colorStr) {
      ctx.save();
      const x1 = originX + Math.cos(angleRad - spreadRad) * len;
      const y1 = originY + Math.sin(angleRad - spreadRad) * len;
      const x2 = originX + Math.cos(angleRad + spreadRad) * len;
      const y2 = originY + Math.sin(angleRad + spreadRad) * len;

      const grad = ctx.createLinearGradient(originX, originY, (x1 + x2) / 2, (y1 + y2) / 2);
      grad.addColorStop(0, colorStr);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    function drawBalloon(ctx, b, timeSec) {
      const swayX = Math.sin(timeSec * b.swayFreq + b.phase) * b.swayAmp;
      const bx = b.x + swayX;
      const by = b.y;
      const tilt = Math.cos(timeSec * b.swayFreq + b.phase) * 0.12;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);

      // Wavy string hanging below balloon
      ctx.beginPath();
      ctx.moveTo(0, b.ry + 4);
      const wave = Math.sin(timeSec * 3.2 + b.phase) * 8;
      ctx.bezierCurveTo(
        wave, b.ry + b.stringLen * 0.35,
        -wave, b.ry + b.stringLen * 0.72,
        wave * 0.6, b.ry + b.stringLen
      );
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Tied knot at bottom
      ctx.beginPath();
      ctx.moveTo(-4.5, b.ry + 5);
      ctx.lineTo(4.5, b.ry + 5);
      ctx.lineTo(0, b.ry - 1);
      ctx.closePath();
      ctx.fillStyle = b.palette.dark;
      ctx.fill();

      // Balloon body (classic plump teardrop oval)
      const grad = ctx.createRadialGradient(
        -b.rx * 0.32, -b.ry * 0.34, b.rx * 0.12,
        0, 0, b.ry * 1.15
      );
      grad.addColorStop(0, b.palette.light);
      grad.addColorStop(0.55, b.palette.mid);
      grad.addColorStop(1, b.palette.dark);

      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Glossy reflection highlight
      ctx.beginPath();
      ctx.ellipse(-b.rx * 0.34, -b.ry * 0.32, b.rx * 0.22, b.ry * 0.34, -0.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-b.rx * 0.22, -b.ry * 0.56, b.rx * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();

      ctx.restore();
    }

    function drawViewerDirectLight(ctx, lamp, timeSec) {
      const intensity = lamp.intensity;
      if (intensity <= 0.04) return;

      const x = lamp.nx * width;
      const y = lamp.ny * height;
      const { r, g, b } = lamp.color;
      const baseRadius = Math.min(width, height) * (0.16 + intensity * 0.17);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Big blinding-colorful bloom aimed straight into the camera!
      const glow = ctx.createRadialGradient(x, y, 0, x, y, baseRadius);
      glow.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, intensity * 0.95)})`);
      glow.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, ${Math.min(0.9, intensity * 0.78)})`);
      glow.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${intensity * 0.24})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, baseRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Sharp camera starburst diffraction spikes!
      const spikeLen = baseRadius * (1.25 + intensity * 0.7);
      const rot = lamp.angleOffset + timeSec * 0.45;
      ctx.translate(x, y);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate(rot + (i * Math.PI) / 3);
        const sGrad = ctx.createLinearGradient(-spikeLen, 0, spikeLen, 0);
        sGrad.addColorStop(0, 'rgba(0,0,0,0)');
        sGrad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${intensity * 0.42})`);
        sGrad.addColorStop(0.5, `rgba(255, 255, 255, ${Math.min(0.95, intensity * 0.85)})`);
        sGrad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${intensity * 0.42})`);
        sGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sGrad;
        ctx.fillRect(-spikeLen, -2.5 * intensity, spikeLen * 2, 5 * intensity);
        ctx.restore();
      }

      // 3. Horizontal anamorphic lens streak cutting right across the viewer's screen!
      const streakW = width * (0.28 + intensity * 0.26);
      const streakGrad = ctx.createLinearGradient(-streakW, 0, streakW, 0);
      streakGrad.addColorStop(0, 'rgba(0,0,0,0)');
      streakGrad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${intensity * 0.28})`);
      streakGrad.addColorStop(0.5, `rgba(255, 255, 255, ${Math.min(0.85, intensity * 0.72)})`);
      streakGrad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${intensity * 0.28})`);
      streakGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = streakGrad;
      ctx.fillRect(-streakW, -4.5 * intensity, streakW * 2, 9 * intensity);

      ctx.restore();

      // 4. Chromatic lens-flare ghost circles marching across the center toward the viewer
      if (intensity > 0.35) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const vx = cx - x;
        const vy = cy - y;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const ghosts = [
          { t: 0.42, rad: 18, a: 0.22 },
          { t: 0.78, rad: 34, a: 0.16 },
          { t: 1.24, rad: 22, a: 0.18 },
          { t: 1.52, rad: 46, a: 0.11 }
        ];
        for (const gh of ghosts) {
          const gx = x + vx * gh.t;
          const gy = y + vy * gh.t;
          ctx.beginPath();
          ctx.arc(gx, gy, gh.rad * intensity, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${gh.a * intensity})`;
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function drawStar(ctx, size) {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const inner = outer + Math.PI / 5;
        const ox = Math.cos(outer) * size;
        const oy = Math.sin(outer) * size;
        const ix = Math.cos(inner) * size * 0.45;
        const iy = Math.sin(inner) * size * 0.45;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fill();
    }

    function updateAndDraw(dt, timeSec, beatEnergy) {
      const clampedDt = Math.min(dt, 0.05);

      // =====================================================
      // LAYER 1: BACKGROUND CANVAS (Sky, Unicorn Bat-Signals, Back Balloons)
      // =====================================================
      const skyGrad = bgCtx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#040518');
      skyGrad.addColorStop(0.55, '#0e0c30');
      skyGrad.addColorStop(1, '#1a1040');
      bgCtx.fillStyle = skyGrad;
      bgCtx.fillRect(0, 0, width, height);

      // Twinkling stars
      for (const s of stars) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * s.speed + s.phase));
        bgCtx.fillStyle = `rgba(255, 250, 235, ${tw.toFixed(2)})`;
        bgCtx.beginPath();
        bgCtx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        bgCtx.fill();
      }

      // Dramatic Gotham-night clouds for the Unicorn-Signal to project onto
      for (const c of clouds) {
        c.x += c.speed * clampedDt;
        if (c.x > 1.25) c.x = -0.25;
        if (c.x < -0.25) c.x = 1.25;
        const cx = c.x * width;
        const cy = c.y * height;
        const cGrad = bgCtx.createRadialGradient(cx, cy, c.ry * 0.2, cx, cy, c.rx);
        cGrad.addColorStop(0, `rgba(62, 54, 128, ${c.alpha})`);
        cGrad.addColorStop(1, 'rgba(12, 10, 42, 0)');
        bgCtx.fillStyle = cGrad;
        bgCtx.beginPath();
        bgCtx.ellipse(cx, cy, c.rx, c.ry, 0, 0, Math.PI * 2);
        bgCtx.fill();
      }

      // Sweeping colorful background party searchlight beams
      const beamLen = Math.hypot(width, height) * 1.1;
      drawSweepingAmbientBeam(
        bgCtx, width * 0.14, height * 1.04,
        -Math.PI * 0.42 + Math.sin(timeSec * 0.72) * 0.28, 0.085, beamLen,
        'rgba(0, 229, 255, 0.22)'
      );
      drawSweepingAmbientBeam(
        bgCtx, width * 0.86, height * 1.04,
        -Math.PI * 0.58 + Math.cos(timeSec * 0.64) * 0.28, 0.085, beamLen,
        'rgba(255, 42, 180, 0.22)'
      );
      drawSweepingAmbientBeam(
        bgCtx, width * 0.5, height * 1.05,
        -Math.PI * 0.5 + Math.sin(timeSec * 0.48 + 1.1) * 0.34, 0.075, beamLen,
        'rgba(181, 55, 242, 0.18)'
      );

      // HERO BAT-SIGNAL UNICORN LIGHT BEAMS!
      // Main grand Unicorn Bat-Signal sweeping high center-left/center sky
      const heroDiscR = Math.max(54, Math.min(width, height) * 0.125);
      const heroTargetX = width * 0.5 + Math.sin(timeSec * 0.45) * width * 0.16;
      const heroTargetY = height * 0.21 + Math.cos(timeSec * 0.7) * height * 0.03;
      drawUnicornBatSignal(
        bgCtx,
        width * 0.18, height * 1.02,
        heroTargetX, heroTargetY,
        heroDiscR,
        '255, 242, 170', // Iconic warm Bat-Signal spotlight glow!
        false,
        beatEnergy
      );

      // Companion crossing Unicorn Bat-Signal on the opposite side (magical iridescent cyan!)
      const sideDiscR = heroDiscR * 0.78;
      const sideTargetX = width * 0.22 + Math.cos(timeSec * 0.52) * width * 0.08;
      const sideTargetY = height * 0.23 + Math.sin(timeSec * 0.65) * height * 0.035;
      drawUnicornBatSignal(
        bgCtx,
        width * 0.84, height * 1.02,
        sideTargetX, sideTargetY,
        sideDiscR,
        '155, 238, 255',
        false,
        beatEnergy
      );

      // Third subtle crossing Unicorn Bat-Signal on upper right (magical pink-gold!)
      const rightTargetX = width * 0.81 + Math.sin(timeSec * 0.56 + 1.5) * width * 0.07;
      const rightTargetY = height * 0.22 + Math.cos(timeSec * 0.6 + 0.8) * height * 0.035;
      drawUnicornBatSignal(
        bgCtx,
        width * 0.44, height * 1.03,
        rightTargetX, rightTargetY,
        sideDiscR * 0.92,
        '255, 195, 245',
        true,
        beatEnergy
      );

      // Update & draw background balloons
      for (const b of bgBalloons) {
        b.y -= b.vy * clampedDt;
        b.x = b.xNorm * width;
        if (b.y < -b.ry - b.stringLen - 30) {
          const fresh = makeBalloon(false, height + 65 + Math.random() * 80);
          Object.assign(b, fresh);
        }
        drawBalloon(bgCtx, b, timeSec);
      }

      // =====================================================
      // LAYER 2: FOREGROUND CANVAS (Front Balloons, Confetti Explosions, Flashing Viewer Lights)
      // =====================================================
      fgCtx.clearRect(0, 0, width, height);

      // Foreground balloons framing the dinosaurs!
      for (const b of fgBalloons) {
        b.y -= b.vy * clampedDt;
        b.x = b.xNorm * width;
        if (b.y < -b.ry - b.stringLen - 30) {
          const fresh = makeBalloon(true, height + 65 + Math.random() * 90);
          Object.assign(b, fresh);
        }
        drawBalloon(fgCtx, b, timeSec);
      }

      // Automatic periodic colourful confetti explosions!
      nextAutoExplosion -= clampedDt;
      if (nextAutoExplosion <= 0) {
        spawnConfettiExplosion();
        nextAutoExplosion = 1.05 + Math.random() * 0.85;
      }

      // Gentle steady top confetti drizzle so colorful confetti is ALWAYS raining down!
      if (Math.random() < 0.48) {
        confetti.push({
          x: Math.random() * width,
          y: -15,
          vx: (Math.random() - 0.5) * 45,
          vy: 60 + Math.random() * 85,
          gravity: 55 + Math.random() * 50,
          drag: 0.992,
          size: 5 + Math.random() * 7,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          shape: Math.random() < 0.6 ? 'rect' : 'ribbon',
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 7,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 4 + Math.random() * 6,
          flutterAmp: 26 + Math.random() * 35,
          flutterPhase: Math.random() * Math.PI * 2,
          life: 1
        });
      }

      // Draw & update colourful explosion burst firework sparkles (no hard bubble circles!)
      for (let i = burstRings.length - 1; i >= 0; i--) {
        const ring = burstRings[i];
        ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, clampedDt * 9.5);
        ring.alpha -= clampedDt * 2.8;
        if (ring.alpha <= 0) {
          burstRings.splice(i, 1);
          continue;
        }
        fgCtx.save();
        fgCtx.globalCompositeOperation = 'lighter';
        const rg = fgCtx.createRadialGradient(ring.x, ring.y, 0, ring.x, ring.y, ring.radius * 0.9);
        rg.addColorStop(0, `rgba(255, 255, 255, ${ring.alpha * 0.75})`);
        rg.addColorStop(0.4, ring.color + Math.round(ring.alpha * 150).toString(16).padStart(2, '0'));
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        fgCtx.fillStyle = rg;
        fgCtx.beginPath();
        fgCtx.arc(ring.x, ring.y, ring.radius * 0.9, 0, Math.PI * 2);
        fgCtx.fill();

        // Sparkle burst rays radiating outward from the confetti pop
        fgCtx.strokeStyle = ring.color;
        fgCtx.globalAlpha = ring.alpha * 0.9;
        fgCtx.lineWidth = 2.4;
        fgCtx.lineCap = 'round';
        for (let k = 0; k < 12; k++) {
          const ang = (k * Math.PI * 2) / 12 + ring.radius * 0.008;
          const rIn = ring.radius * 0.35;
          const rOut = ring.radius * 0.95;
          fgCtx.beginPath();
          fgCtx.moveTo(ring.x + Math.cos(ang) * rIn, ring.y + Math.sin(ang) * rIn);
          fgCtx.lineTo(ring.x + Math.cos(ang) * rOut, ring.y + Math.sin(ang) * rOut);
          fgCtx.stroke();
        }
        fgCtx.restore();
      }

      // Draw & update tumbling raining confetti!
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i];
        p.vx *= Math.pow(p.drag, clampedDt * 60);
        p.vy = p.vy * Math.pow(p.drag, clampedDt * 60) + p.gravity * clampedDt;
        // Terminal flutter speed so confetti floats & rains gracefully
        if (p.vy > 210) p.vy = 210;
        p.x += (p.vx + Math.sin(timeSec * 3.5 + p.flutterPhase) * p.flutterAmp) * clampedDt;
        p.y += p.vy * clampedDt;
        p.rot += p.rotSpeed * clampedDt;
        p.tilt += p.tiltSpeed * clampedDt;

        if (p.y > height + 40 || p.x < -60 || p.x > width + 60) {
          confetti.splice(i, 1);
          continue;
        }

        const scaleX = Math.max(0.18, Math.abs(Math.cos(p.tilt)));
        fgCtx.save();
        fgCtx.translate(p.x, p.y);
        fgCtx.rotate(p.rot);
        fgCtx.scale(scaleX, 1);
        fgCtx.fillStyle = p.color;

        if (p.shape === 'rect') {
          fgCtx.fillRect(-p.size * 0.6, -p.size * 0.4, p.size * 1.2, p.size * 0.8);
        } else if (p.shape === 'ribbon') {
          fgCtx.fillRect(-p.size * 0.95, -p.size * 0.24, p.size * 1.9, p.size * 0.48);
        } else if (p.shape === 'circle') {
          fgCtx.beginPath();
          fgCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          fgCtx.fill();
        } else {
          drawStar(fgCtx, p.size * 0.68);
        }
        fgCtx.restore();
      }

      // Gentle floating hearts & saxophone notes rising from our seductive dinos!
      nextVibeTimer -= clampedDt;
      if (nextVibeTimer <= 0) {
        spawnSultryVibe(1);
        nextVibeTimer = 0.55 + Math.random() * 0.45;
      }
      for (let i = sultryVibes.length - 1; i >= 0; i--) {
        const v = sultryVibes[i];
        v.life += clampedDt;
        if (v.life >= v.maxLife) {
          sultryVibes.splice(i, 1);
          continue;
        }
        v.y -= v.vy * clampedDt;
        const progress = v.life / v.maxLife;
        const fadeIn = Math.min(1, progress * 5);
        const fadeOut = Math.max(0, 1 - Math.pow(progress, 1.8));
        const vx = v.x + Math.sin(timeSec * 2.6 + v.swayPhase) * v.swayAmp;

        fgCtx.save();
        fgCtx.globalAlpha = fadeIn * fadeOut * 0.88;
        fgCtx.font = `700 ${Math.round(v.size)}px "Fredoka", sans-serif`;
        fgCtx.textAlign = 'center';
        fgCtx.textBaseline = 'middle';
        fgCtx.shadowColor = v.color;
        fgCtx.shadowBlur = 14;
        fgCtx.fillStyle = v.color;
        fgCtx.fillText(v.symbol, vx, v.y);
        fgCtx.restore();
      }

      // Draw & decay colourful lights flashing directly at the viewer (velvety slow-jam sustain!)
      for (let idx = 0; idx < viewerLights.length; idx++) {
        const lamp = viewerLights[idx];
        const idleTwinkle = 0.22 + 0.14 * Math.sin(timeSec * 2.8 + idx * 1.3);
        lamp.intensity = Math.max(idleTwinkle, lamp.intensity - clampedDt * 1.35);
        drawViewerDirectLight(fgCtx, lamp, timeSec);
      }

      // Decay screen edge flash wash smoothly
      if (screenFlashAlpha > 0) {
        screenFlashAlpha = Math.max(0, screenFlashAlpha - clampedDt * 1.85);
        if (flashLayerEl) {
          flashLayerEl.style.opacity = screenFlashAlpha.toFixed(3);
        }
      }
    }

    function launchOpeningSalvo() {
      spawnConfettiExplosion(width * 0.22, height * 0.28, 85);
      spawnConfettiExplosion(width * 0.50, height * 0.20, 95);
      spawnConfettiExplosion(width * 0.78, height * 0.28, 85);
      spawnSultryVibe(4);
      triggerViewerLightFlash(true);
    }

    resize();
    initSceneEntities();
    window.addEventListener('resize', resize);

    return {
      updateAndDraw,
      spawnConfettiExplosion,
      spawnSultryVibe,
      triggerViewerLightFlash,
      launchOpeningSalvo,
      resize
    };
  }

  global.createEffectsEngine = createEffectsEngine;
})(window);
