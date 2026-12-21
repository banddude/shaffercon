// Shared by the five standalone canvas pages. No network, advertising or accounts.
const Arcade = (() => {
  const memory = new Map();
  const store = {
    getItem(key) {
      if (memory.has(key)) return memory.get(key);
      try { return localStorage.getItem(key); } catch { return null; }
    },
    setItem(key, value) {
      memory.set(key, String(value));
      try { localStorage.setItem(key, value); } catch { /* Keep playing in private mode. */ }
    },
    scores(key) {
      try {
        const rows = JSON.parse(store.getItem(key));
        return Array.isArray(rows) ? rows.filter(row =>
          typeof row?.name === 'string' && Number.isFinite(row.score)).slice(0, 10) : [];
      } catch { return []; }
    },
  };
  const pause = document.querySelector('#pause-match');
  const dialog = document.querySelector('#arcade-pause');
  const sound = document.querySelector('#arcade-sound');
  let audio, resetControls, playing = false, paused = false;
  let enabled = store.getItem('arcade-sound') === 'yes';
  let last, remainder = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function enableAudio() {
    if (!enabled) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { /* Audio is optional. */ }
  }
  function tone(pitch = 660, duration = .07, finish = pitch * 1.2) {
    if (!enabled || !audio || paused || audio.state !== 'running') return;
    const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.linearRampToValueAtTime(finish, now + duration);
    gain.gain.setValueAtTime(.085, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(now + duration);
  }
  function label() {
    sound.textContent = enabled ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-pressed', String(enabled));
  }
  label();
  sound.onclick = () => {
    enabled = !enabled; label();
    store.setItem('arcade-sound', enabled ? 'yes' : 'no');
    enableAudio(); tone(); sound.blur();
  };
  function suspend() {
    if (!playing || paused) return;
    paused = true;
    resetControls?.();
    if (document.pointerLockElement) document.exitPointerLock?.();
    dialog.showModal();
  }
  function resume() {
    resetControls?.();
    paused = false;
    last = undefined;
    dialog.close();
    document.activeElement?.blur();
  }
  pause.onclick = suspend;
  dialog.querySelector('button').onclick = resume;
  dialog.addEventListener('cancel', e => { e.preventDefault(); resume(); });
  window.addEventListener('blur', suspend);
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  document.addEventListener('pointerdown', enableAudio, { passive: true });
  window.addEventListener('keydown', e => {
    enableAudio();
    if (playing && (e.code === 'KeyP' || e.code === 'Escape')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) paused ? resume() : suspend();
    } else if (paused || e.target.matches?.('input,textarea')) {
      // Don't let keys used in an alias field start another match.
      e.stopPropagation();
      if (e.key === 'Enter' && e.target.matches?.('input')) {
        e.target.closest('div[id*="name" i],#alias')?.querySelector('button')?.click();
      }
    } else if (e.code === 'Enter' && !playing && e.target === document.body && !e.repeat) {
      const action = document.querySelector('#start-btn,#startBtn,#startGameBtn');
      if (action?.getClientRects().length && !document.querySelector('.tutorial-overlay.active')) {
        e.preventDefault(); e.stopImmediatePropagation(); action.click();
      }
    }
  }, true);
  return {
    store, tone,
    get reduced() { return motion.matches; },
    get paused() { return paused; },
    begin(clear) {
      resetControls = clear;
      last = undefined; remainder = 0;
      playing = true; pause.hidden = false;
      document.body.classList.add('in-play');
      document.activeElement?.blur();
    },
    finish() {
      playing = false; pause.hidden = true;
      resetControls?.();
      if (paused) resume();
      document.body.classList.remove('in-play');
    },
    // Run gameplay at the same speed on 60 Hz and 120 Hz displays. Drop long stalls.
    step(timestamp, update) {
      if (paused) { last = undefined; return false; }
      remainder += last === undefined ? 1 : Math.max(0, Math.min(4, (timestamp - last) * .06));
      last = timestamp;
      if (remainder < 1) return false;
      while (remainder >= 1) { remainder--; update(1 / 60); }
      return true;
    },
  };
})();
