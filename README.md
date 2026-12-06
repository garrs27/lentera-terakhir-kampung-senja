# Lentera Terakhir Kampung Senja

A point-and-click adventure in two scenes. Dusk falls on Kampung Senja and
the warung's lantern — the light that keeps the night market alive — has
gone out. Oyen, the warung keeper's cat-eared kid, must relight it before
the night market opens. Bu RT, the neighbourhood elder by the warung door,
remembers everything Oyen does, and her advice changes with it.

## How to play

- **Click** a glowing hotspot to walk there and use it. The cursor shows a
  verb — Lihat, Ambil, Bicara, Buka, Tangkap, Pergi — so you always know
  what a click will answer.
- **1 / 2** select an inventory item, **Esc** clears the selection,
  **M** toggles sound.
- **The puzzle chain, solved from the story:** ask Bu RT about the lantern
  (she tells you it needs firefly light, not a match) → take the brass key
  by the door → open the wooden chest under the stall for the empty glass
  jar → walk to the back garden and catch 3 fireflies in the jar → use the
  jar of fireflies on the lantern to light it and open the night market.

## What is in the game

- 2 hand-painted canvas scenes: the warung front and the back garden.
- 3 story-driven puzzles (key → jar → 3 fireflies → relight the lantern).
- 1 NPC with memory: Bu RT's dialogue changes if you try the lantern
  before asking her, if you catch fireflies, and when the lantern is lit.
- 8 hotspots with verb cursors, a dialogue log of the last 3 lines, an
  inventory strip holding 2 objects (brass key, glass jar), a walk-hop of
  about 0.4 s, and a win screen with restart.
- Deterministic seeded play: the same seed always paints the same frame.

## How to run

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external assets — everything is
drawn on canvas in code, and the bleeps are generated with WebAudio.

## Screenshots

- `1-start.jpg` — cover: warung front, Oyen + Bu RT, hotspots glowing,
  dialogue line, inventory holding the key and the jar.
- `2-play.jpg` — mid-puzzle: the back garden, Oyen at the firefly bush.
- `3-end.jpg` — win: lantern lit, market lights on, win panel.

## License

MIT — see LICENSE.
