# Component specs

**These are original designs, not measurements of Car Town.** No screenshots were available. The list of components and what each must do comes from `../recon.md`; the look, sizes, wording and colors are ours.

Code: `app/src/components/ui/`. Gallery: `npm run dev` in `app/`, then `/design` (hidden in production).

## System

- **Two materials.** Dark `hud` for anything floating over the garage or race, and for window title bars. White `surface` for reading and choosing.
- **Roles only.** Tailwind's own colors, text sizes, radii and shadows are switched off, so `bg-surface text-muted` works and `bg-red-500` does not exist. Four roles have shorter class names: text is `ink`, text-muted is `muted`, border is `line`, border-input is `line-input`.
- **Color is never the only signal.** Coins and credits differ by icon, every job state has its own icon and word, and race lights also change the button's text.
- **Font:** Baloo 2 for text, Lilita One for signs and titles through the `wide` class (both open licence, self-hosted).
- **Spacing:** 4px base, using 4, 8, 12, 16, 24, 32, 48, 64.
- **Focus:** 2px ring, 2px gap. Accent on light surfaces, white inside `on-hud`.
- **Motion:** 120 to 200 ms, only for something arriving or being earned. Off when the player asks for reduced motion.
- **Icons:** Lucide. **Cars:** real cars as our own 3D models in `app/scripts/cars/models.js`, rendered to sprites with `npm run cars`.

## Built

```
Button                                                      button.tsx
  variants  primary, secondary, ghost, danger; confirm adds a check mark
  sizes     sm 36px, md 44px, lg 52px
  states    default, hover, active (1px down), focus-visible, disabled, loading
  tokens    accent, accent-hover, on-accent, danger, danger-hover, line-input
  a11y      real <button>; loading keeps its label and focus, ignores presses, sets aria-busy
  rule      use confirm wherever a press spends coins on something being previewed
  used on   all screens

Field                                                       field.tsx
  states    default, focus, hint, error, disabled
  a11y      real label; error is linked to the input and marked with an icon
  used on   S02, S03, S09, S16, S25

Price                                                       currency.tsx
  variants  coins, credits
  a11y      reads "500 coins"
  used on   S06, S08, S09, S10, S15

HudCounter                                                  hud-counter.tsx
  variants  coins, credits, xp, fuel; xp and fuel have a meter
  states    normal, gain (+40), full, low
  a11y      reads "Fuel: 1 of 12 Low"; announce earnings with a toast, not here
  used on   S04, S13, S21

BayMarker                                                   bay-marker.tsx
  states    idle "Start a job", working (time left, meter), ready "Collect", spoiled "Clear"
  size      44px high
  a11y      a real button over the canvas; reads "Bay 2: Wash, 4m 32s left"
  rule      sort markers by bay number so Tab order is predictable
  used on   S04

ShopCard                                                    shop-card.tsx
  states    available, buying, locked "Level 9", short "1,350 short", owned
  a11y      button reads "Buy Mini Cooper"; blocked states show the reason instead of a dead button
  layout    two columns on phones, up to six on desktop
  used on   S08, S09, S10

GameWindow                                                  game-window.tsx
  variants  sm 440px, lg 760px; with tabs, with footer
  states    ready, loading, error with Try again; use EmptyState for empty
  layout    centered from 768px; bottom sheet below that
  a11y      focus is trapped and returns to the opener; Esc closes; arrow keys move between tabs
  used on   S06 to S11, S15, S16, S18 to S22

ColorPicker                                                 color-picker.tsx
  parts     ten presets, any-color input, hex field
  states    selected, invalid hex
  a11y      presets are radio buttons with names; short codes like #abc are accepted
  gap       the reference also has R, G and B fields; most browsers' color input offers them
  used on   S09

RaceControls                                                race-controls.tsx
  states    wait, go, hold, shift, early, done; calls Perfect, Good, Late, Too early, bite, safe, slip
  a11y      one large button, Space or Enter also works; results are spoken
  rule      acts on press; only the start also listens to the release. Record the time inside onAction, not after a render
  limit     a reflex game cannot be made fair for every player, so no must-have progress
            should depend on winning
  used on   S13

ProgressRow                                                 progress-row.tsx
  states    active, claimable, claiming, claimed
  a11y      list item with a named progress bar
  used on   S15, S23

NeighborRow                                                 neighbor-row.tsx
  variants  friend, incoming, sent, hire, passenger, all through note and actions
  used on   S11, S16, S18

Toast                                                       toast.tsx
  variants  reward, level, error; three at most, 5 seconds, pauses on hover or focus
  a11y      announced; errors interrupt, rewards wait
  rule      errors say whether anything was charged
  used on   all screens

EmptyState                                                  empty-state.tsx
  parts     icon, title, one sentence, one action
  used on   S11, S15, S16, S23
```

## Drawn on the canvas, built in replica-build

```
Car sprite                      DOM version built: car-sprite.tsx
  art       real cars in squashed "chubby" proportions, isometric 2:1, glossy, no badges; showroom, front, rear and side; mirrored for the other directions
  shape     squashed length, low wide body, small cabin, rims 84% of the wheel, dark glass
  detail    toyota-veloz-2022 has hand-drawn panels (scripts/cars/veloz.js) following photos; the
            other six share generic noses and tails and are less exact
  layers    paint (grey, tinted with multiply) under top (glass, trim, wheels, shine, shadow)
  scale     every image is 640x560 with the same scale and ground point
  states    parked, busy (raised on the bay), selected (accent outline), for sale
  tokens    selected uses accent, 3px
  a11y      canvas art can't take focus, so each car needs a DOM button like BayMarker

Placeable object
  states    placed, dragging (lifted, footprint shown), valid, invalid, selected
  tokens    scene-ground, scene-grid, tile-valid, tile-invalid
  rule      an invalid footprint also gets a cross, since red and green look alike to some players
  a11y      arrow keys move one tile, R rotates, Enter places, Esc cancels
```

## Changing the look

Edit the values in `tokens.json`, then in `app/` run `npm run tokens && npm run contrast`. The second command fails if any pair drops below AA.

## Look, second version (2026-12-26)

The owner rejected the first look (flat, grey-green, thin icons) and asked for the feel of the reference game. Its screens could not be
viewed (the site answers 403) and only one car picture was supplied, so this follows the general style of 2010 Facebook tycoon games.
Everything is drawn for this project; no art, logo or layout was taken from the original.

- **World** `art.tsx`: brick garage on a street corner, checkered floor, player's name on the sign, shops, trees, road.
- **Surfaces** `globals.css`: gloss-cta (orange), gloss-blue, gloss-red, gloss-plain, stage (silver studio).
- **Light under cars** `car-stage.tsx`: taken as an idea from the owner's Skyline picture. In the garage it shows on hover and focus.
- **Icons** `game-icons.tsx`: own illustrations for coins, credits, XP and the menu. Lucide stays for small controls.
- **Type**: Lilita One for signs and titles, Baloo 2 for everything else. Both are under the SIL Open Font License.
- Moving targets are not allowed: a button stays still and only its icon may bounce.
- **Rims** `CarSprite rim=…`, `RimPicture`: six own designs without brand names. Pick them with radio cards; the preview stays in view on phones.
- **Town map** `town-map.tsx`: a drawing with real buttons as pins (locked, open, selected, cleared). On phones only the selected pin shows its name. `GameWindow size="xl"` exists for it.
- **Fuel panel** `fuel-panel.tsx`: shared by races and deliveries.
- **Time of day** `TownView time`: day, dusk, night.
- **Car base** two sheets per car: `<car>-show.webp` (shop) and `<car>-turn.webp` (front, rear, side). Three rows each: paint, the rest of the body, and what stays on the ground (wheels, floor, shadow). The body has holes where the wheels show. Hand-drawn faces live in `scripts/cars/panels.js`. A new car needs three runs: `render.mjs base <car>`, `render.mjs rims <car>`, `render.mjs parts <car>`.
- **Car parts** `CarSprite fit`: from the ground up: glow, wheels, tires, rims, then the body with window film, lights and body kit. Rendered by `node scripts/cars/render.mjs parts [body|lights|tires|glass] [car]`.
- **Suspension, window film, neon** need no picture per option. Heights and colors are in `src/components/ui/car-look.ts`; the ids match the parts in the catalog, and a test checks that.
- **Part window** `PartWindow kind`: one window for rims, tires, suspension, body, lights and window film. All but rims and tires have a button to see the back.
- **Avatar** `Avatar look crop`: the player as layered SVG, 200 by 300. Crops: full, face, and one per kind of clothing for the shop tiles. A new piece needs a line in `clothes` (catalog) and a drawing under the same id; the type check fails until both exist.
- **Avatar window** `AvatarWindow`: tabs, radio tiles, a preview that stays in view, one button that buys everything new and saves the look.
- **Room styles** `floors`, `walls`, `RoomPicture`, `RoomWindow`: drawn flat in tile units and tilted by the caller; each wall gets a lit and a shaded version. A new style needs a line in `roomStyles` and a drawing under the same id.
- **Story card** in `missions.tsx`: numbered steps, a note from Mang Ujang, one progress row, the final reward. Done, locked and finished states.
- **Car layers** `carLayers(look, view)` in `car-layers.ts`: the one list of pictures a car is made of. `CarSprite` shows it on the page, `photo.ts` draws it on a canvas. New parts go here.
- **Photo window** `PhotoWindow`: live preview, radio tiles for shape and mood, then a shutter button, then Save and Share. States: preparing, ready, taken, saved, no save available, pictures missing.
