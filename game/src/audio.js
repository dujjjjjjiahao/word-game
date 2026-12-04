// A tiny, fail-safe WebAudio beeper (one lazy AudioContext).
export function createAudio() {
  let ctx = null;
  let broken = false;

  // Lazily create/resume the AudioContext; null when audio is unavailable.
  function ensure() {
    if (broken) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) {
          broken = true;
          return null;
        }
        ctx = new AC();
      }
      if (ctx.state === 'suspended' && ctx.resume) {
        const p = ctx.resume();
        if (p && p.catch) p.catch(() => {});
      }
      return ctx;
    } catch (e) {
      broken = true;
      ctx = null;
      return null;
    }
  }

  // Play one short quiet note, optionally scheduled after `delay` seconds.
  function blip(freq, dur, type, gain, delay) {
    if (api.muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const f = Math.max(20, Number(freq) || 440);
      const d = Math.max(0.01, Math.min(0.5, Number(dur) || 0.07));
      const g = Math.max(0.0001, Math.min(0.12, Number(gain) || 0.06));
      const t0 = c.currentTime + Math.max(0, Number(delay) || 0);
      const osc = c.createOscillator();
      const amp = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f, t0);
      amp.gain.setValueAtTime(0.0001, t0);
      amp.gain.linearRampToValueAtTime(g, t0 + 0.006);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      osc.connect(amp);
      amp.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + d + 0.02);
    } catch (e) {
      /* never throw for audio */
    }
  }

  const api = {
    muted: false,

    // Flip mute state and return the new value.
    toggleMute() {
      api.muted = !api.muted;
      return api.muted;
    },

    blip,

    // Two rising sine notes: success.
    good() {
      blip(660, 0.07, 'sine', 0.07, 0);
      blip(880, 0.07, 'sine', 0.07, 0.07);
    },

    // One low square note: rejection.
    bad() {
      blip(160, 0.12, 'square', 0.06, 0);
    },

    // One very short high blip: clock tick.
    tick() {
      blip(1200, 0.03, 'sine', 0.04, 0);
    },

    // Four-note rising arpeggio: round won.
    win() {
      const notes = [523, 659, 784, 1046];
      for (let i = 0; i < notes.length; i++) {
        blip(notes[i], 0.09, 'sine', 0.08, i * 0.09);
      }
    },
  };

  return api;
}
