// Scripted ?shot=start|play|end scenes: the autopilot plays the game's REAL
// rules forward deterministically from a fresh world (seed=1), then frames
// the scene. Shot staging cheats nothing about the rules — it only plays
// them, so every screenshot is a real render of the game's own code.
import { clickGround, clickHotspot, resetWorld, step } from './world.js';

// Run the world forward n seconds in fixed steps (Oyen finishes his hops).
function advance(world, seconds) {
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) step(world, dt);
}

// COVER — the most complete frame: warung front, Oyen + Bu RT, three
// hotspots glowing, a dialogue line, and the inventory ALREADY holding
// both objects (key + jar) after playing the real rules to get them.
// After talking to Bu RT, Oyen steps back to a clear spot so the two
// characters read separately instead of standing on top of each other.
export function stageStart(world) {
  resetWorld(world);
  clickHotspot(world, 'key');
  clickHotspot(world, 'chest');
  clickHotspot(world, 'burt');
  clickGround(world, 760);
  advance(world, 1.2);
  return { showAllHotspots: true, time: 2.0 };
}

// MID-PUZZLE — the garden: Oyen at the firefly bush, jar holding one
// firefly, dialogue line on screen.
export function stagePlay(world) {
  resetWorld(world);
  clickHotspot(world, 'key');
  clickHotspot(world, 'chest');
  clickHotspot(world, 'burt');
  clickHotspot(world, 'path');
  advance(world, 1.2);
  clickHotspot(world, 'bush');
  advance(world, 1.2);
  return { showAllHotspots: true, time: 3.5 };
}

// WIN — the full play-through: three fireflies, lantern lit, market lights
// on, win panel up.
export function stageEnd(world) {
  resetWorld(world);
  clickHotspot(world, 'key');
  clickHotspot(world, 'chest');
  clickHotspot(world, 'burt');
  clickHotspot(world, 'path');
  clickHotspot(world, 'bush');
  clickHotspot(world, 'bush');
  clickHotspot(world, 'bush');
  clickHotspot(world, 'pathback');
  advance(world, 1.2);
  clickHotspot(world, 'lantern');
  advance(world, 1.2);
  return { showAllHotspots: false, time: 5.0 };
}

export function stageShot(name, world) {
  if (name === 'start') return stageStart(world);
  if (name === 'play') return stagePlay(world);
  if (name === 'end') return stageEnd(world);
  return { showAllHotspots: false, time: 0 };
}
