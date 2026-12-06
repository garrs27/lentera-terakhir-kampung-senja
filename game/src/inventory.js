// Inventory strip state: take / use / select items.
// The strip holds at most two objects — the brass key and the glass jar —
// which is exactly what the brief asks the screenshots to show.
export const INVENTORY_MAX = 2;

export const ITEM_KEY = { id: 'key', name: 'Kunci Kuningan' };
export const ITEM_JAR = { id: 'jar', name: 'Stoples Kaca' };

export function hasItem(world, id) {
  return world.inventory.some((item) => item.id === id);
}

export function takeItem(world, item) {
  if (hasItem(world, item.id)) return false;
  if (world.inventory.length >= INVENTORY_MAX) return false;
  world.inventory.push({ ...item, count: item.id === 'jar' ? 0 : undefined });
  return true;
}

// How many fireflies the jar currently holds (0..3).
export function jarCount(world) {
  const jar = world.inventory.find((item) => item.id === 'jar');
  return jar ? jar.count ?? 0 : 0;
}

export function addFirefly(world) {
  const jar = world.inventory.find((item) => item.id === 'jar');
  if (!jar) return 0;
  jar.count = Math.min(3, (jar.count ?? 0) + 1);
  return jar.count;
}

// Select an inventory slot (0 or 1); -1 means nothing selected.
export function selectSlot(world, index) {
  if (index < 0 || index >= world.inventory.length) {
    world.selected = -1;
    return;
  }
  world.selected = world.selected === index ? -1 : index;
}

export function selectedItem(world) {
  return world.selected >= 0 ? world.inventory[world.selected] : null;
}
