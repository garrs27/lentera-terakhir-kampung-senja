// Drawing only: the painted dusk scenes, character silhouettes, glowing
// hotspots, dialogue line, inventory strip, walk hop and the win screen.
// No rules here — everything it paints comes from world.js state.
import {
  DIALOGUE_H,
  DIALOGUE_Y,
  FIELD_H,
  FIELD_W,
  GROUND_GARDEN,
  GROUND_WARUNG,
  INVENTORY_H,
  INVENTORY_Y,
  PALETTE,
  SCENE_H,
  hotspotsFor,
} from './config.js';
import { hopHeight } from './world.js';
import { jarCount } from './inventory.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD_W;
  canvas.height = FIELD_H;

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = 'left', bold = false) {
    ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function drawSky(now) {
    const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(0.85, PALETTE.skyLow);
    g.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD_W, SCENE_H);
    // Moon, low over the roofline.
    ctx.fillStyle = '#f7e8c0';
    ctx.beginPath();
    ctx.arc(1120, 92, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d5a0';
    ctx.beginPath();
    ctx.arc(1110, 84, 7, 0, Math.PI * 2);
    ctx.arc(1132, 100, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStars(world, now) {
    for (const s of world.stars) {
      const a = 0.35 + 0.4 * Math.abs(Math.sin(now * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffeec2';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDistantRoofs() {
    ctx.fillStyle = '#241a33';
    const roofs = [
      [0, 470, 180, 60], [150, 490, 220, 44], [1060, 480, 220, 56],
    ];
    for (const [x, y, w, h] of roofs) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w / 2, y - h);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x + 8, y, w - 16, 130 - (y - 470));
    }
  }

  // --- Warung front ---
  function drawWarung(world, now) {
    // Ground + path.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, 500, FIELD_W, 100);
    ctx.fillStyle = PALETTE.path;
    ctx.beginPath();
    ctx.moveTo(1120, 600);
    ctx.lineTo(1280, 600);
    ctx.lineTo(1280, 500);
    ctx.lineTo(1200, 500);
    ctx.closePath();
    ctx.fill();
    // Building.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(180, 210, 920, 310);
    ctx.fillStyle = PALETTE.wallDark;
    ctx.fillRect(180, 210, 920, 14);
    // Roof: layered tiles, the silhouette that frames the lantern.
    ctx.fillStyle = PALETTE.roof;
    ctx.beginPath();
    ctx.moveTo(140, 220);
    ctx.lineTo(640, 96);
    ctx.lineTo(1140, 220);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2c3a';
    ctx.beginPath();
    ctx.moveTo(140, 220);
    ctx.lineTo(640, 96);
    ctx.lineTo(1140, 220);
    ctx.lineTo(1140, 236);
    ctx.lineTo(640, 122);
    ctx.lineTo(140, 236);
    ctx.closePath();
    ctx.fill();
    // Warm window glow.
    ctx.fillStyle = PALETTE.windowGlow;
    rr(240, 280, 130, 110, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(305, 280);
    ctx.lineTo(305, 390);
    ctx.moveTo(240, 335);
    ctx.lineTo(370, 335);
    ctx.stroke();
    // Door.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(830, 300, 100, 220);
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 4;
    ctx.strokeRect(838, 308, 84, 204);
    ctx.fillStyle = '#d8b25e';
    ctx.beginPath();
    ctx.arc(916, 412, 6, 0, Math.PI * 2);
    ctx.fill();
    // Brass key hanging on its hook by the door.
    if (!world.flags.hasKey) {
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(962, 292, 8, Math.PI * 0.2, Math.PI * 1.1);
      ctx.stroke();
      ctx.fillStyle = '#e8c86a';
      ctx.beginPath();
      ctx.arc(962, 316, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(958, 320, 8, 16);
      ctx.fillRect(958, 330, 14, 4);
    }
    // Stall counter + awning.
    ctx.fillStyle = '#a86a3a';
    ctx.beginPath();
    ctx.moveTo(220, 440);
    ctx.lineTo(620, 440);
    ctx.lineTo(640, 470);
    ctx.lineTo(200, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(220, 470, 400, 50);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(220, 470, 400, 8);
    // Goods on the stall: jars and fruit.
    const goods = ['#c96a4a', '#e8b25e', '#7ab25e', '#c94a6a'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = goods[i];
      ctx.beginPath();
      ctx.arc(270 + i * 62, 428, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    // Wooden chest under the stall.
    ctx.fillStyle = PALETTE.wood;
    rr(288, 478, 152, 92, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(288, 522);
    ctx.lineTo(440, 522);
    ctx.stroke();
    ctx.fillStyle = world.flags.hasKey ? '#c9a86a' : '#5d4a2a';
    ctx.fillRect(352, 506, 24, 18);
    // String lights across the front — dim until the win, warm after.
    const lit = world.flags.lanternLit;
    for (let i = 0; i < 9; i++) {
      const x = 220 + i * 105;
      const y = 250 + Math.sin(i * 0.9) * 8;
      ctx.strokeStyle = '#2e2a33';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 52, y - 14);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = lit ? PALETTE.lanternGlow : '#4a4030';
      ctx.beginPath();
      ctx.arc(x, y + 6, lit ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (lit) {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = PALETTE.lanternGlow;
        ctx.beginPath();
        ctx.arc(x, y + 6, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    drawLantern(world, now);
  }

  // The focal point: the dark lantern over the warung door.
  function drawLantern(world, now) {
    const cx = 640;
    const top = 148;
    ctx.strokeStyle = '#1d1426';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 122);
    ctx.lineTo(cx, top);
    ctx.stroke();
    const lit = world.flags.lanternLit;
    if (lit) {
      const pulse = 0.75 + 0.25 * Math.sin(now * 2.2);
      const g = ctx.createRadialGradient(cx, top + 50, 8, cx, top + 50, 130 * pulse);
      g.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
      g.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, top + 50, 130 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lit ? PALETTE.lanternLit : '#453a4d';
    ctx.beginPath();
    ctx.moveTo(cx - 26, top + 18);
    ctx.lineTo(cx + 26, top + 18);
    ctx.lineTo(cx + 34, top + 78);
    ctx.lineTo(cx - 34, top + 78);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = lit ? '#8a5a20' : '#c9a86a';
    ctx.lineWidth = lit ? 3 : 2;
    ctx.stroke();
    ctx.fillStyle = lit ? '#ffb347' : '#241d2e';
    ctx.fillRect(cx - 18, top + 34, 36, 30);
    ctx.fillStyle = lit ? '#ffe9a8' : '#3a3040';
    ctx.beginPath();
    ctx.arc(cx, top + 49, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#17121f';
    ctx.beginPath();
    ctx.moveTo(cx - 30, top + 12);
    ctx.lineTo(cx + 30, top + 12);
    ctx.lineTo(cx + 18, top - 2);
    ctx.lineTo(cx - 18, top - 2);
    ctx.closePath();
    ctx.fill();
  }

  // --- Back garden ---
  function drawGarden(world, now) {
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 420, FIELD_W, 180);
    ctx.fillStyle = '#2f5d33';
    ctx.fillRect(0, 500, FIELD_W, 100);
    // Old well with a little roof.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(800, 360, 180, 160);
    ctx.fillStyle = '#5d4030';
    ctx.beginPath();
    ctx.arc(890, 360, 62, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = PALETTE.roof;
    ctx.beginPath();
    ctx.moveTo(770, 330);
    ctx.lineTo(890, 250);
    ctx.lineTo(1010, 330);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(820, 300);
    ctx.lineTo(820, 360);
    ctx.moveTo(960, 300);
    ctx.lineTo(960, 360);
    ctx.stroke();
    ctx.fillStyle = '#1d2a1a';
    ctx.beginPath();
    ctx.arc(890, 372, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(890, 372, 52, 0, Math.PI * 2);
    ctx.stroke();
    // Firefly bush: dark leaves, glowing fireflies still loose in it.
    const loose = 3 - world.flags.caught;
    ctx.fillStyle = PALETTE.bushDark;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(300 + i * 42, 470 - (i % 3) * 26, 52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.bush;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(320 + i * 44, 450 - (i % 2) * 30, 44, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < loose; i++) {
      const f = world.bushFlies[i];
      const fx = f.x + Math.sin(now * 1.4 + f.phase) * 14;
      const fy = f.y + Math.cos(now * 1.1 + f.phase) * 10;
      const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 18);
      g.addColorStop(0, 'rgba(190, 255, 120, 0.9)');
      g.addColorStop(1, 'rgba(190, 255, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8ffb0';
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Garden path back (left edge) + sign.
    ctx.fillStyle = PALETTE.path;
    ctx.fillRect(0, 470, 130, 130);
    text('← Warung', 16, 452, 18, PALETTE.text, 'left', true);
  }

  // Oyen: wide-brim hat + satchel + cat ears — readable by silhouette.
  function drawOyen(world) {
    const x = world.oyen.x;
    const ground = world.scene === 'garden' ? GROUND_GARDEN : GROUND_WARUNG;
    const y = ground - hopHeight(world);
    const dir = world.oyen.targetX >= x ? 1 : -1;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, ground + 6, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.fillStyle = '#3a2c4a';
    ctx.fillRect(x - 12, y - 34, 9, 34);
    ctx.fillRect(x + 3, y - 34, 9, 34);
    // Tunic.
    ctx.fillStyle = '#2e8a7a';
    rr(x - 20, y - 78, 40, 48, 10);
    ctx.fill();
    // Satchel.
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(x + dir * 16 - 8, y - 66, 16, 20);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(x + dir * 16 - 8, y - 66, 16, 4);
    // Arms.
    ctx.fillStyle = '#2e8a7a';
    ctx.fillRect(x - 26, y - 72, 8, 26);
    ctx.fillRect(x + 18, y - 72, 8, 26);
    // Head.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(x, y - 92, 17, 0, Math.PI * 2);
    ctx.fill();
    // Cat ears poking through the hat.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 104);
    ctx.lineTo(x - 8, y - 118);
    ctx.lineTo(x - 2, y - 104);
    ctx.moveTo(x + 14, y - 104);
    ctx.lineTo(x + 8, y - 118);
    ctx.lineTo(x + 2, y - 104);
    ctx.fill();
    // Wide-brim hat.
    ctx.fillStyle = '#e8c86a';
    ctx.beginPath();
    ctx.ellipse(x, y - 102, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 104, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2e8a7a';
    ctx.fillRect(x - 16, y - 106, 32, 4);
    // Face: two eyes, a small smile.
    ctx.fillStyle = '#241a2e';
    ctx.beginPath();
    ctx.arc(x - 6, y - 94, 2.2, 0, Math.PI * 2);
    ctx.arc(x + 6, y - 94, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a2e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y - 86, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Bu RT: bun + shawl, taller, standing by the warung door.
  function drawBuRT() {
    const x = 1026;
    const y = GROUND_WARUNG;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Long skirt.
    ctx.fillStyle = '#6b3a6e';
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 96);
    ctx.lineTo(x + 26, y - 96);
    ctx.lineTo(x + 34, y);
    ctx.lineTo(x - 34, y);
    ctx.closePath();
    ctx.fill();
    // Shawl.
    ctx.fillStyle = '#8a4a7a';
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 118);
    ctx.lineTo(x + 30, y - 118);
    ctx.lineTo(x + 22, y - 78);
    ctx.lineTo(x - 22, y - 78);
    ctx.closePath();
    ctx.fill();
    // Head + bun.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x, y - 132, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2c3a';
    ctx.beginPath();
    ctx.arc(x, y - 148, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 132, 18, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    // Face.
    ctx.fillStyle = '#241a2e';
    ctx.beginPath();
    ctx.arc(x - 7, y - 134, 2.2, 0, Math.PI * 2);
    ctx.arc(x + 7, y - 134, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a2e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y - 126, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawHotspots(world, hover, showAll, now) {
    for (const h of hotspotsFor(world.scene)) {
      // A taken key leaves an empty hook: stop glowing it, so the cover
      // never advertises an object that is already in the inventory.
      if (h.id === 'key' && world.flags.hasKey) continue;
      const active = showAll || (hover && hover.id === h.id);
      if (!active) continue;
      const pulse = 0.55 + 0.35 * Math.sin(now * 3 + h.x);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      rr(h.x, h.y, h.w, h.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = pulse * 0.18;
      ctx.fillStyle = PALETTE.accent;
      ctx.fill();
      ctx.restore();
      // Label above the hotspot.
      const label = `${h.verb} — ${h.label}`;
      ctx.font = '700 17px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(FIELD_W - w - 8, h.x + h.w / 2 - w / 2));
      const ly = Math.max(8, h.y - 30);
      ctx.fillStyle = 'rgba(29, 20, 38, 0.92)';
      rr(lx, ly, w, 26, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(label, lx + w / 2, ly + 18, 17, PALETTE.text, 'center', true);
    }
  }

  function drawDialogue(world) {
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(0, DIALOGUE_Y, FIELD_W, DIALOGUE_H);
    ctx.fillStyle = PALETTE.dialogueBorder;
    ctx.fillRect(0, DIALOGUE_Y, FIELD_W, 2);
    const prev = world.dialogue.length > 1 ? world.dialogue[world.dialogue.length - 2] : null;
    const line = world.latestLine;
    if (!line) return;
    if (prev) text(`${prev.speaker}: ${prev.text}`, 24, DIALOGUE_Y + 16, 13, PALETTE.textDim);
    text(`${line.speaker}:`, 24, DIALOGUE_Y + 40, 19, PALETTE.accent, 'left', true);
    const nameW = ctx.measureText(`${line.speaker}:`).width;
    text(line.text, 24 + nameW + 10, DIALOGUE_Y + 40, 19, PALETTE.text);
  }

  function drawJarIcon(x, y, size, count) {
    const w = size * 0.62;
    const h = size * 0.8;
    ctx.fillStyle = 'rgba(220, 240, 255, 0.35)';
    rr(x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9d8e8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#8a6a44';
    ctx.fillRect(x + w * 0.25, y - 5, w * 0.5, 6);
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = '#b8ff78';
      ctx.beginPath();
      ctx.arc(x + w * (0.3 + i * 0.2), y + h * 0.68, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKeyIcon(x, y, size) {
    ctx.strokeStyle = '#e8c86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + size * 0.3, y + size * 0.3, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.45, y + size * 0.45);
    ctx.lineTo(x + size * 0.8, y + size * 0.8);
    ctx.moveTo(x + size * 0.62, y + size * 0.62);
    ctx.lineTo(x + size * 0.72, y + size * 0.52);
    ctx.stroke();
  }

  function drawInventory(world) {
    ctx.fillStyle = PALETTE.inventoryBg;
    ctx.fillRect(0, INVENTORY_Y, FIELD_W, INVENTORY_H);
    ctx.fillStyle = PALETTE.dialogueBorder;
    ctx.fillRect(0, INVENTORY_Y, FIELD_W, 2);
    text('TAS OYEN', 24, INVENTORY_Y + 40, 15, PALETTE.textDim, 'left', true);
    const slots = [
      { x: 120, item: world.inventory[0] },
      { x: 210, item: world.inventory[1] },
    ];
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      const selected = world.selected === i;
      ctx.fillStyle = selected ? '#5a3a6a' : PALETTE.inventorySlot;
      rr(s.x, INVENTORY_Y + 8, 76, 52, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.inventoryBorder;
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
      if (s.item) {
        // Icon centred at the top of the slot, name below it: the old layout
        // drew the name over the icon and clipped it at the slot edge.
        if (s.item.id === 'key') drawKeyIcon(s.x + 24, INVENTORY_Y + 10, 28);
        else drawJarIcon(s.x + 26, INVENTORY_Y + 10, 30, jarCount(world));
        text(s.item.name, s.x + 38, INVENTORY_Y + 54, 11, PALETTE.text, 'center');
        if (s.item.id === 'jar') text(`${jarCount(world)}/3`, s.x + 68, INVENTORY_Y + 22, 11, '#b8ff78', 'right', true);
      } else {
        text('—', s.x + 38, INVENTORY_Y + 42, 18, PALETTE.textDim, 'center');
      }
    }
    text('Klik benda untuk memilih • 1 / 2 pilih benda • M bisu', 330, INVENTORY_Y + 40, 14, PALETTE.textDim);
    text(world.scene === 'warung' ? 'Warung Senja' : 'Kebun Belakang', FIELD_W - 24, INVENTORY_Y + 40, 14, PALETTE.textDim, 'right', true);
  }

  function drawWin(world) {
    if (!world.flags.won) return;
    // Light dim only: the lit lantern and the warm market lights above the
    // panel must stay visible — they are the payoff this shot proves.
    ctx.fillStyle = 'rgba(20, 12, 32, 0.45)';
    ctx.fillRect(0, 0, FIELD_W, SCENE_H);
    ctx.fillStyle = '#2b1d3a';
    rr(340, 270, 600, 240, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('PASAR MALAM MENYALA', 640, 338, 34, PALETTE.accent, 'center', true);
    text('Kampung Senja hidup lagi!', 640, 388, 22, PALETTE.text, 'center');
    text('Oyen menyalakan lentera terakhir dengan cahaya', 640, 424, 17, PALETTE.textDim, 'center');
    text('tiga kunang-kunang — dan Bu RT tersenyum.', 640, 450, 17, PALETTE.textDim, 'center');
    text('Klik di mana saja untuk main lagi', 640, 488, 15, PALETTE.accent, 'center');
  }

  function drawVerb(world, hover, mouse) {
    if (!hover || !mouse) return;
    const label = `${hover.verb} — ${hover.label}`;
    ctx.font = '700 16px Georgia, serif';
    const w = ctx.measureText(label).width + 22;
    const x = Math.max(8, Math.min(FIELD_W - w - 8, mouse.x + 18));
    const y = Math.max(8, mouse.y - 34);
    ctx.fillStyle = 'rgba(29, 20, 38, 0.95)';
    rr(x, y, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(label, x + w / 2, y + 18, 16, PALETTE.text, 'center', true);
  }

  function drawTitle() {
    text('Lentera Terakhir Kampung Senja', 24, 36, 20, 'rgba(255, 243, 214, 0.9)', 'left', true);
    text('sebuah petualangan point-and-click', 24, 58, 13, 'rgba(255, 243, 214, 0.6)');
  }

  function drawMute(world) {
    ctx.fillStyle = 'rgba(29, 20, 38, 0.8)';
    rr(FIELD_W - 76, 12, 64, 28, 8);
    ctx.fill();
    text(world.muted ? '✕ suara' : '♪ suara', FIELD_W - 44, 31, 12, PALETTE.text, 'center', true);
  }

  return {
    draw(world, opts = {}) {
      const now = opts.time ?? 0;
      const showAll = opts.showAllHotspots ?? false;
      drawSky(now);
      drawStars(world, now);
      drawDistantRoofs();
      if (world.scene === 'warung') drawWarung(world, now);
      else drawGarden(world, now);
      if (world.scene === 'warung') drawBuRT();
      drawOyen(world);
      drawHotspots(world, opts.hover ?? null, showAll, now);
      drawDialogue(world);
      drawInventory(world);
      drawWin(world);
      drawTitle();
      drawMute(world);
      drawVerb(world, opts.hover ?? null, opts.mouse ?? null);
    },
  };
}
