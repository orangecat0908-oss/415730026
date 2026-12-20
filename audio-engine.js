const AudioEngine = (() => {
  let ctx = null, muted = false, bgmTimer = null, currentMode = null, step = 0;
  const MELODIES = {
    intro: [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 880.0, 783.99],
    stage: [392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 587.33],
    win:   [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5],
    lose:  [392.0, 369.99, 349.23, 329.63, 293.66, 261.63]
  };
  function unlock() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function tone(freq, dur, type = 'triangle', vol = 0.06, delay = 0) {
    if (muted || !ctx) return;
    const now = ctx.currentTime + delay, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + dur + 0.03);
  }
  function setBGM(mode) {
    if (currentMode === mode && bgmTimer) return;
    currentMode = mode; step = 0;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    const seq = MELODIES[mode] || MELODIES.stage, tempo = mode === 'intro' ? 420 : 340;
    bgmTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      tone(seq[step % seq.length], tempo / 1000 * 0.82, mode === 'lose' ? 'sawtooth' : 'triangle', 0.035);
      step++;
    }, tempo);
  }
  function toggleMute() { muted = !muted; return muted; }
  function sfxClick() { unlock(); tone(660, 0.08, 'sine', 0.07); }
  function sfxDraw() { unlock(); tone(523.25, 0.09, 'triangle', 0.07, 0); tone(783.99, 0.12, 'triangle', 0.07, 0.07); }
  function sfxHint() { unlock(); tone(880, 0.1, 'sine', 0.07, 0); tone(1174.66, 0.14, 'sine', 0.07, 0.08); }
  function sfxCorrect() { unlock(); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.14, 'triangle', 0.08, i * 0.07)); }
  function sfxWrong() { unlock(); [311.13, 233.08].forEach((f, i) => tone(f, 0.22, 'sawtooth', 0.07, i * 0.12)); }
  return { unlock, setBGM, toggleMute, sfxClick, sfxDraw, sfxHint, sfxCorrect, sfxWrong };
})();