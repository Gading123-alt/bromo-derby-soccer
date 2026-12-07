// Bromo Derby — every sound is synthesised with WebAudio: no audio files.
// Whistles, kicks, bounces and the crowd are all oscillators and filtered noise.
let audioContext = null;
let muted = false;
let crowdGain = null;
let crowdSource = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (crowdGain) crowdGain.gain.value = muted ? 0 : 0.05;
  return muted;
}

/** Lazily create the context on the first user gesture; never throw. */
export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    startCrowdBed(audioContext);
  } catch {
    audioContext = null;
  }
  return audioContext;
}

function startCrowdBed(ctx) {
  try {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    crowdSource = ctx.createBufferSource();
    crowdSource.buffer = buffer;
    crowdSource.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 480;
    filter.Q.value = 0.6;
    crowdGain = ctx.createGain();
    crowdGain.gain.value = muted ? 0 : 0.05;
    crowdSource.connect(filter).connect(crowdGain).connect(ctx.destination);
    crowdSource.start();
  } catch {
    crowdGain = null;
  }
}

/** Raise the crowd bed briefly, e.g. after a goal. */
export function swellCrowd(level, seconds) {
  if (!audioContext || !crowdGain || muted) return;
  try {
    const now = audioContext.currentTime;
    crowdGain.gain.cancelScheduledValues(now);
    crowdGain.gain.setValueAtTime(crowdGain.gain.value, now);
    crowdGain.gain.linearRampToValueAtTime(level, now + 0.08);
    crowdGain.gain.linearRampToValueAtTime(0.05, now + seconds);
  } catch { /* audio is best-effort */ }
}

function tone(frequency, duration, type, volume, slideTo) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch { /* ignore */ }
}

function noiseBurst(duration, volume, frequency) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  try {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  } catch { /* ignore */ }
}

/** A boot hitting the ball; louder and lower with more power. */
export function playKick(power) {
  tone(150 + power * 60, 0.09, 'sine', 0.25 + power * 0.35, 55);
  noiseBurst(0.06, 0.12 + power * 0.2, 900);
}

/** A short pass tap. */
export function playPass() {
  tone(210, 0.07, 'triangle', 0.2, 120);
}

/** The ball bouncing on the turf. */
export function playBounce(strength) {
  tone(120, 0.06, 'sine', 0.08 + strength * 0.15, 70);
}

/** A referee whistle: one blast, two blasts, or the long full-time blast. */
export function playWhistle(kind) {
  const blasts = kind === 'fulltime' ? [0, 0.55, 1.1] : kind === 'double' ? [0, 0.28] : [0];
  const length = kind === 'fulltime' ? 0.5 : 0.22;
  blasts.forEach((delay) => {
    window.setTimeout(() => {
      tone(2350, length, 'square', 0.11, 2250);
      tone(2480, length, 'square', 0.07, 2380);
    }, delay * 1000);
  });
}

/** The crowd roaring after a goal: noise swell plus a rising cheer tone. */
export function playGoalCheer() {
  noiseBurst(1.4, 0.5, 750);
  tone(520, 0.9, 'sawtooth', 0.05, 880);
  swellCrowd(0.22, 3.2);
}

/** A shorter crowd swell, for the full-time whistle. */
export function playCheer() {
  noiseBurst(0.9, 0.35, 700);
  swellCrowd(0.16, 2.2);
}

/** A soft click for menu movement. */
export function playClick() {
  tone(660, 0.05, 'triangle', 0.14, 520);
}

/** The thud of a goalkeeper's save. */
export function playSave() {
  noiseBurst(0.12, 0.3, 500);
  tone(95, 0.14, 'sine', 0.3, 50);
}
