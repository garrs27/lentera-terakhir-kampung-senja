// Bu RT's memory-driven lines + the dialogue log.
// Bu RT remembers what Oyen did: askedAboutLantern, triedLanternFirst and
// the firefly count change what she says. The log keeps the last 3 lines so
// the scene is worth re-reading.
export const MAX_LOG_LINES = 3;

export function say(world, speaker, text) {
  world.dialogue.push({ speaker, text });
  if (world.dialogue.length > MAX_LOG_LINES) world.dialogue.shift();
  world.latestLine = { speaker, text };
}

// What Bu RT says when Oyen talks to her — depends on what he has done.
export function buRtLine(world) {
  const f = world.flags;
  if (f.lanternLit) return 'Pasar malam menyala, Yen! Warung kita hidup lagi.';
  if (f.caught >= 3) return 'Cepat, Yen — tuang cahaya kunang-kunang itu ke lentera!';
  if (f.caught > 0) return `Baru ${f.caught} ekor, Yen. Lentera minta tiga.`;
  if (f.hasJar) return 'Stoples sudah di tangan. Kunang-kunang menanti di kebun belakang, tangkap tiga ekor.';
  if (f.triedLanternFirst) {
    return 'Nah kan, sudah kubilang: korek cuma bakar sumbu. Lentera ini minta cahaya kunang-kunang, bukan api.';
  }
  if (f.asked) return 'Sudah kubilang, Yen: tiga kunang-kunang dari kebun belakang. Stoplesnya ada di peti bawah lapak.';
  return 'Oyen, lentera warung padam. Pasar malam takkan buka kalau gelap begini.';
}

// Opening line, spoken when the game starts.
export function openingLine(world) {
  say(world, 'Bu RT', 'Oyen, lentera warung padam. Pasar malam takkan buka kalau gelap begini.');
}
