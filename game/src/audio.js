// LINKWORD sounds: small WebAudio blips, no files, no network. Everything is
// guarded, so a browser without audio never breaks the game.
let context = null;
let muted = false;

// Is sound on?
export function isMuted() {
  return muted;
}

// Flip the mute switch; returns the new state.
export function toggleMute() {
  muted = !muted;
  return muted;
}

// The shared audio context, built lazily on first use.
function audioContext() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    context = null;
  }
  return context;
}

// One short tone: a frequency, a length in seconds, a wave shape.
export function tone(freq, seconds, type = 'sine', volume = 0.05) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish; a failure here is never the game's problem.
  }
}

// A soft click for typing a tile.
export function sfxType() {
  tone(620, 0.05, 'triangle', 0.03);
}

// Two rising notes for a word well played.
export function sfxPlay() {
  tone(523, 0.08, 'sine', 0.05);
  setTimeout(() => tone(784, 0.12, 'sine', 0.05), 70);
}

// A bright arpeggio for a long word and its bonus seconds.
export function sfxBonus() {
  tone(523, 0.08, 'sine', 0.05);
  setTimeout(() => tone(659, 0.08, 'sine', 0.05), 70);
  setTimeout(() => tone(880, 0.16, 'sine', 0.05), 140);
}

// A low buzz for a word the list rejects.
export function sfxError() {
  tone(160, 0.15, 'sawtooth', 0.03);
}

// A gentle chime when the round ends.
export function sfxEnd() {
  tone(392, 0.15, 'sine', 0.05);
  setTimeout(() => tone(523, 0.2, 'sine', 0.05), 130);
}
