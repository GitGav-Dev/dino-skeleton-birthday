/* =========================================================
   Four Dancing Dinosaur Skeletons (Articulated SVG + Dance Engine)
   1. Triceratops (left)
   2. Stegosaurus (mid-left)
   3. Large Tyrannosaurus Rex (center hero, with Harry Potter round glasses & house scarf)
   4. Velociraptor (right)
   ========================================================= */

(function (global) {
  'use strict';

  function buildVertebrae(points, radiusStart, radiusEnd, strokeColor) {
    const parts = [];
    const count = points.length;
    for (let i = 0; i < count; i++) {
      const [x, y] = points[i];
      const t = count > 1 ? i / (count - 1) : 0;
      const r = radiusStart + (radiusEnd - radiusStart) * t;
      const next = points[Math.min(i + 1, count - 1)];
      const prev = points[Math.max(i - 1, 0)];
      const angle = Math.atan2(next[1] - prev[1], next[0] - prev[0]) * (180 / Math.PI);
      parts.push(
        `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${angle.toFixed(1)})">
          <rect x="${(-r * 0.9).toFixed(1)}" y="${(-r * 0.65).toFixed(1)}" width="${(r * 1.8).toFixed(1)}" height="${(r * 1.3).toFixed(1)}" rx="${(r * 0.4).toFixed(1)}" fill="url(#boneGrad)" stroke="${strokeColor}" stroke-width="1.6"/>
          <path d="M ${(-r * 0.28).toFixed(1)} ${(-r * 0.65).toFixed(1)} L 0 ${(-r * 1.65).toFixed(1)} L ${(r * 0.28).toFixed(1)} ${(-r * 0.65).toFixed(1)} Z" fill="url(#boneGrad)" stroke="${strokeColor}" stroke-width="1.2"/>
        </g>`
      );
    }
    return parts.join('');
  }

  function buildTailPoints(startX, startY, endX, endY, ctrlX, ctrlY, segments) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const t = i / (segments - 1);
      const u = 1 - t;
      const x = u * u * startX + 2 * u * t * ctrlX + t * t * endX;
      const y = u * u * startY + 2 * u * t * ctrlY + t * t * endY;
      pts.push([x, y]);
    }
    return pts;
  }

  function buildRibs(configs, fillUrl, strokeColor, strokeW) {
    return configs
      .map(
        ([x, y, dx, dy, ctrlX, ctrlY]) =>
          `<path d="M ${x} ${y} Q ${ctrlX} ${ctrlY} ${x + dx} ${y + dy}" fill="none" stroke="${strokeColor}" stroke-width="${strokeW + 2.6}" stroke-linecap="round"/>
           <path d="M ${x} ${y} Q ${ctrlX} ${ctrlY} ${x + dx} ${y + dy}" fill="none" stroke="${fillUrl}" stroke-width="${strokeW}" stroke-linecap="round"/>`
      )
      .join('');
  }

  function createDinoStageSVG() {
    const S = '#241a2e'; // Deep crisp outline for bone clarity against colorful spotlights

    // ---------------------------------------------------------
    // 1. TRICERATOPS SKELETON (Left: x ~ 20..300, ground y = 515)
    // ---------------------------------------------------------
    const triTailPts = buildTailPoints(102, 392, 24, 424, 60, 396, 9);
    const triSpinePts = [
      [112, 386], [126, 378], [141, 373], [156, 371],
      [171, 372], [186, 376], [200, 382], [213, 386]
    ];
    const triBackRibs = buildRibs(
      [
        [135, 376, -4, 52, 118, 405],
        [150, 374, -2, 60, 134, 406],
        [165, 374, 0, 62, 152, 408],
        [180, 377, 2, 56, 170, 408],
        [194, 382, 4, 46, 188, 406]
      ],
      'url(#boneGradDark)', S, 4.2
    );
    const triFrontRibs = buildRibs(
      [
        [128, 378, 8, 56, 120, 412],
        [143, 375, 10, 66, 138, 415],
        [158, 374, 12, 68, 156, 416],
        [173, 376, 12, 63, 174, 415],
        [187, 380, 10, 52, 190, 412]
      ],
      'url(#boneGrad)', S, 5.0
    );

    const triceratopsSVG = `
      <g id="dino-triceratops">
        <ellipse class="dino-shadow" cx="165" cy="518" rx="108" ry="13" fill="rgba(0, 234, 255, 0.25)"/>
        <g id="tri-body">
          <!-- Tail -->
          <g id="tri-tail">
            ${buildVertebrae(triTailPts, 6.2, 2.3, S)}
          </g>

          <!-- Far legs -->
          <g id="tri-leg-back-far">
            <path d="M 116 398 L 106 446 L 118 492 L 108 509 L 130 509 L 128 490 L 122 446 L 130 400 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="113" cy="447" r="6" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.6"/>
          </g>
          <g id="tri-leg-front-far">
            <path d="M 192 406 L 198 450 L 210 494 L 204 509 L 226 509 L 221 491 L 212 449 L 206 406 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="204" cy="451" r="6" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.6"/>
          </g>

          <!-- Far ribs -->
          ${triBackRibs}

          <!-- Pelvis & Scapula -->
          <path d="M 96 385 Q 116 368 138 380 L 134 405 Q 114 412 98 399 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2"/>
          <path d="M 184 374 Q 204 375 212 406 L 196 414 Q 185 394 184 374 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2"/>

          <!-- Spine -->
          ${buildVertebrae(triSpinePts, 6.8, 6.2, S)}

          <!-- Front ribs -->
          ${triFrontRibs}

          <!-- Near legs -->
          <g id="tri-leg-back-near">
            <path d="M 110 398 L 96 448 L 106 496 L 94 513 L 122 513 L 118 494 L 114 448 L 126 402 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="105" cy="448" r="7.5" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
            <path d="M 96 513 L 101 504 M 106 513 L 109 504 M 115 513 L 117 504" stroke="${S}" stroke-width="1.8"/>
          </g>
          <g id="tri-leg-front-near">
            <path d="M 186 406 L 180 454 L 190 498 L 182 513 L 210 513 L 204 495 L 197 453 L 202 408 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="188" cy="454" r="7.5" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
            <path d="M 186 513 L 190 504 M 196 513 L 198 504 M 204 513 L 205 504" stroke="${S}" stroke-width="1.8"/>
          </g>

          <!-- Iconic Triceratops Skull (Frill + 3 Horns + Beak) -->
          <g id="tri-head">
            <!-- Lower jaw -->
            <g id="tri-jaw">
              <path d="M 225 404 Q 254 414 282 406 L 278 418 Q 250 426 222 415 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2"/>
            </g>
            <!-- Massive scalloped Frill -->
            <path d="M 218 380
                     C 192 360, 178 326, 188 308
                     C 196 296, 214 294, 226 303
                     C 238 296, 252 304, 254 322
                     C 258 340, 250 364, 240 378 Z"
                  fill="url(#skullGrad)" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Frill rim spikes (epoccipitals) -->
            <path d="M 185 338 L 176 334 L 185 326 M 189 314 L 183 305 L 195 304 M 206 298 L 207 288 L 217 297 M 228 301 L 235 292 L 240 304 M 248 313 L 258 309 L 253 323"
                  fill="url(#boneGrad)" stroke="${S}" stroke-width="1.7" stroke-linejoin="round"/>
            <!-- Frill fenestra detail -->
            <ellipse cx="215" cy="338" rx="14" ry="18" transform="rotate(-24 215 338)" fill="rgba(20, 16, 38, 0.42)" stroke="${S}" stroke-width="1.6"/>
            <!-- Back brow horn -->
            <path d="M 243 356 Q 272 325 295 314 Q 276 338 250 365 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.9"/>
            <!-- Main skull + hooked beak -->
            <path d="M 222 374
                     Q 246 355 270 364
                     Q 288 370 296 385
                     Q 300 398 287 404
                     Q 264 405 244 404
                     Q 226 402 220 390 Z"
                  fill="url(#skullGrad)" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Main brow horn (huge & iconic) -->
            <path d="M 244 363 Q 276 330 308 320 Q 284 348 253 374 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.1" stroke-linejoin="round"/>
            <!-- Nose horn -->
            <path d="M 281 372 L 299 354 L 291 379 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <!-- Eye socket & nostril -->
            <circle cx="249" cy="379" r="9.5" fill="#141026" stroke="${S}" stroke-width="2"/>
            <circle cx="252" cy="376" r="2.6" fill="#00f2ff" opacity="0.85"/>
            <ellipse cx="277" cy="388" rx="6.5" ry="5" transform="rotate(15 277 388)" fill="#141026" stroke="${S}" stroke-width="1.6"/>
          </g>
        </g>
      </g>
    `;

    // ---------------------------------------------------------
    // 2. STEGOSAURUS SKELETON (Mid-Left: x ~ 318..585, ground y = 515)
    // ---------------------------------------------------------
    const stegoTailPts = buildTailPoints(408, 368, 326, 396, 366, 376, 8);
    const stegoSpinePts = [
      [416, 362], [430, 352], [446, 344], [463, 342],
      [480, 346], [496, 356], [511, 370], [525, 385], [538, 396]
    ];
    const stegoBackRibs = buildRibs(
      [
        [432, 356, 2, 62, 422, 390],
        [448, 348, 4, 74, 438, 390],
        [465, 347, 5, 76, 456, 392],
        [481, 352, 6, 70, 474, 392],
        [496, 361, 6, 58, 491, 394]
      ],
      'url(#boneGradDark)', S, 4.0
    );
    const stegoFrontRibs = buildRibs(
      [
        [425, 360, 12, 64, 424, 396],
        [441, 350, 14, 78, 441, 396],
        [458, 347, 15, 82, 460, 398],
        [475, 351, 14, 75, 479, 396],
        [490, 360, 12, 64, 496, 396],
        [504, 371, 10, 48, 509, 398]
      ],
      'url(#boneGrad)', S, 4.8
    );

    // Iconic alternating double row of diamond/kite dermal back plates!
    const stegoPlatesBack = [
      { cx: 405, cy: 344, w: 20, h: 36, rot: -26 },
      { cx: 432, cy: 325, w: 26, h: 48, rot: -14 },
      { cx: 462, cy: 314, w: 30, h: 56, rot: 2 },
      { cx: 492, cy: 324, w: 26, h: 46, rot: 18 },
      { cx: 518, cy: 348, w: 18, h: 32, rot: 34 }
    ];
    const stegoPlatesFront = [
      { cx: 392, cy: 355, w: 17, h: 30, rot: -32 },
      { cx: 419, cy: 332, w: 25, h: 46, rot: -19 },
      { cx: 448, cy: 314, w: 31, h: 58, rot: -5 },
      { cx: 478, cy: 316, w: 30, h: 55, rot: 10 },
      { cx: 506, cy: 336, w: 22, h: 40, rot: 26 },
      { cx: 530, cy: 365, w: 14, h: 24, rot: 40 }
    ];
    const renderPlate = (p, grad) =>
      `<g transform="translate(${p.cx},${p.cy}) rotate(${p.rot})">
         <path d="M 0 ${(-p.h * 0.72).toFixed(1)} L ${(p.w * 0.54).toFixed(1)} ${(-p.h * 0.1).toFixed(1)} L ${(p.w * 0.28).toFixed(1)} ${(p.h * 0.36).toFixed(1)} L ${(-p.w * 0.28).toFixed(1)} ${(p.h * 0.36).toFixed(1)} L ${(-p.w * 0.54).toFixed(1)} ${(-p.h * 0.1).toFixed(1)} Z"
               fill="url(#${grad})" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
         <path d="M 0 ${(-p.h * 0.55).toFixed(1)} L 0 ${(p.h * 0.24).toFixed(1)}" stroke="${S}" stroke-width="1.2" opacity="0.35"/>
       </g>`;

    const stegosaurusSVG = `
      <g id="dino-stegosaurus">
        <ellipse class="dino-shadow" cx="462" cy="518" rx="104" ry="13" fill="rgba(255, 215, 0, 0.24)"/>
        <g id="stego-body">
          <!-- Back row of plates -->
          <g id="stego-plates-back">
            ${stegoPlatesBack.map((p) => renderPlate(p, 'boneGradDark')).join('')}
          </g>

          <!-- Spiked Thagomizer Tail! -->
          <g id="stego-tail">
            <!-- 4 iconic tail spikes -->
            <path d="M 355 379 L 330 342 L 366 376 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M 340 385 L 310 356 L 349 384 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.8" stroke-linejoin="round"/>
            ${buildVertebrae(stegoTailPts, 6.2, 2.5, S)}
            <path d="M 352 382 L 336 336 L 364 379 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <path d="M 336 389 L 312 350 L 346 387 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
          </g>

          <!-- Far legs (tall hind leg, shorter front leg — classic Stego stance!) -->
          <g id="stego-leg-back-far">
            <path d="M 426 374 L 418 438 L 428 493 L 420 509 L 444 509 L 440 492 L 434 438 L 442 376 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="426" cy="439" r="6.5" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.6"/>
          </g>
          <g id="stego-leg-front-far">
            <path d="M 505 404 L 512 452 L 520 494 L 514 509 L 535 509 L 532 492 L 524 451 L 519 404 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="517" cy="453" r="5.8" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.5"/>
          </g>

          <!-- Far ribs -->
          ${stegoBackRibs}

          <!-- Pelvis & Scapula -->
          <path d="M 405 366 Q 428 345 452 362 L 446 388 Q 424 394 408 380 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2"/>
          <path d="M 498 370 Q 515 376 520 412 L 504 416 Q 496 394 498 370 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2"/>

          <!-- Front row of iconic kite plates -->
          <g id="stego-plates-front">
            ${stegoPlatesFront.map((p) => renderPlate(p, 'plateGrad')).join('')}
          </g>

          <!-- Arched Spine -->
          ${buildVertebrae(stegoSpinePts, 6.8, 4.4, S)}

          <!-- Front ribs -->
          ${stegoFrontRibs}

          <!-- Near legs -->
          <g id="stego-leg-back-near">
            <path d="M 418 374 L 406 440 L 415 496 L 405 513 L 434 513 L 429 494 L 423 440 L 435 378 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="415" cy="441" r="7.5" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
          </g>
          <g id="stego-leg-front-near">
            <path d="M 496 404 L 492 454 L 502 498 L 494 513 L 522 513 L 516 495 L 509 453 L 512 406 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="500" cy="454" r="6.8" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
          </g>

          <!-- Cute Tiny Stegosaurus Skull -->
          <g id="stego-head">
            <g id="stego-jaw">
              <path d="M 544 409 L 580 411 L 577 419 L 543 417 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
            </g>
            <path d="M 538 394 Q 558 386 582 399 Q 587 407 578 411 L 544 409 Q 536 404 538 394 Z"
                  fill="url(#skullGrad)" stroke="${S}" stroke-width="2.1" stroke-linejoin="round"/>
            <circle cx="556" cy="399" r="5.2" fill="#141026" stroke="${S}" stroke-width="1.6"/>
            <circle cx="558" cy="397.5" r="1.8" fill="#ffd900"/>
            <ellipse cx="574" cy="403" rx="3.4" ry="2.2" fill="#141026"/>
          </g>
        </g>
      </g>
    `;

    // ---------------------------------------------------------
    // 3. LARGE TYRANNOSAURUS REX (Center Hero: x ~ 570..1075, y ~ 45..515)
    //    WEARING HARRY POTTER ROUND GLASSES & HOUSE SCARF!
    // ---------------------------------------------------------
    const trexTailPts = buildTailPoints(736, 294, 578, 250, 650, 292, 13);
    const trexSpinePts = [
      [748, 286], [766, 272], [784, 257], [802, 241],
      [820, 224], [837, 207], [852, 190], [866, 174], [879, 159]
    ];
    const trexBackRibs = buildRibs(
      [
        [774, 266, 22, 68, 768, 304],
        [792, 250, 28, 82, 788, 296],
        [810, 234, 34, 90, 810, 286],
        [828, 218, 38, 88, 834, 272],
        [844, 204, 36, 76, 854, 250]
      ],
      'url(#boneGradDark)', S, 5.4
    );
    const trexFrontRibs = buildRibs(
      [
        [768, 270, 32, 74, 770, 314],
        [786, 254, 40, 88, 792, 306],
        [804, 237, 46, 98, 816, 296],
        [822, 220, 50, 96, 840, 280],
        [838, 204, 48, 84, 860, 258],
        [854, 190, 40, 68, 874, 234]
      ],
      'url(#boneGrad)', S, 6.5
    );

    const trexSVG = `
      <g id="dino-trex">
        <ellipse class="dino-shadow" cx="815" cy="518" rx="145" ry="16" fill="rgba(255, 42, 133, 0.34)"/>
        <g id="trex-body">
          <!-- Powerful sweeping Tail -->
          <g id="trex-tail">
            ${buildVertebrae(trexTailPts, 10.5, 3.2, S)}
          </g>

          <!-- Far Hind Leg -->
          <g id="trex-leg-far">
            <!-- Femur -->
            <path d="M 790 304 L 826 382 L 806 392 L 770 314 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="816" cy="386" r="10" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2"/>
            <!-- Tibia -->
            <path d="M 810 390 L 792 468 L 810 472 L 828 394 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="801" cy="469" r="8.5" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2"/>
            <!-- Foot & 3 Claws -->
            <path d="M 796 472 L 812 496 L 854 504 L 844 510 L 812 508 L 836 513 L 800 512 L 784 505 L 792 474 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
          </g>

          <!-- Far Ribs -->
          ${trexBackRibs}

          <!-- Far Tiny Arm -->
          <g id="trex-arm-far">
            <path d="M 884 222 L 916 244 L 910 254 L 878 232 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2"/>
            <path d="M 914 246 L 938 232 L 944 240 L 918 255 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2"/>
            <!-- Two iconic tiny claws -->
            <path d="M 940 233 L 954 224 L 944 238 M 942 238 L 956 238 L 943 243" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.8" stroke-linejoin="round"/>
          </g>

          <!-- Massive Pelvis (Ilium, Pubis, Ischium) -->
          <path d="M 728 286 Q 764 252 806 276 L 816 322 Q 798 346 782 342 L 774 316 L 748 334 L 732 318 Z"
                fill="url(#boneGrad)" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Scapula / Shoulder -->
          <path d="M 848 196 Q 874 202 890 240 L 870 248 Q 852 222 848 196 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.4"/>

          <!-- Spine -->
          ${buildVertebrae(trexSpinePts, 10.5, 8.2, S)}

          <!-- Front Ribs & Gastralia (belly ribs) -->
          ${trexFrontRibs}
          <path d="M 800 338 Q 842 328 886 286" fill="none" stroke="url(#boneGrad)" stroke-width="5" stroke-linecap="round"/>

          <!-- Near Hind Leg (Huge & Powerful!) -->
          <g id="trex-leg-near">
            <!-- Hip ball joint for seamless rotation -->
            <circle cx="752" cy="306" r="14" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2"/>
            <!-- Femur -->
            <path d="M 758 300 L 792 388 L 768 398 L 734 312 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="780" cy="392" r="12" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2"/>
            <!-- Tibia -->
            <path d="M 772 396 L 750 472 L 772 477 L 794 401 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="761" cy="474" r="10" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2"/>
            <!-- Foot & 3 Sharp Toes -->
            <path d="M 754 476 L 768 500 L 818 508 L 806 515 L 774 512 L 798 518 L 756 516 L 736 508 L 748 478 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.4" stroke-linejoin="round"/>
          </g>

          <!-- Near Tiny T-Rex Arm (pumping excitedly!) -->
          <g id="trex-arm-near">
            <path d="M 876 232 L 908 260 L 899 270 L 867 242 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="904" cy="264" r="6" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
            <path d="M 906 261 L 934 246 L 940 256 L 911 271 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- 2 tiny clawed fingers -->
            <path d="M 936 247 L 952 238 L 940 252 M 939 253 L 955 253 L 940 259" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.9" stroke-linejoin="round"/>
          </g>

          <!-- =================================================
               HOUSE SCARF (Gryffindor Crimson & Gold Stripes!)
               ================================================= -->
          <!-- Back fluttering scarf tail -->
          <g id="trex-scarf-back">
            <path d="M 854 184 Q 814 205 782 238 L 806 254 Q 838 220 870 198 Z" fill="url(#scarfCrimson)" stroke="#3a050c" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- Gold stripes on back tail -->
            <path d="M 840 193 L 856 206 M 822 206 L 839 220 M 804 221 L 821 236 M 790 232 L 807 247" stroke="url(#scarfGold)" stroke-width="5.5" stroke-linecap="butt"/>
            <path d="M 845 190 L 860 202 M 827 203 L 843 216 M 809 218 L 825 232" stroke="#ffe566" stroke-width="1.8"/>
            <!-- Fringe tassels -->
            <path d="M 784 240 L 771 251 M 790 244 L 778 257 M 797 249 L 786 263 M 804 253 L 794 267" stroke="#f5b700" stroke-width="3" stroke-linecap="round"/>
          </g>

          <!-- Neck wrap coil -->
          <g id="trex-scarf-wrap">
            <path d="M 848 168 Q 876 156 908 176 L 896 208 Q 864 196 838 192 Z" fill="url(#scarfCrimson)" stroke="#3a050c" stroke-width="2.5" stroke-linejoin="round"/>
            <!-- Crisp Gold stripes wrapping the neck -->
            <path d="M 856 166 L 848 194 M 872 164 L 863 197 M 888 168 L 879 202 M 902 174 L 893 206" stroke="url(#scarfGold)" stroke-width="5.2"/>
            <!-- Cozy knot fold -->
            <ellipse cx="894" cy="196" rx="14" ry="11" transform="rotate(18 894 196)" fill="url(#scarfCrimson)" stroke="#3a050c" stroke-width="2.2"/>
            <path d="M 888 188 L 898 205" stroke="url(#scarfGold)" stroke-width="4.2"/>
          </g>

          <!-- Front dangling scarf tail (sways dynamically over chest!) -->
          <g id="trex-scarf-front">
            <path d="M 886 196 Q 912 246 922 308 L 890 314 Q 880 256 864 202 Z" fill="url(#scarfCrimson)" stroke="#3a050c" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Gold double-stripe bands -->
            <path d="M 870 218 L 898 213 M 876 244 L 907 239 M 882 271 L 914 266 M 888 296 L 920 291" stroke="url(#scarfGold)" stroke-width="6.5"/>
            <path d="M 872 225 L 900 220 M 878 251 L 909 246 M 884 278 L 916 273" stroke="#ffd84d" stroke-width="2"/>
            <!-- Golden Fringe Tassels -->
            <path d="M 892 314 L 891 331 M 899 313 L 899 331 M 906 312 L 907 330 M 913 310 L 915 328 M 920 308 L 923 326" stroke="#f5b700" stroke-width="3.2" stroke-linecap="round"/>
          </g>

          <!-- =================================================
               MASSIVE T-REX SKULL + HARRY POTTER ROUND GLASSES!
               ================================================= -->
          <g id="trex-head">
            <!-- Articulated Lower Mandible (opens wide singing, seamlessly hinged!) -->
            <g id="trex-jaw">
              <path d="M 876 138
                       L 946 152
                       L 1036 164
                       Q 1044 174 1034 184
                       L 946 184
                       Q 900 184 878 162 Z"
                    fill="url(#boneGrad)" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/>
              <!-- Jaw fenestra -->
              <ellipse cx="928" cy="168" rx="14" ry="6" transform="rotate(6 928 168)" fill="#141026" stroke="${S}" stroke-width="1.6"/>
              <!-- Lower Dagger Teeth -->
              <path d="M 962 156 L 967 141 L 973 157
                       L 979 140 L 985 158
                       L 992 141 L 998 160
                       L 1005 143 L 1011 161
                       L 1018 146 L 1024 162
                       L 1030 150 L 1035 164 Z"
                    fill="#FFFDF8" stroke="${S}" stroke-width="1.7" stroke-linejoin="round"/>
            </g>

            <!-- Upper Massive Boxy Theropod Skull -->
            <path d="M 862 138
                     C 860 92, 886 58, 926 56
                     C 956 54, 982 64, 1008 76
                     C 1038 88, 1054 106, 1054 126
                     C 1054 140, 1044 148, 1026 149
                     L 946 144
                     Q 916 142 894 150
                     Q 870 152 862 138 Z"
                  fill="url(#skullGrad)" stroke="${S}" stroke-width="2.8" stroke-linejoin="round"/>

            <!-- Upper Dagger Teeth Row -->
            <path d="M 956 144 L 962 163 L 969 145
                     L 976 167 L 983 146
                     L 991 168 L 998 147
                     L 1006 167 L 1013 148
                     L 1021 165 L 1028 148
                     L 1036 163 L 1043 146 Z"
                  fill="#FFFDF8" stroke="${S}" stroke-width="1.8" stroke-linejoin="round"/>

            <!-- Skull Fenestrae (authentic T-Rex skull openings!) -->
            <!-- Lateral temporal fenestra -->
            <path d="M 878 128 Q 876 96 892 86 Q 903 96 900 128 Z" fill="#141026" stroke="${S}" stroke-width="2"/>
            <!-- Main Eye Orbit (behind Harry Potter round glasses!) -->
            <ellipse cx="927" cy="100" rx="17" ry="19" fill="#141026" stroke="${S}" stroke-width="2.2"/>
            <!-- Cheeky sparkle inside eye socket -->
            <circle cx="932" cy="96" r="4" fill="#ffe600" opacity="0.92"/>
            <!-- Antorbital fenestra (placed cleanly forward of glasses) -->
            <path d="M 988 124 Q 995 102 1014 106 Q 1018 118 1009 128 Z" fill="#141026" stroke="${S}" stroke-width="1.9"/>
            <!-- Nostril -->
            <ellipse cx="1036" cy="112" rx="8" ry="5.5" transform="rotate(14 1036 112)" fill="#141026" stroke="${S}" stroke-width="1.8"/>

            <!-- =================================================
                 HARRY POTTER STYLE ROUND GLASSES!
                 Both circular frames + nose bridge + temple arm
                 ================================================= -->
            <g id="trex-hp-glasses">
              <!-- Temple arm hooking behind skull -->
              <path d="M 905 98 L 864 93 Q 857 93 855 102" fill="none" stroke="#18181f" stroke-width="4.5" stroke-linecap="round"/>
              <path d="M 905 97 L 865 92" fill="none" stroke="#6b7280" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>

              <!-- Far-side Round Lens (3/4 angled so BOTH round lenses are unmistakably Harry Potter!) -->
              <ellipse cx="972" cy="96" rx="16.5" ry="20.5" fill="url(#lensGrad)" stroke="#14141c" stroke-width="5.4"/>
              <ellipse cx="972" cy="96" rx="16.5" ry="20.5" fill="none" stroke="#64748b" stroke-width="1.2" opacity="0.7"/>
              <!-- Glint on far lens -->
              <path d="M 964 85 L 974 80 M 966 92 L 979 86" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>

              <!-- Iconic arched Nose Bridge -->
              <path d="M 948 97 Q 953 89 956 96" fill="none" stroke="#14141c" stroke-width="4.8" stroke-linecap="round"/>

              <!-- Near-side Main Round Lens (crisp perfect circle!) -->
              <circle cx="927" cy="100" r="21.5" fill="url(#lensGrad)" stroke="#14141c" stroke-width="5.6"/>
              <circle cx="927" cy="100" r="21.5" fill="none" stroke="#64748b" stroke-width="1.3" opacity="0.7"/>
              <!-- Magical diagonal glass reflection -->
              <path d="M 915 88 L 929 81 M 917 97 L 936 87" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>
            </g>
          </g>
        </g>
      </g>
    `;

    // ---------------------------------------------------------
    // 4. VELOCIRAPTOR SKELETON (Right: x ~ 1075..1385, facing LEFT toward T-Rex!)
    // ---------------------------------------------------------
    const raptorTailPts = buildTailPoints(1248, 360, 1384, 326, 1318, 348, 12);
    const raptorSpinePts = [
      [1238, 362], [1222, 360], [1206, 358], [1190, 355],
      [1175, 349], [1162, 338], [1152, 324], [1144, 310]
    ];
    const raptorBackRibs = buildRibs(
      [
        [1214, 361, -12, 42, 1218, 386],
        [1199, 358, -14, 48, 1202, 386],
        [1184, 354, -14, 46, 1185, 382],
        [1171, 347, -12, 38, 1170, 370]
      ],
      'url(#boneGradDark)', S, 3.6
    );
    const raptorFrontRibs = buildRibs(
      [
        [1219, 361, -18, 44, 1218, 390],
        [1204, 358, -20, 52, 1202, 390],
        [1189, 354, -20, 50, 1184, 386],
        [1176, 347, -16, 42, 1170, 374]
      ],
      'url(#boneGrad)', S, 4.4
    );

    const velociraptorSVG = `
      <g id="dino-velociraptor">
        <ellipse class="dino-shadow" cx="1215" cy="518" rx="95" ry="12" fill="rgba(168, 85, 247, 0.3)"/>
        <g id="raptor-body">
          <!-- Long stiff agile Tail -->
          <g id="raptor-tail">
            ${buildVertebrae(raptorTailPts, 5.5, 2.0, S)}
          </g>

          <!-- Far Hind Leg (planted on floor) -->
          <g id="raptor-leg-far">
            <path d="M 1222 374 L 1196 426 L 1208 432 L 1234 380 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <path d="M 1202 428 L 1226 476 L 1214 482 L 1192 434 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <path d="M 1220 478 L 1206 508 L 1176 512 L 1218 514 L 1229 482 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <!-- Raised Sickle Claw on far foot -->
            <path d="M 1202 503 Q 1186 485 1177 498 Q 1190 494 1200 508 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.6"/>
          </g>

          <!-- Far Ribs -->
          ${raptorBackRibs}

          <!-- Far Agile Forearm -->
          <g id="raptor-arm-far">
            <path d="M 1168 354 L 1140 378 L 1147 385 L 1174 362 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.9"/>
            <path d="M 1143 380 L 1118 366 L 1114 374 L 1141 388 Z" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.9"/>
            <!-- 3 long raptor hand claws -->
            <path d="M 1116 368 L 1098 364 L 1114 373 M 1115 372 L 1099 376 L 1116 376" fill="url(#boneGradDark)" stroke="${S}" stroke-width="1.6"/>
          </g>

          <!-- Sleek Pelvis & Scapula -->
          <path d="M 1202 356 Q 1228 344 1252 362 L 1244 382 Q 1224 386 1204 376 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.1"/>
          <path d="M 1174 344 Q 1158 350 1152 378 L 1165 382 Q 1176 364 1174 344 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2"/>

          <!-- S-curved Raptor Spine & Neck -->
          ${buildVertebrae(raptorSpinePts, 6.2, 4.4, S)}

          <!-- Front Ribs -->
          ${raptorFrontRibs}

          <!-- Near Hind Leg (with HUGE iconic kicking Sickle Claw!) -->
          <g id="raptor-leg-near">
            <path d="M 1212 376 L 1182 428 L 1196 436 L 1226 384 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="1189" cy="432" r="7" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.8"/>
            <path d="M 1188 434 L 1212 482 L 1198 488 L 1176 440 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="1205" cy="485" r="6" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.7"/>
            <path d="M 1202 486 L 1188 511 L 1154 514 L 1199 516 L 1211 490 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2.1" stroke-linejoin="round"/>
            <!-- ICONIC VELOCIRAPTOR CRESCENT SICKLE CLAW -->
            <path d="M 1184 504 Q 1164 472 1146 490 Q 1166 488 1178 510 Z" fill="#FFFDF7" stroke="${S}" stroke-width="2.1" stroke-linejoin="round"/>
          </g>

          <!-- Near Clawed Forearm (groovy raptor waves!) -->
          <g id="raptor-arm-near">
            <path d="M 1162 360 L 1136 390 L 1145 397 L 1171 368 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="1141" cy="393" r="5" fill="url(#boneGrad)" stroke="${S}" stroke-width="1.6"/>
            <path d="M 1140 392 L 1110 384 L 1108 394 L 1139 401 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
            <!-- 3 curved raptor claws -->
            <path d="M 1109 385 L 1091 378 L 1107 390 M 1108 390 L 1089 392 L 1107 394 M 1108 394 L 1094 404 L 1110 397"
                  fill="#FFFDF7" stroke="${S}" stroke-width="1.7" stroke-linejoin="round"/>
          </g>

          <!-- Sleek Elongated Velociraptor Skull (facing LEFT!) -->
          <g id="raptor-head">
            <!-- Lower jaw -->
            <g id="raptor-jaw">
              <path d="M 1140 315 L 1076 312 Q 1070 317 1077 322 L 1142 326 Z" fill="url(#boneGrad)" stroke="${S}" stroke-width="2" stroke-linejoin="round"/>
              <!-- Lower fine teeth -->
              <path d="M 1082 312 L 1085 305 L 1089 312 L 1093 305 L 1097 313 L 1101 305 L 1105 313 L 1109 306 L 1113 313"
                    fill="#FFFDF8" stroke="${S}" stroke-width="1.2"/>
            </g>
            <!-- Upper slender upturned snout -->
            <path d="M 1154 310
                     C 1156 290, 1142 276, 1122 278
                     C 1106 280, 1088 288, 1074 294
                     C 1068 298, 1069 306, 1078 308
                     L 1142 314 Z"
                  fill="url(#skullGrad)" stroke="${S}" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- Upper razor teeth -->
            <path d="M 1079 308 L 1082 316 L 1086 309 L 1090 317 L 1094 310 L 1098 317 L 1102 310 L 1106 317 L 1110 311 L 1115 317 L 1119 312"
                  fill="#FFFDF8" stroke="${S}" stroke-width="1.2"/>
            <!-- Eye socket & fenestrae -->
            <circle cx="1132" cy="295" r="8.5" fill="#141026" stroke="${S}" stroke-width="1.8"/>
            <circle cx="1129" cy="293" r="2.5" fill="#ff3df0"/>
            <path d="M 1115 302 Q 1108 290 1098 296 Q 1096 303 1112 304 Z" fill="#141026" stroke="${S}" stroke-width="1.5"/>
            <ellipse cx="1082" cy="299" rx="4.5" ry="2.5" fill="#141026"/>
          </g>
        </g>
      </g>
    `;

    return `
      <svg id="dino-dance-svg" viewBox="0 0 1400 545" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="boneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFFDF5"/>
            <stop offset="52%" stop-color="#EFE2C6"/>
            <stop offset="100%" stop-color="#C8B088"/>
          </linearGradient>
          <linearGradient id="boneGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#D7C6A5"/>
            <stop offset="55%" stop-color="#B09872"/>
            <stop offset="100%" stop-color="#87704E"/>
          </linearGradient>
          <radialGradient id="skullGrad" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="55%" stop-color="#F1E4C8"/>
            <stop offset="100%" stop-color="#C5AD84"/>
          </radialGradient>
          <linearGradient id="plateGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stop-color="#FFFBF0"/>
            <stop offset="55%" stop-color="#E7D4B1"/>
            <stop offset="100%" stop-color="#B89E74"/>
          </linearGradient>
          <linearGradient id="scarfCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#B31227"/>
            <stop offset="55%" stop-color="#87091B"/>
            <stop offset="100%" stop-color="#5C0411"/>
          </linearGradient>
          <linearGradient id="scarfGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#FFD84D"/>
            <stop offset="50%" stop-color="#F5B400"/>
            <stop offset="100%" stop-color="#D98F00"/>
          </linearGradient>
          <radialGradient id="lensGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="rgba(220, 248, 255, 0.45)"/>
            <stop offset="65%" stop-color="rgba(130, 215, 255, 0.22)"/>
            <stop offset="100%" stop-color="rgba(60, 120, 200, 0.14)"/>
          </radialGradient>
          <filter id="boneAura" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="0" stdDeviation="3.5" flood-color="#fff4cc" flood-opacity="0.28"/>
          </filter>
        </defs>

        <!-- Subtle illuminated party dance floor ellipse -->
        <ellipse cx="700" cy="520" rx="640" ry="20" fill="rgba(180, 120, 255, 0.14)"/>

        <g filter="url(#boneAura)">
          ${triceratopsSVG}
          ${stegosaurusSVG}
          ${trexSVG}
          ${velociraptorSVG}
        </g>
      </svg>
    `;
  }

  // Helper to apply clean cross-browser SVG transform around an explicit pivot point
  function setPartTransform(el, tx, ty, deg, px, py) {
    if (!el) return;
    if (tx || ty) {
      el.setAttribute(
        'transform',
        `translate(${tx.toFixed(2)},${ty.toFixed(2)}) rotate(${deg.toFixed(2)},${px},${py})`
      );
    } else {
      el.setAttribute('transform', `rotate(${deg.toFixed(2)},${px},${py})`);
    }
  }

  function createDinoDancer(container) {
    container.innerHTML = createDinoStageSVG();
    const q = (id) => container.querySelector('#' + id);

    const parts = {
      // Triceratops
      triBody: q('tri-body'),
      triHead: q('tri-head'),
      triJaw: q('tri-jaw'),
      triTail: q('tri-tail'),
      triLegBN: q('tri-leg-back-near'),
      triLegBF: q('tri-leg-back-far'),
      triLegFN: q('tri-leg-front-near'),
      triLegFF: q('tri-leg-front-far'),

      // Stegosaurus
      stegoBody: q('stego-body'),
      stegoHead: q('stego-head'),
      stegoJaw: q('stego-jaw'),
      stegoTail: q('stego-tail'),
      stegoLegBN: q('stego-leg-back-near'),
      stegoLegBF: q('stego-leg-back-far'),
      stegoLegFN: q('stego-leg-front-near'),
      stegoLegFF: q('stego-leg-front-far'),

      // Large T-Rex (with Harry Potter round glasses & house scarf!)
      trexBody: q('trex-body'),
      trexHead: q('trex-head'),
      trexJaw: q('trex-jaw'),
      trexTail: q('trex-tail'),
      trexLegN: q('trex-leg-near'),
      trexLegF: q('trex-leg-far'),
      trexArmN: q('trex-arm-near'),
      trexArmF: q('trex-arm-far'),
      trexScarfFront: q('trex-scarf-front'),
      trexScarfBack: q('trex-scarf-back'),
      trexGlasses: q('trex-hp-glasses'),

      // Velociraptor
      raptorBody: q('raptor-body'),
      raptorHead: q('raptor-head'),
      raptorJaw: q('raptor-jaw'),
      raptorTail: q('raptor-tail'),
      raptorLegN: q('raptor-leg-near'),
      raptorLegF: q('raptor-leg-far'),
      raptorArmN: q('raptor-arm-near'),
      raptorArmF: q('raptor-arm-far')
    };

    function update(timeSec, beatEnergy, noteOpen) {
      // Rhythmic angular phases (~128 BPM joyful groove!)
      const b = timeSec * 6.7;      // primary beat wave
      const half = timeSec * 3.35;  // half-time sway
      const dbl = timeSec * 13.4;   // double-time energetic shimmy
      const punch = beatEnergy || 0;
      const sing = Math.max(0, Math.min(1, noteOpen || 0));

      // ---- 1. TRICERATOPS: Heavy Funky Headbang & Stomp ----
      const triBounce = -Math.abs(Math.sin(b)) * 16 - punch * 8;
      const triTilt = Math.sin(half) * 4.5;
      setPartTransform(parts.triBody, Math.sin(half) * 5, triBounce, triTilt, 165, 450);
      setPartTransform(parts.triHead, 0, 0, Math.sin(b + 0.4) * 11 - punch * 5, 222, 386);
      setPartTransform(parts.triJaw, 0, 0, 3 + sing * 14 + Math.max(0, Math.sin(b)) * 5, 225, 405);
      setPartTransform(parts.triTail, 0, 0, Math.sin(b * 1.2) * 14, 102, 392);
      setPartTransform(parts.triLegFN, 0, -Math.max(0, Math.sin(b)) * 12, Math.sin(b) * 14, 194, 412);
      setPartTransform(parts.triLegFF, 0, -Math.max(0, -Math.sin(b)) * 10, -Math.sin(b) * 12, 200, 412);
      setPartTransform(parts.triLegBN, 0, -Math.max(0, -Math.sin(b)) * 10, -Math.sin(b) * 11, 118, 404);
      setPartTransform(parts.triLegBF, 0, -Math.max(0, Math.sin(b)) * 10, Math.sin(b) * 11, 122, 404);

      // ---- 2. STEGOSAURUS: Arched Groove & Spiky Tail Whip ----
      const stegoBounce = -Math.abs(Math.sin(b + 0.85)) * 15 - punch * 7;
      const stegoSway = Math.cos(half) * 5.2;
      setPartTransform(parts.stegoBody, -Math.sin(half) * 5, stegoBounce, stegoSway, 462, 440);
      setPartTransform(parts.stegoHead, 0, 0, Math.sin(b + 1.1) * 15, 538, 400);
      setPartTransform(parts.stegoJaw, 0, 0, 2 + sing * 15, 544, 410);
      setPartTransform(parts.stegoTail, 0, 0, Math.sin(b * 1.1 + 0.4) * 20, 408, 368);
      setPartTransform(parts.stegoLegBN, 0, -Math.max(0, Math.sin(b + 0.85)) * 13, Math.sin(b + 0.85) * 12, 426, 380);
      setPartTransform(parts.stegoLegBF, 0, -Math.max(0, -Math.sin(b + 0.85)) * 11, -Math.sin(b + 0.85) * 11, 434, 380);
      setPartTransform(parts.stegoLegFN, 0, -Math.max(0, -Math.sin(b + 0.85)) * 11, -Math.sin(b + 0.85) * 14, 504, 408);
      setPartTransform(parts.stegoLegFF, 0, -Math.max(0, Math.sin(b + 0.85)) * 11, Math.sin(b + 0.85) * 14, 512, 408);

      // ---- 3. LARGE T-REX: Superstar Frontman with Glasses & Scarf! ----
      const trexBounce = -Math.abs(Math.sin(b + 0.2)) * 22 - punch * 11;
      const trexSwayX = Math.sin(half) * 10;
      const trexTilt = Math.sin(half) * 5.8;
      setPartTransform(parts.trexBody, trexSwayX, trexBounce, trexTilt, 800, 420);

      // Massive singing head & chomping jaw!
      const trexHeadNod = Math.sin(b + 0.2) * 8 - punch * 6;
      setPartTransform(parts.trexHead, 0, 0, trexHeadNod, 882, 154);
      setPartTransform(parts.trexJaw, 0, 0, 4 + sing * 24 + punch * 8, 896, 154);
      // Cheeky subtle glasses bounce on the bridge of the snout
      setPartTransform(parts.trexGlasses, 0, -punch * 1.6, Math.sin(b) * 1.8, 945, 98);

      // Flowing Harry Potter House Scarf fluttering to the rhythm!
      setPartTransform(parts.trexScarfFront, 0, 0, Math.sin(b - 0.5) * 16 + Math.sin(dbl) * 4, 882, 200);
      setPartTransform(parts.trexScarfBack, 0, 0, -Math.sin(b - 0.3) * 18 - punch * 8, 858, 190);

      // Hilarious enthusiastic tiny arms disco-pumping!
      setPartTransform(parts.trexArmN, 0, 0, -18 + Math.sin(dbl) * 28, 874, 238);
      setPartTransform(parts.trexArmF, 0, 0, -14 - Math.sin(dbl) * 26, 882, 228);

      // Counter-balancing tail & big stomping feet
      setPartTransform(parts.trexTail, 0, 0, Math.sin(b + 0.5) * 13, 736, 294);
      setPartTransform(parts.trexLegN, 0, -Math.max(0, Math.sin(b + 0.2)) * 16, Math.sin(b + 0.2) * 14, 760, 316);
      setPartTransform(parts.trexLegF, 0, -Math.max(0, -Math.sin(b + 0.2)) * 16, -Math.sin(b + 0.2) * 14, 792, 314);

      // ---- 4. VELOCIRAPTOR: Springy Hop & Sickle-Claw Kick! ----
      const raptorBounce = -Math.abs(Math.sin(b + 1.4)) * 24 - punch * 10;
      const raptorTilt = -Math.sin(half + 0.6) * 6.5;
      setPartTransform(parts.raptorBody, -Math.sin(half) * 7, raptorBounce, raptorTilt, 1210, 440);
      setPartTransform(parts.raptorHead, 0, 0, -Math.sin(b + 1.2) * 12 + punch * 6, 1146, 310);
      setPartTransform(parts.raptorJaw, 0, 0, -(3 + sing * 18 + Math.max(0, Math.cos(b)) * 5), 1140, 318);
      setPartTransform(parts.raptorTail, 0, 0, -Math.sin(b * 1.15) * 16, 1248, 360);
      setPartTransform(parts.raptorArmN, 0, 0, 14 + Math.sin(dbl + 0.8) * 24, 1164, 364);
      setPartTransform(parts.raptorArmF, 0, 0, 10 - Math.sin(dbl + 0.8) * 22, 1170, 358);
      // High kicking sickle-claw leg!
      setPartTransform(parts.raptorLegN, 0, -Math.max(0, Math.sin(b + 1.4)) * 22, -Math.sin(b + 1.4) * 20, 1214, 382);
      setPartTransform(parts.raptorLegF, 0, -Math.max(0, -Math.sin(b + 1.4)) * 12, Math.sin(b + 1.4) * 12, 1224, 380);
    }

    return { update };
  }

  global.createDinoDancer = createDinoDancer;
})(window);
