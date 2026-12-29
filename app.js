/* =========================================================
   Main Birthday App Controller
   - Manages Landing Page -> Party Celebration Screen transition
   - Styles the colourful bold message: "Happy Birthday to You AGAIN!!!"
   - Coordinates 60 FPS loop for Dinos, Effects, and Audio beat sync
   ========================================================= */

(function () {
  'use strict';

  const LETTER_COLORS = [
    { color: '#FF2A85', glow: 'rgba(255, 42, 133, 0.8)' },
    { color: '#FFE600', glow: 'rgba(255, 230, 0, 0.8)' },
    { color: '#00E5FF', glow: 'rgba(0, 229, 255, 0.8)' },
    { color: '#39FF14', glow: 'rgba(57, 255, 20, 0.8)' },
    { color: '#FF7B00', glow: 'rgba(255, 123, 0, 0.8)' },
    { color: '#D946EF', glow: 'rgba(217, 70, 239, 0.8)' },
    { color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.8)' },
    { color: '#FF4D6D', glow: 'rgba(255, 77, 109, 0.8)' }
  ];

  const landingScreen = document.getElementById('landing-screen');
  const partyScreen = document.getElementById('party-screen');
  const birthdayBtn = document.getElementById('birthday-btn');
  const muteBtn = document.getElementById('mute-btn');
  const confettiBtn = document.getElementById('confetti-btn');
  const backBtn = document.getElementById('back-btn');
  const dinoStageEl = document.getElementById('dino-stage');
  const messageEl = document.getElementById('birthday-message');
  const bgCanvas = document.getElementById('bg-canvas');
  const fgCanvas = document.getElementById('fg-canvas');
  const flashLayer = document.getElementById('viewer-flash-layer');

  // Build colourful per-letter spans for "Happy Birthday to You AGAIN!!!"
  function buildColourfulMessage() {
    const exactText = 'Happy Birthday to You AGAIN!!!';
    const words = exactText.split(' ');
    let globalIndex = 0;

    messageEl.innerHTML = '';
    words.forEach((word) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'msg-word' + (word.startsWith('AGAIN') ? ' msg-word--again' : '');

      for (const ch of word) {
        const charSpan = document.createElement('span');
        charSpan.className = 'msg-char';
        const palette = LETTER_COLORS[globalIndex % LETTER_COLORS.length];
        charSpan.style.setProperty('--char-color', palette.color);
        charSpan.style.setProperty('--char-glow', palette.glow);
        charSpan.style.setProperty('--char-index', String(globalIndex));
        charSpan.textContent = ch;
        wordSpan.appendChild(charSpan);
        globalIndex++;
      }
      messageEl.appendChild(wordSpan);
    });
  }

  buildColourfulMessage();

  // Initialize visual engines
  const dinoDancer = window.createDinoDancer(dinoStageEl);
  const effects = window.createEffectsEngine(bgCanvas, fgCanvas, flashLayer);

  let rafId = null;
  let lastTimestamp = 0;
  let elapsedSec = 0;
  let beatEnergy = 0;
  let noteOpen = 0;
  let smoothSaxSwell = 0;
  let isPartyActive = false;

  // Initialize High-Fidelity Sultry Slow-Jam Happy Birthday audio with smooth groove sync
  const birthdayAudio = window.createBirthdayAudio({
    onBeat(isStrong, beatInLoop) {
      beatEnergy = isStrong ? 1.0 : 0.62;
      effects.triggerViewerLightFlash(isStrong);
      // Extra celebration boom on big soulful phrases (bars 5 climax & finale bar 8!)
      if (beatInLoop === 15 || beatInLoop === 24) {
        effects.spawnConfettiExplosion();
        effects.spawnSultryVibe(3);
      }
    },
    onNote(accent, isHighClimax) {
      noteOpen = accent ? 1.0 : 0.72;
      if (accent || isHighClimax) {
        effects.spawnSultryVibe(isHighClimax ? 2 : 1);
      }
      if (isHighClimax) {
        effects.triggerViewerLightFlash(true);
      }
    }
  });

  function animate(timestamp) {
    if (!isPartyActive) return;

    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;
    elapsedSec += dt;

    // Smoothly decay beat impulse & blend continuous sax swell for fluid seductive dancing!
    beatEnergy = Math.max(0, beatEnergy - dt * 2.6);
    noteOpen = Math.max(0, noteOpen - dt * 2.4);

    const groove = birthdayAudio.getGrooveState(elapsedSec);
    const targetSwell = Math.max(groove.saxSwell, noteOpen * 0.85);
    smoothSaxSwell += (targetSwell - smoothSaxSwell) * Math.min(1, dt * 8.5);

    // Update seductively dancing dinosaur skeletons & background/foreground canvas effects
    dinoDancer.update(elapsedSec, beatEnergy, smoothSaxSwell, groove.beatPos);
    effects.updateAndDraw(dt, elapsedSec, beatEnergy);

    rafId = window.requestAnimationFrame(animate);
  }

  function startParty() {
    if (isPartyActive) return;
    isPartyActive = true;
    lastTimestamp = 0;
    elapsedSec = 0;
    beatEnergy = 1;
    noteOpen = 1;

    landingScreen.classList.remove('screen--active');
    landingScreen.setAttribute('aria-hidden', 'true');
    partyScreen.classList.add('screen--active');
    partyScreen.setAttribute('aria-hidden', 'false');

    effects.resize();
    effects.launchOpeningSalvo();
    birthdayAudio.start();
    updateMuteButton();

    rafId = window.requestAnimationFrame(animate);
  }

  function stopPartyAndReturn() {
    isPartyActive = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    birthdayAudio.stop();

    partyScreen.classList.remove('screen--active');
    partyScreen.setAttribute('aria-hidden', 'true');
    landingScreen.classList.add('screen--active');
    landingScreen.setAttribute('aria-hidden', 'false');
  }

  function updateMuteButton() {
    const { isMuted } = birthdayAudio.getState();
    muteBtn.textContent = isMuted ? '🔇 Music Off' : '🔊 Music On';
    muteBtn.setAttribute('aria-pressed', String(isMuted));
  }

  // Primary Landing Button Click -> Launch Celebration + Happy Birthday Song!
  birthdayBtn.addEventListener('click', startParty);

  // Controls on Party Screen
  muteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    const { isMuted } = birthdayAudio.getState();
    birthdayAudio.setMuted(!isMuted);
    updateMuteButton();
  });

  confettiBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    effects.spawnConfettiExplosion();
    effects.triggerViewerLightFlash(true);
  });

  backBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    stopPartyAndReturn();
  });

  // Bonus fun: clicking/tapping anywhere on the celebration stage fires a confetti explosion + flash right there!
  partyScreen.addEventListener('click', function (e) {
    if (!isPartyActive) return;
    effects.spawnConfettiExplosion(e.clientX, e.clientY, 72);
    effects.triggerViewerLightFlash(true);
  });
})();
