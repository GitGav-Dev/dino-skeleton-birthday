/* =========================================================
   Happy Birthday Party Music Synthesizer (Web Audio API)
   - Full cheerful arrangement of "Happy Birthday to You" in F Major
   - Multi-instrument: bright marimba/bell lead, bouncy party chords,
     warm bassline, and festive percussion (kick, clap, hi-hat)
   - Zero external audio files; loops seamlessly with beat callbacks!
   ========================================================= */

(function (global) {
  'use strict';

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Exact "Happy Birthday to You" melody in F Major (3/4 upbeat party bounce!)
  // Loop length = 27 beats (9 bars of 3/4: 1 pickup bar + 8 song bars)
  const LOOP_BEATS = 27;
  const BPM = 132;
  const BEAT_SEC = 60 / BPM;

  // [startBeat, midiNote, durationBeats, accent]
  const MELODY = [
    // Bar 0 pickup: "Hap-py"
    [2.0, 72, 0.72, false],
    [2.75, 72, 0.25, false],
    // Bar 1: "Birth-day to"
    [3.0, 74, 0.95, true],
    [4.0, 72, 0.95, false],
    [5.0, 77, 0.95, true],
    // Bar 2: "you! Hap-py"
    [6.0, 76, 1.85, true],
    [8.0, 72, 0.72, false],
    [8.75, 72, 0.25, false],
    // Bar 3: "Birth-day to"
    [9.0, 74, 0.95, true],
    [10.0, 72, 0.95, false],
    [11.0, 79, 0.95, true],
    // Bar 4: "you! Hap-py"
    [12.0, 77, 1.85, true],
    [14.0, 72, 0.72, false],
    [14.75, 72, 0.25, false],
    // Bar 5: "Birth-day dear" (Big joyful high C6!)
    [15.0, 84, 0.95, true],
    [16.0, 81, 0.95, false],
    [17.0, 77, 0.95, false],
    // Bar 6: "Friend! Hap-py"
    [18.0, 76, 0.95, true],
    [19.0, 74, 0.95, false],
    [20.0, 82, 0.72, true],
    [20.75, 82, 0.25, false],
    // Bar 7: "Birth-day to"
    [21.0, 81, 0.95, true],
    [22.0, 77, 0.95, false],
    [23.0, 79, 0.95, true],
    // Bar 8: "YOU!!!" + celebratory sparkle arpeggio
    [24.0, 77, 2.2, true],
    [26.25, 81, 0.25, false],
    [26.5, 84, 0.25, false],
    [26.75, 89, 0.25, true]
  ];

  // Bar-by-bar chord & bass progression (9 bars of 3 beats each)
  const BARS = [
    { bass: [41, 48, 48], chord: [53, 57, 60] },       // Bar 0 (pickup): F
    { bass: [41, 48, 53], chord: [53, 57, 60] },       // Bar 1: F
    { bass: [48, 55, 52], chord: [52, 55, 58, 60] },   // Bar 2: C7
    { bass: [48, 55, 52], chord: [52, 55, 58, 60] },   // Bar 3: C7
    { bass: [41, 48, 53], chord: [53, 57, 60] },       // Bar 4: F
    { bass: [41, 45, 48], chord: [53, 57, 60, 63] },   // Bar 5: F -> F7
    { bass: [46, 53, 50], chord: [50, 53, 58] },       // Bar 6: Bb
    { bass: [48, 48, 48], chord: [53, 57, 60] },       // Bar 7: F/C -> C7
    { bass: [41, 48, 41], chord: [53, 57, 60, 65] }    // Bar 8: F (party resolution!)
  ];

  function createBirthdayAudio(callbacks) {
    const onBeat = (callbacks && callbacks.onBeat) || function () {};
    const onNote = (callbacks && callbacks.onNote) || function () {};

    let ctx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let isPlaying = false;
    let isMuted = false;

    let schedulerId = null;
    let nextLoopStartTime = 0;
    let scheduledThroughBeat = -1;
    let loopCount = 0;

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        ctx = new AudioCtx();

        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.15;

        masterGain = ctx.createGain();
        masterGain.gain.value = isMuted ? 0 : 0.72;

        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);
        ctx._inputNode = compressor;

        // Reusable white noise buffer for festive clap/shaker drums
        const bufferSize = ctx.sampleRate * 0.25;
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

    function playMelodyNote(time, midi, durSec, accent) {
      const freq = midiToFreq(midi);

      // Warm celebratory marimba/chime primary oscillator
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, time);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(accent ? 0.26 : 0.18, time);
      g2.gain.exponentialRampToValueAtTime(0.001, time + Math.min(durSec, 0.22));

      const peak = accent ? 0.34 : 0.26;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(peak * 0.42, time + durSec * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.08);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(ctx._inputNode);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durSec + 0.1);
      osc2.stop(time + durSec + 0.1);
    }

    function playChord(time, midiNotes, durSec) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, time);
      filter.frequency.exponentialRampToValueAtTime(680, time + durSec);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.11, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec);

      filter.connect(gain);
      gain.connect(ctx._inputNode);

      midiNotes.forEach((m) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(midiToFreq(m), time);
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + durSec + 0.04);
      });
    }

    function playBass(time, midi, durSec) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.28, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec);

      osc.connect(gain);
      gain.connect(ctx._inputNode);
      osc.start(time);
      osc.stop(time + durSec + 0.04);
    }

    function playKick(time) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);

      gain.gain.setValueAtTime(0.36, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

      osc.connect(gain);
      gain.connect(ctx._inputNode);
      osc.start(time);
      osc.stop(time + 0.18);
    }

    function playClap(time, loud) {
      if (!noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1850;
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(loud ? 0.18 : 0.11, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx._inputNode);
      src.start(time);
      src.stop(time + 0.13);
    }

    function scheduleBeat(globalBeatIndex) {
      const loopIdx = Math.floor(globalBeatIndex / LOOP_BEATS);
      const beatInLoop = globalBeatIndex % LOOP_BEATS;
      const barIdx = Math.floor(beatInLoop / 3);
      const beatInBar = beatInLoop % 3;
      const time = nextLoopStartTime + (loopIdx * LOOP_BEATS + beatInLoop) * BEAT_SEC;

      // Schedule any melody notes that begin within [beatInLoop, beatInLoop + 1)
      for (const [startB, midi, durB, accent] of MELODY) {
        if (startB >= beatInLoop && startB < beatInLoop + 1) {
          const noteTime = time + (startB - beatInLoop) * BEAT_SEC;
          playMelodyNote(noteTime, midi, durB * BEAT_SEC, accent);

          const delayMs = Math.max(0, (noteTime - ctx.currentTime) * 1000);
          window.setTimeout(() => {
            if (isPlaying) onNote(accent, midi >= 81);
          }, delayMs);
        }
      }

      // Accompaniment chords & bass
      const barInfo = BARS[barIdx];
      if (barInfo) {
        playBass(time, barInfo.bass[beatInBar], BEAT_SEC * 0.82);
        if (beatInBar === 0) {
          playKick(time);
          playChord(time, barInfo.chord, BEAT_SEC * 0.65);
        } else {
          playClap(time, beatInBar === 2);
          // On bar 7 beat 2 switch to C7 tension before big F resolution!
          const chordNotes = (barIdx === 7 && beatInBar === 2) ? [52, 55, 58, 60] : barInfo.chord;
          playChord(time, chordNotes, BEAT_SEC * 0.42);
        }
      }

      // Visual beat sync callback
      const beatDelayMs = Math.max(0, (time - ctx.currentTime) * 1000);
      const isStrong = beatInBar === 0 || (barIdx === 8 && beatInBar === 0);
      window.setTimeout(() => {
        if (isPlaying) onBeat(isStrong, beatInLoop);
      }, beatDelayMs);
    }

    function schedulerTick() {
      if (!isPlaying || !ctx) return;
      const lookaheadSec = 0.25;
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
      // Start right on beat 2 (the "Hap-py" pickup!) immediately on click!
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
        masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.72, ctx.currentTime, 0.02);
      }
      return isMuted;
    }

    function getState() {
      return { isPlaying, isMuted, loopCount };
    }

    return {
      start,
      stop,
      setMuted,
      getState
    };
  }

  global.createBirthdayAudio = createBirthdayAudio;
})(window);
