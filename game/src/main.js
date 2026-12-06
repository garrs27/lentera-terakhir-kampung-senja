// Boot and the one loop: input every frame, the world advances in fixed
// 1/60 s steps, the renderer paints what is there. Sound is tiny WebAudio
// bleeps generated in code (no audio files), with a mute toggle.
// ?seed=N fixes the pattern. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { EVENT_CATCH, EVENT_PICKUP, EVENT_TALK, EVENT_WIN, createWorld, step, takeEvents } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas, world, handleEvent);

let audio = null;
function beep(freq, dur = 0.09, type = 'sine', vol = 0.05) {
  if (world.muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = vol;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.stop(audio.currentTime + dur);
  } catch {
    // Audio is decoration: silence never blocks play.
  }
}

function handleEvent(event) {
  if (event === EVENT_PICKUP) beep(660, 0.12, 'triangle');
  else if (event === EVENT_CATCH) beep(880, 0.1, 'sine');
  else if (event === EVENT_TALK) beep(440, 0.08, 'sine');
  else if (event === EVENT_WIN) {
    beep(523, 0.15, 'triangle');
    setTimeout(() => beep(659, 0.15, 'triangle'), 140);
    setTimeout(() => beep(784, 0.25, 'triangle'), 280);
  }
  const line = world.latestLine;
  if (status && line) status.textContent = `${line.speaker}: ${line.text}`;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, { time: scene.time, showAllHotspots: scene.showAllHotspots });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    step(world, dt);
    for (const e of takeEvents(world)) handleEvent(e);
    renderer.draw(world, { time: now / 1000, hover: input.hover, mouse: input.mouse });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
