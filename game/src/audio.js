// The Keeper's Lamp — sound, synthesized live with the Web Audio API. No
// audio files to ship, so the game stays a handful of static files and plays
// offline. Every sound is a few oscillators or a short burst of filtered
// noise, kept quiet and warm. The context is created on the first user
// gesture (browsers forbid sound before one) and `M` mutes everything.

let ctx = null;
let muted = false;
let noiseBuffer = null;

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const len = ctx.sampleRate;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** A short sine note that fades out. */
function tone(freq, dur, vol, when = 0, type = 'sine') {
  const ac = audio();
  if (ac === null || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A burst of noise through a low-pass filter, for strikes and whooshes. */
function noise(dur, vol, freq, when = 0) {
  const ac = audio();
  if (ac === null || muted || noiseBuffer === null) return;
  const t0 = ac.currentTime + when;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq, t0);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 0.25), t0 + dur);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

/** Play one named game sound. Unknown names are silent. */
export function playSound(name) {
  switch (name) {
    case 'blip':
      tone(620, 0.09, 0.10);
      break;
    case 'pickup':
      tone(523, 0.12, 0.12);
      tone(784, 0.18, 0.12, 0.09);
      break;
    case 'unlock':
      tone(392, 0.07, 0.12, 0, 'triangle');
      tone(523, 0.07, 0.12, 0.08, 'triangle');
      break;
    case 'strike':
      noise(0.16, 0.22, 5200);
      break;
    case 'whoosh':
      noise(0.9, 0.16, 900);
      tone(220, 0.8, 0.05, 0, 'triangle');
      break;
    case 'win':
      tone(523, 0.25, 0.12);
      tone(659, 0.25, 0.12, 0.14);
      tone(784, 0.4, 0.12, 0.28);
      break;
    default:
      break;
  }
}

/** Warm the audio context up on a user gesture, so the first real sound is ready. */
export function unlockAudio() {
  audio();
}

/** Toggle mute; returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}
