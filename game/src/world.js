// Rules + state only, no drawing: scenes, hotspots, flags, inventory,
// dialogue lines, the puzzle chain and the win condition.
// Click API used by input.js and by the scripted ?shot= autopilot alike,
// so a screenshot stages the game by playing its real rules forward.
import {
  FIELD_W,
  FIREFLIES_NEEDED,
  GROUND_GARDEN,
  GROUND_WARUNG,
  HOP_TIME,
  WALK_SPEED,
  hotspotById,
  hotspotsFor,
} from './config.js';
import { buRtLine, openingLine, say } from './dialogue.js';
import { ITEM_JAR, ITEM_KEY, addFirefly, hasItem, jarCount, takeItem } from './inventory.js';

export const SCENE_WARUNG = 'warung';
export const SCENE_GARDEN = 'garden';

// Events the renderer / sound layer may react to.
export const EVENT_PICKUP = 'pickup';
export const EVENT_TALK = 'talk';
export const EVENT_DENIED = 'denied';
export const EVENT_CATCH = 'catch';
export const EVENT_WIN = 'win';
export const EVENT_WALK = 'walk';

export function createWorld(random) {
  const world = {
    random,
    scene: SCENE_WARUNG,
    oyen: { x: 480, y: GROUND_WARUNG, targetX: 480, hop: 0 },
    flags: {
      asked: false,
      triedLanternFirst: false,
      caught: 0,
      hasKey: false,
      hasJar: false,
      lanternLit: false,
      won: false,
    },
    inventory: [],
    selected: -1,
    dialogue: [],
    latestLine: null,
    muted: false,
    events: [],
    // Fireflies still loose in the bush; seeded positions, deterministic.
    bushFlies: [
      { x: 340, y: 320, phase: 0.0 },
      { x: 430, y: 290, phase: 2.1 },
      { x: 510, y: 340, phase: 4.2 },
    ],
    stars: [],
  };
  for (let i = 0; i < 46; i++) {
    world.stars.push({
      x: random() * FIELD_W,
      y: random() * 190,
      r: 0.6 + random() * 1.5,
      tw: random() * 6.28,
    });
  }
  openingLine(world);
  return world;
}

export function resetWorld(world) {
  const fresh = createWorld(world.random);
  Object.keys(fresh).forEach((k) => {
    world[k] = fresh[k];
  });
}

// Advance Oyen's walk hop; called every frame with dt in seconds.
export function step(world, dt) {
  const o = world.oyen;
  if (o.hop > 0) o.hop = Math.max(0, o.hop - dt / HOP_TIME);
  const dx = o.targetX - o.x;
  const stepPx = WALK_SPEED * dt;
  if (Math.abs(dx) <= stepPx) o.x = o.targetX;
  else o.x += Math.sign(dx) * stepPx;
}

// Hop height right now (0 when standing still).
export function hopHeight(world) {
  const o = world.oyen;
  if (o.hop <= 0) return 0;
  return Math.sin(o.hop * Math.PI) * 26;
}

export function hotspotAt(world, x, y) {
  for (const h of hotspotsFor(world.scene)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function walkTo(world, x) {
  const o = world.oyen;
  o.targetX = Math.max(40, Math.min(FIELD_W - 40, x));
  o.hop = 1;
  world.events.push(EVENT_WALK);
}

// The one click entry point: walk to the hotspot, then apply its rule.
// Returns the event name so the caller can play a sound.
export function clickHotspot(world, id) {
  const h = hotspotById(id);
  if (!h || h.scene !== world.scene) return null;
  walkTo(world, h.x + h.w / 2);
  const f = world.flags;
  switch (id) {
    case 'key': {
      if (f.hasKey) {
        say(world, 'Oyen', 'Kunci sudah di sakuku.');
        return EVENT_DENIED;
      }
      f.hasKey = true;
      takeItem(world, ITEM_KEY);
      say(world, 'Oyen', 'Kunci kuningan kecil — pas untuk peti di bawah lapak.');
      return EVENT_PICKUP;
    }
    case 'chest': {
      if (f.hasJar) {
        say(world, 'Oyen', 'Peti sudah kosong. Stoplesnya ada padaku.');
        return EVENT_DENIED;
      }
      if (!f.hasKey) {
        say(world, 'Oyen', 'Peti terkunci. Kunci kuningan tergantung di samping pintu.');
        return EVENT_DENIED;
      }
      f.hasJar = true;
      takeItem(world, ITEM_JAR);
      say(world, 'Oyen', 'Di dalam peti: sebuah stoples kaca kosong.');
      return EVENT_PICKUP;
    }
    case 'burt': {
      f.asked = true;
      say(world, 'Bu RT', buRtLine(world));
      return EVENT_TALK;
    }
    case 'lantern': {
      if (f.lanternLit) {
        say(world, 'Oyen', 'Lentera menyala hangat. Pasar malam sudah buka!');
        return EVENT_DENIED;
      }
      if (!f.asked) {
        f.triedLanternFirst = true;
        say(world, 'Oyen', 'Korek api saja, kan?');
        say(world, 'Bu RT', 'Hih, anak ini. Korek cuma bakar sumbu. Tanya dulu sebelum utak-atik, Yen.');
        return EVENT_DENIED;
      }
      if (jarCount(world) >= FIREFLIES_NEEDED) {
        f.lanternLit = true;
        f.won = true;
        say(world, 'Oyen', 'Pasar malam menyala — Kampung Senja hidup lagi!');
        world.events.push(EVENT_WIN);
        return EVENT_WIN;
      }
      if (!f.hasJar) {
        say(world, 'Oyen', 'Lentera butuh cahaya kunang-kunang. Stoplesnya masih di peti.');
        return EVENT_DENIED;
      }
      say(world, 'Oyen', `Lentera butuh tiga kunang-kunang. Stoplesku baru berisi ${jarCount(world)}.`);
      return EVENT_DENIED;
    }
    case 'bush': {
      if (!f.hasJar) {
        say(world, 'Oyen', 'Kunang-kunang beterbangan... tangan kosong tak bisa menangkap cahaya.');
        return EVENT_DENIED;
      }
      if (f.caught >= FIREFLIES_NEEDED) {
        say(world, 'Oyen', 'Stoples sudah penuh. Tiga kunang-kunang cukup untuk lentera.');
        return EVENT_DENIED;
      }
      f.caught += 1;
      addFirefly(world);
      if (f.caught >= FIREFLIES_NEEDED) {
        say(world, 'Oyen', 'Tiga ekor! Stoples bercahaya hijau lembut.');
      } else {
        say(world, 'Oyen', `Satu ekor masuk stoples! Baru ${f.caught} dari tiga.`);
      }
      return EVENT_CATCH;
    }
    case 'well': {
      say(world, 'Oyen', 'Sumur tua ini airnya jernih — tapi bukan cahaya yang dicari lentera.');
      return EVENT_TALK;
    }
    case 'path': {
      world.scene = SCENE_GARDEN;
      world.oyen.y = GROUND_GARDEN;
      world.oyen.x = 120;
      world.oyen.targetX = 120;
      say(world, 'Oyen', 'Kebun belakang... kunang-kunang pasti bersembunyi di semak itu.');
      return EVENT_WALK;
    }
    case 'pathback': {
      world.scene = SCENE_WARUNG;
      world.oyen.y = GROUND_WARUNG;
      world.oyen.x = 1150;
      world.oyen.targetX = 1150;
      say(world, 'Oyen', 'Kembali ke warung. Lentera menanti.');
      return EVENT_WALK;
    }
    default:
      return null;
  }
}

// Click on empty ground: just walk there (feel: every click answers).
export function clickGround(world, x) {
  walkTo(world, x);
  return EVENT_WALK;
}

// Drain + clear the event queue.
export function takeEvents(world) {
  const out = world.events;
  world.events = [];
  return out;
}
