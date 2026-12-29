/* =========================================================
   High-Fidelity Sultry Slow-Jam "Happy Birthday to You" Engine
   (Web Audio API — Studio-Style Neo-Soul / Jazz-Funk Arrangement)
   - Breathy Tenor Saxophone lead with portamento scoops & vibrato
   - Lush Fender Rhodes electric piano playing warm 9th/13th jazz chords
   - Deep silky fingered R&B sub-bass with slides
   - Velvet slow-jam pocket drums (warm kick, reverb finger-snap/rim, swung hats)
   - Procedural stereo hall reverb + warm bus compression
   - Exports smooth continuous musical groove phase & sax swell for seductive dancing!
   ========================================================= */

(function (global) {
  'use strict';

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Silky 92 BPM slow-jam 3/4 groove (9 bars = 27 beats per loop)
  const LOOP_BEATS = 27;
  const BPM = 92;
  const BEAT_SEC = 60 / BPM;

  // Exact "Happy Birthday to You" melody in warm F Major (Tenor Sax register C4..C5)
  // [startBeat, midiNote, durationBeats, accent, slideFromMidi (optional sensual scoop!)]
  const MELODY = [
    // Bar 0 pickup: "Hap-py"
    [2.0, 60, 0.72, false, 58],
    [2.75, 60, 0.28, false, null],
    // Bar 1: "Birth-day to"
    [3.0, 62, 1.05, true, 60],
    [4.0, 60, 0.98, false, null],
    [5.0, 65, 1.05, true, 63],
    // Bar 2: "you~~~  Hap-py"
    [6.0, 64, 1.92, true, 65],
    [8.0, 60, 0.72, false, 59],
    [8.75, 60, 0.28, false, null],
    // Bar 3: "Birth-day to"
    [9.0, 62, 1.05, true, 60],
    [10.0, 60, 0.98, false, null],
    [11.0, 67, 1.08, true, 64],
    // Bar 4: "you~~~  Hap-py"
    [12.0, 65, 1.92, true, 67],
    [14.0, 60, 0.72, false, 58],
    [14.75, 60, 0.28, false, null],
    // Bar 5: "Birth-day dear" (Swooning dramatic Careless-Whisper style scoop up to C5!)
    [15.0, 72, 1.08, true, 69],
    [16.0, 69, 1.02, false, 70],
    [17.0, 65, 1.02, false, null],
    // Bar 6: "You~~~  Hap-py"
    [18.0, 64, 1.02, true, 65],
    [19.0, 62, 1.02, false, 64],
    [20.0, 70, 0.74, true, 67],
    [20.75, 70, 0.28, false, null],
    // Bar 7: "Birth-day to"
    [21.0, 69, 1.05, true, 70],
    [22.0, 65, 0.98, false, null],
    [23.0, 67, 1.05, true, 65],
    // Bar 8: "YOU~~~" + silky harp/Rhodes turnaround sparkle
    [24.0, 65, 2.35, true, 67]
  ];

  // Lush Neo-Soul / Jazz-R&B Extended Chords (Fmaj9, C13, Dm9, F9, Bbmaj9, Gm9 -> C13b9 -> Fmaj9)
  const BARS = [
    { bass: [41, 48, 45], chord: [53, 57, 60, 64, 67] }, // Bar 0: Fmaj9
    { bass: [41, 45, 48], chord: [53, 57, 60, 64, 67] }, // Bar 1: Fmaj9
    { bass: [48, 55, 52], chord: [52, 58, 62, 67, 69] }, // Bar 2: C13
    { bass: [48, 52, 55], chord: [52, 58, 62, 64, 69] }, // Bar 3: C13
    { bass: [41, 48, 50], chord: [53, 57, 60, 64, 67] }, // Bar 4: Fmaj9 -> Dm9 vibe
    { bass: [41, 45, 48], chord: [53, 57, 63, 67, 69] }, // Bar 5: F13 (lush dominant pull to Bb!)
    { bass: [46, 53, 50], chord: [50, 53, 57, 60, 62] }, // Bar 6: Bbmaj9
    { bass: [43, 48, 48], chord: [53, 57, 60, 64, 67], chord2: [52, 58, 61, 64, 69] }, // Bar 7: Gm9/F -> C13b9
    { bass: [41, 48, 41], chord: [53, 57, 60, 64, 67] }  // Bar 8: Fmaj9 velvet resolution!
  ];

  function createBirthdayAudio(callbacks) {
    const onBeat = (callbacks && callbacks.onBeat) || function () {};
    const onNote = (callbacks && callbacks.onNote) || function () {};

    let ctx = null;
    let masterGain = null;
    let dryBus = null;
    let reverbSend = null;
    let noiseBuffer = null;
    let isPlaying = false;
    let isMuted = false;

    let schedulerId = null;
    let nextLoopStartTime = 0;
    let scheduledThroughBeat = -1;
    let loopCount = 0;
    let activeNoteEnd = 0;
    let activeNoteStart = 0;

    // Generate a lush, warm stereo jazz-lounge reverb impulse response procedurally!
    function buildReverbImpulse(audioCtx, durationSec, decay) {
      const rate = audioCtx.sampleRate;
      const length = Math.floor(rate * durationSec);
      const impulse = audioCtx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
          const t = i / length;
          const env = Math.pow(1 - t, decay) * (1 - Math.exp(-i / (rate * 0.012)));
          const raw = (Math.random() * 2 - 1) * env;
          // One-pole lowpass damping for silky warm velvet reverb tail
          lp = lp * 0.72 + raw * 0.28;
          data[i] = lp;
        }
      }
      return impulse;
    }

    // Gentle analog tape warmth saturator curve
    function makeWarmthCurve(amount) {
      const n = 512;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
      }
      return curve;
    }

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        ctx = new AudioCtx();

        // Warm analog bus -> Stereo Reverb + Dry -> Compressor -> Master
        const warmth = ctx.createWaveShaper();
        warmth.curve = makeWarmthCurve(1.45);
        warmth.oversample = '2x';

        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -15;
        compressor.knee.value = 20;
        compressor.ratio.value = 5;
        compressor.attack.value = 0.008;
        compressor.release.value = 0.18;

        masterGain = ctx.createGain();
        masterGain.gain.value = isMuted ? 0 : 0.82;

        dryBus = ctx.createGain();
        dryBus.gain.value = 0.88;

        const convolver = ctx.createConvolver();
        convolver.buffer = buildReverbImpulse(ctx, 2.1, 2.8);

        const reverbFilter = ctx.createBiquadFilter();
        reverbFilter.type = 'lowpass';
        reverbFilter.frequency.value = 2600;

        reverbSend = ctx.createGain();
        reverbSend.gain.value = 0.38;

        dryBus.connect(warmth);
        reverbSend.connect(convolver);
        convolver.connect(reverbFilter);
        reverbFilter.connect(warmth);

        warmth.connect(compressor);
        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);

        // Reusable white noise buffer for sax breath & lush percussion
        const bufferSize = Math.floor(ctx.sampleRate * 0.5);
        noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return true;
    }

    // ---------------------------------------------------------
    // INSTRUMENT 1: Sultry Breathy Tenor Saxophone Lead!
    // ---------------------------------------------------------
    function playSultrySaxNote(time, midi, durSec, accent, slideFromMidi) {
      const targetFreq = midiToFreq(midi);
      const startFreq = slideFromMidi ? midiToFreq(slideFromMidi) : targetFreq * 0.965;

      // Dual slightly detuned sawtooth + mellow body triangle for rich brassy reed harmonics
      const oscReed = ctx.createOscillator();
      const oscWarm = ctx.createOscillator();
      const oscSub = ctx.createOscillator();
      oscReed.type = 'sawtooth';
      oscWarm.type = 'triangle';
      oscSub.type = 'sine';

      // Silky pitch scoop/portamento into the note!
      const slideTime = slideFromMidi ? 0.13 : 0.055;
      [oscReed, oscWarm].forEach((osc, i) => {
        const detuneMul = i === 0 ? 1 : 1.003;
        osc.frequency.setValueAtTime(startFreq * detuneMul, time);
        osc.frequency.exponentialRampToValueAtTime(targetFreq * detuneMul, time + slideTime);
      });
      oscSub.frequency.setValueAtTime(startFreq * 0.5, time);
      oscSub.frequency.exponentialRampToValueAtTime(targetFreq * 0.5, time + slideTime);

      // Expressive delayed vibrato LFO (kicks in smoothly as the sax holds a note!)
      const vibOsc = ctx.createOscillator();
      const vibGain = ctx.createGain();
      vibOsc.type = 'sine';
      vibOsc.frequency.value = 5.4;
      vibGain.gain.setValueAtTime(0.01, time);
      vibGain.gain.linearRampToValueAtTime(0.01, time + Math.min(0.16, durSec * 0.3));
      vibGain.gain.linearRampToValueAtTime(targetFreq * 0.014, time + Math.min(0.45, durSec * 0.85));
      vibOsc.connect(vibGain);
      vibGain.connect(oscReed.frequency);
      vibGain.connect(oscWarm.frequency);

      // Saxophone resonant body filter (warm vocal-like horn formant!)
      const hornFilter = ctx.createBiquadFilter();
      hornFilter.type = 'lowpass';
      hornFilter.Q.value = 2.4;
      const brightPeak = accent ? 2200 : 1650;
      hornFilter.frequency.setValueAtTime(620, time);
      hornFilter.frequency.exponentialRampToValueAtTime(brightPeak, time + 0.12);
      hornFilter.frequency.exponentialRampToValueAtTime(1150, time + durSec);

      // Mid-body formant peak (~880 Hz gives unmistakable tenor sax warmth!)
      const formant = ctx.createBiquadFilter();
      formant.type = 'peaking';
      formant.frequency.value = 880;
      formant.Q.value = 1.6;
      formant.gain.value = 5.5;

      // Soft airy breath chiff layered into the horn
      const breathSrc = ctx.createBufferSource();
      breathSrc.buffer = noiseBuffer;
      breathSrc.loop = true;
      const breathBp = ctx.createBiquadFilter();
      breathBp.type = 'bandpass';
      breathBp.frequency.value = 2800;
      breathBp.Q.value = 1.8;
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(0.0001, time);
      breathGain.gain.linearRampToValueAtTime(accent ? 0.036 : 0.024, time + 0.04);
      breathGain.gain.exponentialRampToValueAtTime(0.008, time + durSec * 0.7);
      breathGain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.08);
      breathSrc.connect(breathBp);
      breathBp.connect(breathGain);

      // Expression envelope (silky bloom + lingering breath release)
      const saxGain = ctx.createGain();
      const peak = accent ? 0.30 : 0.23;
      saxGain.gain.setValueAtTime(0.0001, time);
      saxGain.gain.linearRampToValueAtTime(peak, time + 0.065);
      saxGain.gain.linearRampToValueAtTime(peak * 0.85, time + durSec * 0.78);
      saxGain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.18);

      const subGain = ctx.createGain();
      subGain.gain.value = 0.14;

      oscReed.connect(hornFilter);
      oscWarm.connect(hornFilter);
      oscSub.connect(subGain);
      subGain.connect(hornFilter);

      hornFilter.connect(formant);
      formant.connect(saxGain);
      breathGain.connect(saxGain);

      // Rich stereo reverb send on the sax!
      const saxReverbTap = ctx.createGain();
      saxReverbTap.gain.value = 0.78;
      saxGain.connect(dryBus);
      saxGain.connect(saxReverbTap);
      saxReverbTap.connect(reverbSend);

      const stopAt = time + durSec + 0.24;
      oscReed.start(time);
      oscWarm.start(time);
      oscSub.start(time);
      vibOsc.start(time);
      breathSrc.start(time);

      oscReed.stop(stopAt);
      oscWarm.stop(stopAt);
      oscSub.stop(stopAt);
      vibOsc.stop(stopAt);
      breathSrc.stop(stopAt);
    }

    // ---------------------------------------------------------
    // INSTRUMENT 2: Silky Vintage Fender Rhodes Electric Piano
    // ---------------------------------------------------------
    function playRhodesChord(time, midiNotes, durSec, rolled) {
      const chordBus = ctx.createGain();
      // Classic Rhodes dreamy stereo-like warm tremolo
      const tremOsc = ctx.createOscillator();
      const tremDepth = ctx.createGain();
      tremOsc.frequency.value = 4.2;
      tremDepth.gain.value = 0.04;
      chordBus.gain.value = 0.18;
      tremOsc.connect(tremDepth);
      tremDepth.connect(chordBus.gain);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2100;

      chordBus.connect(lp);
      lp.connect(dryBus);
      const revTap = ctx.createGain();
      revTap.gain.value = 0.62;
      lp.connect(revTap);
      revTap.connect(reverbSend);

      const maxStop = time + durSec + 0.45;
      tremOsc.start(time);
      tremOsc.stop(maxStop);

      midiNotes.forEach((m, idx) => {
        const noteTime = time + (rolled ? idx * 0.026 : idx * 0.008);
        const freq = midiToFreq(m);

        // Fundamental tine (pure warm sine) + glass bell overtone (FM-ish 3x sine ping)
        const fund = ctx.createOscillator();
        const bell = ctx.createOscillator();
        const noteGain = ctx.createGain();
        const bellGain = ctx.createGain();

        fund.type = 'sine';
        fund.frequency.setValueAtTime(freq, noteTime);

        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq * 3, noteTime);

        bellGain.gain.setValueAtTime(0.14, noteTime);
        bellGain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.16);

        noteGain.gain.setValueAtTime(0.0001, noteTime);
        noteGain.gain.linearRampToValueAtTime(0.24, noteTime + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.11, noteTime + durSec * 0.5);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteTime + durSec + 0.32);

        fund.connect(noteGain);
        bell.connect(bellGain);
        bellGain.connect(noteGain);
        noteGain.connect(chordBus);

        fund.start(noteTime);
        bell.start(noteTime);
        fund.stop(noteTime + durSec + 0.36);
        bell.stop(noteTime + durSec + 0.36);
      });
    }

    // Silky Harp / Celesta Romantic Glissando on the turnaround!
    function playRomanticGliss(time) {
      const notes = [65, 67, 69, 72, 76, 77, 79, 81, 84]; // Lush Fmaj9 upward shimmer
      notes.forEach((m, i) => {
        const t = time + i * 0.048;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(midiToFreq(m), t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(g);
        g.connect(dryBus);
        g.connect(reverbSend);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    }

    // ---------------------------------------------------------
    // INSTRUMENT 3: Deep Silky Fingered R&B Sub-Bass
    // ---------------------------------------------------------
    function playSmoothBass(time, midi, durSec, slideFrom) {
      const freq = midiToFreq(midi);
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';

      if (slideFrom) {
        const f0 = midiToFreq(slideFrom);
        osc1.frequency.setValueAtTime(f0, time);
        osc1.frequency.exponentialRampToValueAtTime(freq, time + 0.09);
        osc2.frequency.setValueAtTime(f0, time);
        osc2.frequency.exponentialRampToValueAtTime(freq, time + 0.09);
      } else {
        osc1.frequency.setValueAtTime(freq, time);
        osc2.frequency.setValueAtTime(freq, time);
      }

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, time);
      lp.frequency.exponentialRampToValueAtTime(190, time + durSec);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.36, time + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.22, time + durSec * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.06);

      const g2 = ctx.createGain();
      g2.gain.value = 0.32;

      osc1.connect(lp);
      osc2.connect(g2);
      g2.connect(lp);
      lp.connect(gain);
      gain.connect(dryBus);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durSec + 0.09);
      osc2.stop(time + durSec + 0.09);
    }

    // ---------------------------------------------------------
    // INSTRUMENT 4: Velvet Slow-Jam R&B Drums (Kick, Finger Snap, Swung Hat)
    // ---------------------------------------------------------
    function playVelvetKick(time, soft) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, time);
      osc.frequency.exponentialRampToValueAtTime(38, time + 0.14);

      gain.gain.setValueAtTime(soft ? 0.24 : 0.42, time);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.28);

      osc.connect(gain);
      gain.connect(dryBus);
      osc.start(time);
      osc.stop(time + 0.3);
    }

    function playFingerSnap(time) {
      if (!noiseBuffer) return;
      // Double micro-transient noise bursts = crisp realistic slow-jam finger snap!
      [0, 0.011].forEach((offset, idx) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = idx === 0 ? 2200 : 2750;
        bp.Q.value = 2.6;

        const g = ctx.createGain();
        g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.22, time + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, time + offset + 0.075);

        src.connect(bp);
        bp.connect(g);
        g.connect(dryBus);
        g.connect(reverbSend);
        src.start(time + offset);
        src.stop(time + offset + 0.09);
      });
    }

    function playSilkyHat(time, accent) {
      if (!noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7200;

      const g = ctx.createGain();
      g.gain.setValueAtTime(accent ? 0.055 : 0.028, time);
      g.gain.exponentialRampToValueAtTime(0.0006, time + (accent ? 0.085 : 0.045));

      src.connect(hp);
      hp.connect(g);
      g.connect(dryBus);
      src.start(time);
      src.stop(time + 0.1);
    }

    function scheduleBeat(globalBeatIndex) {
      const loopIdx = Math.floor(globalBeatIndex / LOOP_BEATS);
      const beatInLoop = globalBeatIndex % LOOP_BEATS;
      const barIdx = Math.floor(beatInLoop / 3);
      const beatInBar = beatInLoop % 3;
      const time = nextLoopStartTime + (loopIdx * LOOP_BEATS + beatInLoop) * BEAT_SEC;

      // 1. Schedule Tenor Saxophone Melody notes inside [beatInLoop, beatInLoop + 1)
      for (const [startB, midi, durB, accent, slideFrom] of MELODY) {
        if (startB >= beatInLoop && startB < beatInLoop + 1) {
          const noteTime = time + (startB - beatInLoop) * BEAT_SEC;
          const durSec = durB * BEAT_SEC;
          playSultrySaxNote(noteTime, midi, durSec, accent, slideFrom);

          const delayMs = Math.max(0, (noteTime - ctx.currentTime) * 1000);
          window.setTimeout(() => {
            if (isPlaying) {
              activeNoteStart = ctx.currentTime;
              activeNoteEnd = ctx.currentTime + durSec;
              onNote(accent, midi >= 69);
            }
          }, delayMs);
        }
      }

      // 2. Schedule Rhodes Chords, R&B Bass, and Velvet Pocket Drums
      const barInfo = BARS[barIdx];
      if (barInfo) {
        const prevBass = beatInBar > 0 ? barInfo.bass[beatInBar - 1] : null;
        if (beatInBar === 0) {
          playVelvetKick(time, false);
          playSmoothBass(time, barInfo.bass[0], BEAT_SEC * 1.45, null);
          playRhodesChord(time, barInfo.chord, BEAT_SEC * 2.4, true);
        } else if (beatInBar === 1) {
          playFingerSnap(time);
          // Syncopated slow-jam ghost kick on the "and" of beat 2!
          playVelvetKick(time + BEAT_SEC * 0.58, true);
          playSmoothBass(time + BEAT_SEC * 0.58, barInfo.bass[1], BEAT_SEC * 0.5, prevBass);
        } else {
          playFingerSnap(time);
          const c = barInfo.chord2 || barInfo.chord;
          playRhodesChord(time, c, BEAT_SEC * 0.95, false);
          playSmoothBass(time, barInfo.bass[2], BEAT_SEC * 0.85, barInfo.bass[1]);
        }

        // Swung silky 8th-note hi-hats
        playSilkyHat(time, beatInBar === 0);
        playSilkyHat(time + BEAT_SEC * 0.62, false);

        // Romantic harp shimmer glissando on Bar 8 beat 2!
        if (barIdx === 8 && beatInBar === 2) {
          playRomanticGliss(time);
        }
      }

      // 3. Visual Groove Beat Callback
      const beatDelayMs = Math.max(0, (time - ctx.currentTime) * 1000);
      const isStrong = beatInBar === 0 || (barIdx === 5 && beatInBar === 0) || (barIdx === 8 && beatInBar === 0);
      window.setTimeout(() => {
        if (isPlaying) onBeat(isStrong, beatInLoop);
      }, beatDelayMs);
    }

    function schedulerTick() {
      if (!isPlaying || !ctx) return;
      const lookaheadSec = 0.28;
      const targetTime = ctx.currentTime + lookaheadSec;

      while (true) {
        const nextBeat = scheduledThroughBeat + 1;
        const nextBeatTime = nextLoopStartTime + nextBeat * BEAT_SEC;
        if (nextBeatTime > targetTime) break;
        scheduleBeat(nextBeat);
        scheduledThroughBeat = nextBeat;
        loopCount = Math.floor(nextBeat / LOOP_BEATS);
      }
    }

    function start() {
      if (!ensureContext()) return;
      stop();
      isPlaying = true;
      // Start immediately on beat 2 ("Hap-py" pickup scoop!)
      nextLoopStartTime = ctx.currentTime + 0.06 - 2 * BEAT_SEC;
      scheduledThroughBeat = 1;
      schedulerTick();
      schedulerId = window.setInterval(schedulerTick, 60);
    }

    function stop() {
      isPlaying = false;
      if (schedulerId !== null) {
        window.clearInterval(schedulerId);
        schedulerId = null;
      }
    }

    function setMuted(muted) {
      isMuted = !!muted;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.82, ctx.currentTime, 0.025);
      }
      return isMuted;
    }

    // Continuous smooth musical phase & sax intensity for silky-smooth seductive choreography!
    function getGrooveState(fallbackTimeSec) {
      if (!ctx || !isPlaying) {
        return {
          beatPos: fallbackTimeSec / BEAT_SEC,
          saxSwell: 0.5 + 0.5 * Math.sin(fallbackTimeSec * 2.4)
        };
      }
      const beatPos = (ctx.currentTime - nextLoopStartTime) / BEAT_SEC;
      let saxSwell = 0;
      if (ctx.currentTime >= activeNoteStart && ctx.currentTime <= activeNoteEnd) {
        const progress = (ctx.currentTime - activeNoteStart) / Math.max(0.08, activeNoteEnd - activeNoteStart);
        saxSwell = Math.sin(Math.min(1, progress) * Math.PI);
      }
      return { beatPos, saxSwell };
    }

    function getState() {
      return { isPlaying, isMuted, loopCount, bpm: BPM };
    }

    return {
      start,
      stop,
      setMuted,
      getGrooveState,
      getState
    };
  }

  global.createBirthdayAudio = createBirthdayAudio;
})(window);
