// Mouse + keyboard: hover cursor/verb, click dispatch, keys 1-2 select
// inventory, Esc clears the selection, M toggles the mute.
// Every click answers at once — walking never blocks input.
import { FIELD_H, FIELD_W, INVENTORY_Y } from './config.js';
import { clickGround, clickHotspot, hotspotAt, resetWorld } from './world.js';
import { selectSlot } from './inventory.js';

export const ACTION_TOGGLE_MUTE = 'mute';

export function createInput(canvas, world, onEvent) {
  const state = { hover: null, mouse: null };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD_W,
      y: ((event.clientY - rect.top) / rect.height) * FIELD_H,
    };
  }

  function updateHover(event) {
    const p = toGameCoords(event);
    state.mouse = p;
    state.hover = p.y < 600 ? hotspotAt(world, p.x, p.y) : null;
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', updateHover);

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    // Mute toggle, top-right corner (matches the pill drawn in render.js).
    if (p.x >= FIELD_W - 76 && p.x <= FIELD_W - 12 && p.y >= 12 && p.y <= 40) {
      world.muted = !world.muted;
      onEvent(ACTION_TOGGLE_MUTE);
      return;
    }
    // Win screen: any click restarts.
    if (world.flags.won) {
      resetWorld(world);
      onEvent('restart');
      return;
    }
    // Inventory slots.
    if (p.y >= INVENTORY_Y) {
      if (p.x >= 120 && p.x <= 196) selectSlot(world, 0);
      else if (p.x >= 210 && p.x <= 286) selectSlot(world, 1);
      return;
    }
    const h = p.y < 600 ? hotspotAt(world, p.x, p.y) : null;
    if (h) onEvent(clickHotspot(world, h.id));
    else if (p.y < 600) onEvent(clickGround(world, p.x));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1') selectSlot(world, 0);
    else if (event.key === '2') selectSlot(world, 1);
    else if (event.key === 'Escape') selectSlot(world, -1);
    else if (event.key === 'm' || event.key === 'M') {
      world.muted = !world.muted;
      onEvent(ACTION_TOGGLE_MUTE);
    }
  });

  return state;
}
