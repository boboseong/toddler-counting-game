# Brief: redraw 9 "hatched friends" for a toddler counting game, as SVG

You are an expert character illustrator who draws directly in SVG code. Design and draw nine characters. Your SVG will be rendered exactly as you write it, with no clean-up, and judged side by side against another illustrator's set. The better set goes into a live game played by 2–4-year-olds, so both charm and technical correctness count.

## 1. The game and the problem

The game is a Korean counting game for toddlers (2–4 years old), played on phones and tablets. All of its art is hand-written flat SVG in one consistent, cute, thick-outline style. The attached image shows the current drawings; their source is in section 10.

In the mode "모험 떠나기" (go on an adventure) the child walks along a path on one of three maps, 풀밭 (meadow), 바다 (sea) or 우주 (space), to a nest that holds an egg. The child taps the egg three times, it cracks, and a friend hatches. Hatched friends are collected, and on later adventures they walk in a line behind the child.

The problem: the hatched friends reuse the very same drawings as the ordinary animals that appear everywhere else in the game (things to count, stickers, bus passengers). A child cannot tell "the special friend who came out of my egg" from "a rabbit".

Your job: redraw them so a 3-year-old sees at a glance that this one is special, either a tiny newborn BABY (아기) or a huge GIANT (거인), while it is still obviously the same species and still belongs to the same art world.

## 2. What to draw

| # | data-id | Korean name | map | size concept |
|---|---------|-------------|-----|--------------|
| 1 | duck | 아기 오리 | meadow | BABY |
| 2 | rabbit | 아기 토끼 | meadow | BABY |
| 3 | puppy | 거인 강아지 | meadow | GIANT |
| 4 | penguin | 아기 펭귄 | sea | BABY |
| 5 | octopus | 아기 문어 | sea | BABY |
| 6 | whale | 거인 고래 | sea | GIANT |
| 7 | unicorn | 아기 유니콘 | space | BABY |
| 8 | star | 아기 별 | space | BABY |
| 9 | dino | 거인 공룡 | space | GIANT |

## 3. Design language: how size is shown

The game draws every character in the same square box, often only 28–40 px wide. So "baby" and "giant" cannot rely on real size. They must be built into the drawing itself through proportion, pose and one or two props. The main cue has to survive at 32 px, so build it from large shapes, not from small details.

### The eggshell cap is the ruler (required on all nine)

Every hatched friend still wears the top piece of its own egg as a cap: a dome with a zigzag broken edge, in its map's colours (section 5). Think of the cap as the same physical object for everyone, so its size relative to the head tells the child how big the wearer is.

- On a BABY the cap is too big. It sits on the head like a helmet, about 55–75% as wide as the head, and tilts a little to one side.
- On a GIANT the same cap is absurdly small. It perches on top of the head like a bottle cap, about 10–14 units wide (never smaller, or it disappears).

The cap must not hide the eyes, the mouth or the feature that identifies the species (rabbit ears, unicorn horn, dino spikes). Let those poke out beside, under or through it. Do not draw the bottom half of the egg as a seat: the game already draws that in the hatching scene.

### BABY (아기)

- Proportion: the head is about two thirds of the total height. The body is tiny, roughly half as wide as the head, and the limbs are short stubs.
- Pose: sitting on the ground with the legs stretched toward the viewer so the soles or foot pads show, like a baby who cannot walk yet. A standing baby reads as a small adult. For the octopus and the star, translate this idea: short curled tentacles, short puffy points.
- Scale in the frame: the whole figure, cap included, takes about 80% of the frame height and sits on the ground at y ≈ 95, with some air above. Next to ordinary friends, which fill the frame, it then looks little.
- Face: a big forehead. Eyes larger than standard (eye scale 1.15–1.3), set low on the head and wide apart. A small mouth. Slightly bigger blush.
- One baby prop, plus the cap: for example a pacifier hanging on a ribbon or clip, a diaper, a bib, a baby bottle, a rattle, a single curl of hair, a blanket. Never put anything in or over the mouth, because the game animates the mouth. Vary the props across the six babies so each one is memorable. Do not give all six the same prop.

### GIANT (거인)

- Fills the frame from edge to edge (about x 3–97, y 3–97) and looks as if it barely fits.
- Proportion: an enormous body and feet with a comparatively small head, about 35–45% of the body width, as if seen from the ground looking up. The face must still be readable: face scale at least 0.6.
- One or two scale props that prove the size: a tiny tree, house or fence by the foot (meadow); a tiny sailboat, island or seagull riding on its back (sea); a tiny ringed planet, rocket or moon near its knee (space); a small cloud drifting in front of its chest. Each tiny prop is still at least 8 units across and uses the thin outline.
- Friendly, never scary: soft round shapes, a gentle smile, blush. No teeth, claws or angry brows.
- The three giants must not share one pose.

## 4. Style guide (exact values from the game's source)

- Canvas: `viewBox="0 0 100 100"`.
- Outline: every main shape has `stroke="#4a3426"` (a dark warm brown, never black), `stroke-width="3.2"`, `stroke-linejoin="round"`, `stroke-linecap="round"`. Small parts such as props, horns and fins use the thin outline, `stroke-width="2.56"`.
- Inner detail lines (belly lines, wrinkles, whiskers, shell pattern) are plain strokes 1.4–2.6 wide with no outline, often at opacity 0.5–0.7.
- Patches of colour inside a shape (muzzle, belly, markings, spots) are flat fills with no stroke.
- Flat fills only. No gradients, filters, shadows, blur, patterns or masks. Shading is a second flat shape: a lighter belly, a darker spot.
- One glossy highlight on the upper left of the head: `<ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/>` (move and scale it to fit your head).
- Shapes: circles, ellipses and smooth cubic curves. Everything is round and chubby. Front-facing characters are symmetric about x = 50, apart from a deliberate tilt of the cap or a prop held in one hand.
- The standard "critter", for scale: head = circle r 28 at (50, 44); body = ellipse rx 23 ry 16 at (50, 79); arms = ellipses rx 5.5 ry 8 at (29, 80) and (71, 80); feet = ellipses rx 7 ry 4.5 at (40, 94) and (60, 94). Your babies must depart from this clearly in one direction and your giants in the other.

### The shared face (use exactly this geometry)

Every character in the game uses one face. Place it with a transform and keep the geometry, so the game can later swap in its animated face at the same position.

```svg
<g data-part="face" transform="translate(X Y) scale(S)">
  <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/>
  <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/>
  <g transform="translate(-12 0)">
    <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/>
    <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/>
    <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/>
  </g>
  <g transform="translate(12 0)">
    <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/>
    <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/>
    <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/>
  </g>
  <path d="M -5 11 Q 0 16 5 11" fill="none" stroke="#4a3426" stroke-width="3" stroke-linecap="round"/>
</g>
```

- (X, Y) is the midpoint between the eyes. S is the face scale: 0.95 on a standard critter, 0.5–0.6 on small heads.
- The mouth's `stroke-width` is 3 ÷ S, so it always renders about 3 units thick.
- For bigger or smaller eyes add `scale(E)` to each eye group: `transform="translate(-12 0) scale(1.25)"`. The half-gap 12 may vary from 11 to 14.
- Birds use a beak instead of the mouth: `<g transform="translate(0 7)"><path d="M -6 0 L 0 -3.5 L 6 0 L 0 5 Z" fill="#ffa62b" stroke="#4a3426" stroke-width="3" stroke-linejoin="round"/><path d="M -6 0 L 6 0" stroke="#4a3426" stroke-width="2.1"/></g>` inside the face group (again divide the stroke widths by S). The current duck uses a side bill instead. Either is fine.
- Noses and muzzles, when the species has one, sit under the face group: a light muzzle `<ellipse cx="50" cy="55" rx="12.5" ry="9"/>`, a dot nose `<ellipse cx="50" cy="51" rx="4.2" ry="3.2" fill="#4a3426"/>`, or a pink triangle nose `<path d="M46.5 50 L53.5 50 L50 54 Z" fill="#ff8fa3"/>`, scaled to your head.
- Both eyes and the mouth must be fully visible. Nothing may cover them.

### Palette

- Ink `#4a3426`, blush `#ff8fab`, inside of mouth `#8a2f3a`, tongue `#ff7b93`, highlight `rgba(255,255,255,0.6)`.
- Accent colours used across the game: pink `#ff9ecf`, deep pink `#ff6fa3`, red `#ff5a7a`, orange `#ffb13b` and `#ffa62b`, yellow `#ffd23f` (its darker edge `#e8a51c`), green `#8fd16a` and `#6cc04a`, sky `#7cc8ff` and `#8fd3ff`, blue `#4f8fe0`, purple `#b58cf2`, `#a78bfa` and `#7c6ae6`, cream `#fff6e6` and `#fff1c9`, white `#ffffff`.
- Keep each species' own colours (section 6) so the child recognises it.
- Soft and bright. No pure black. At most about six fill colours per character, plus white.

## 5. The three eggs (your cap must match its map)

- meadow: shell `#fff6e6`, with round dots of radius 4–8 in `#8fd16a`, `#ff9ecf`, `#ffd23f` and `#7cc8ff`.
- sea: shell `#c9f0fb`, with rows of scallop arcs, `stroke="#3fb4d8"` `stroke-width="3"` (each arc like `q8 -11 16 0`), and a few small white bubbles.
- space: shell `#7c6ae6`, with gold five-point stars, `fill="#ffd23f"` `stroke="#e8a51c"` `stroke-width="1.4"`, and a few small white dots.
- Every shell has the normal ink outline and a zigzag broken edge. The full-size top shell in the game is
  `M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z`.
  Scale and place it yourself. Clip the pattern to the shell shape with a `clipPath`, or simply keep the pattern inside it.

## 6. Notes per character

Colours are the ones the current drawing uses. Keep them. The composition is yours. The hints are suggestions, not orders.

1. **duck** (BABY, meadow). Now: a side-view yellow bath duck, body `#ffd84d`, wing `#f5b92e`, bill `#ff9f1c`. Make a fluffy duckling that has just hatched: downy tuft, tiny wings, big webbed feet toward the viewer. Front view or three-quarter view are both fine.
2. **rabbit** (BABY, meadow). Now: fur `#f7f1ea`, muzzle and belly `#ffffff`, long upright ears with inner `#ffb3c1`, pink triangle nose `#ff8fa3`. For a baby the ears can be short, soft or drooping, one up and one down, coming out from under the cap.
3. **puppy** (GIANT, meadow). Now: fur `#eab676`, muzzle and belly `#fff3df`, floppy ears `#9c6536`, dot nose, a patch `#d9964f` over one eye. A towering, gentle puppy with huge paws. A tiny tree and a tiny doghouse beside it would prove the size.
4. **penguin** (BABY, sea). Now: body `#3d4a63`, a white heart-shaped face and white belly, beak and feet `#ffa62b`. A fluffy chick. Lighter grey down such as `#aeb7c6` is welcome on the body as long as the navy, white and orange still say "penguin".
5. **octopus** (BABY, sea). Now: `#ff8fa8` with lighter spots `#ffc2d1`, a tall dome head, long tube legs (a 9-wide coloured stroke over an ink stroke 15.4 wide). Baby: a very big head and four short, curled tentacles.
6. **whale** (GIANT, sea). Now: side view facing left, body `#4f8fe0`, belly `#dff1ff`, fin `#3f7cc9`, water spout `#8fdcff`. A whale so big that it fills the frame, with something tiny riding on its back.
7. **unicorn** (BABY, space). Now: white `#fffafd`, pointed ears with inner `#ffc2d9`, long muzzle `#ffd6e6`, gold horn `#ffd23f` with stripes `#e8a51c`, mane of pastel puffs in `#ff9ecf`, `#b89cff`, `#8fd3ff`, `#ffe07a`. Baby: a stubby little horn that pokes out past the cap, a short tufty mane.
8. **star** (BABY, space). Now: a five-point star `#ffd23f` with the face in the middle. Baby: rounder and puffier, with soft rounded points. The cap sits on the top point.
9. **dino** (GIANT, space). Now: green `#7fd06b`, belly `#e3f7c8`, orange spikes `#ffb13b`, darker spots `#5fb54c`, a tail. A huge, round, friendly dinosaur standing in space, with a tiny ringed planet or rocket near it.

## 7. Technical constraints (hard requirements)

1. Each character is one standalone SVG document whose root is `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-id="ID">`, with the id from the table. No `width` or `height`.
2. Allowed elements: `svg`, `g`, `path`, `circle`, `ellipse`, `rect`, `line`, `polygon`, `polyline`, `defs`, `clipPath`, `title`, `desc`. Nothing else. That means no `text`, `image`, `use`, `symbol`, `style`, `script`, `filter`, `mask`, `pattern`, gradients, animation elements or `foreignObject`. No `class` or `style` attributes, no CSS, no fonts, no external references.
3. An `id` is only needed for a `clipPath`. Every id must start with the character id, for example `duck-cap-clip`.
4. Everything, stroke width included, stays inside 1 ≤ x ≤ 99 and 1 ≤ y ≤ 99.
5. Characters that stand or sit touch the ground at y ≈ 94–97.
6. Group the drawing into parts with a `data-part` attribute, back to front: `back` (tail, wings, anything behind the body), `body`, `arms` (if any), `head` (ears, head shape, markings, highlight), `face` (as specified above), `cap` (the eggshell cap), `props` (the baby prop or the scale props). Keep each part in one group so the game can animate parts later. Change the order only where the layering needs it.
7. Numbers have at most one decimal place. Aim for 30–80 drawing elements and under 7 KB per SVG.
8. Well-formed XML: every attribute quoted, every tag closed.
9. The expression is the calm "idle" face shown above.

## 8. Output format

Return exactly nine SVG documents in the order of the table, each in its own fenced code block that starts with ```svg. The first two children of every `<svg>` are a `<title>` with the Korean name and a `<desc>` with one Korean sentence of at most 80 characters that says which cues make it read as a baby or a giant. Write nothing outside the nine code blocks: no introduction, no commentary.

## 9. Check each drawing before you answer

- Squint at it at 32 px. Is it instantly a BABY or a GIANT? Is the species still obvious? Is the silhouette clearly different from the current drawing of that animal?
- Are both eyes and the mouth unobstructed, and does the face use the shared geometry?
- Are the outline colour and weights right? Is anything outside the canvas? Does the cap carry its map's pattern, and is it the right size for a baby or a giant?
- Trace the coordinates in your head. Shapes that should touch do touch, with no floating limbs and no gaps. The layers are in the right order, so no outline cuts across a belly patch or a face. The drawing is symmetric where it should be.
- Do the nine work as one set, with the same line, palette and cap logic? Do the babies carry different props? Do the giants stand in different poses?

## 10. Reference: the current drawings (source)

These are the drawings the game uses today. Stay in this style, but move clearly away from these silhouettes and proportions. The attached image shows the same drawings rendered: the nine characters, then the three eggs, then the three top shells.

### current duck

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M20 62 C 20 84 44 90 64 88 C 86 86 94 70 88 56 C 80 62 70 62 64 58 L 56 56 C 40 58 20 50 20 62 Z" fill="#ffd84d" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M58 70 C 66 62 76 64 80 70 C 74 76 64 76 58 70 Z" fill="#f5b92e" stroke="#4a3426" stroke-width="2.56" stroke-linejoin="round" stroke-linecap="round"/><circle cx="38" cy="38" r="20" fill="#ffd84d" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 42 C 8 42 6 48 12 50 C 18 52 22 48 22 44 Z" fill="#ff9f1c" stroke="#4a3426" stroke-width="2.56" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(40 34) scale(0.55)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g></g></svg>
```

### current rabbit

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><g><ellipse cx="40" cy="94" rx="7" ry="4.5" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="94" rx="7" ry="4.5" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="79" rx="23" ry="16" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="82" rx="14" ry="10" fill="#ffffff"/></g><ellipse cx="29" cy="80" rx="5.5" ry="8" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="71" cy="80" rx="5.5" ry="8" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g><g transform="rotate(-10 38 22)"><ellipse cx="38" cy="6" rx="8" ry="20" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="38" cy="8" rx="4" ry="14" fill="#ffb3c1"/></g><g transform="translate(100 0) scale(-1 1)"><g transform="rotate(-10 38 22)"><ellipse cx="38" cy="6" rx="8" ry="20" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="38" cy="8" rx="4" ry="14" fill="#ffb3c1"/></g></g><circle cx="50" cy="44" r="28" fill="#f7f1ea" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/><ellipse cx="50" cy="55" rx="12.5" ry="9" fill="#ffffff"/><path d="M46.5 50 L53.5 50 L50 54 Z" fill="#ff8fa3" stroke="#ff8fa3" stroke-width="1.5" stroke-linejoin="round"/><g transform="translate(50 44) scale(0.95)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 11)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="3.16" stroke-linecap="round"/></g></g></g></g></svg>
```

### current puppy

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><g><ellipse cx="40" cy="94" rx="7" ry="4.5" fill="#eab676" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="94" rx="7" ry="4.5" fill="#eab676" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="79" rx="23" ry="16" fill="#eab676" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="82" rx="14" ry="10" fill="#fff3df"/></g><ellipse cx="29" cy="80" rx="5.5" ry="8" fill="#eab676" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="71" cy="80" rx="5.5" ry="8" fill="#eab676" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g><path d="M28 22 C 12 22 8 48 16 58 C 26 60 30 42 32 26 Z" fill="#9c6536" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(100 0) scale(-1 1)"><path d="M28 22 C 12 22 8 48 16 58 C 26 60 30 42 32 26 Z" fill="#9c6536" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="50" cy="44" r="28" fill="#eab676" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/><ellipse cx="62" cy="40" rx="9" ry="8" fill="#d9964f" opacity="0.8"/><ellipse cx="50" cy="55" rx="12.5" ry="9" fill="#fff3df"/><ellipse cx="50" cy="51" rx="4.2" ry="3.2" fill="#4a3426"/><g transform="translate(50 44) scale(0.95)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 11)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="3.16" stroke-linecap="round"/></g></g></g></g></svg>
```

### current penguin

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><g><ellipse cx="40" cy="94" rx="7" ry="4.5" fill="#ffa62b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="94" rx="7" ry="4.5" fill="#ffa62b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="79" rx="23" ry="16" fill="#3d4a63" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="82" rx="14" ry="10" fill="#ffffff"/><ellipse cx="50" cy="80" rx="17" ry="13" fill="#fff"/></g><ellipse cx="29" cy="80" rx="5.5" ry="8" fill="#3d4a63" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="71" cy="80" rx="5.5" ry="8" fill="#3d4a63" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g><circle cx="50" cy="44" r="28" fill="#3d4a63" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/><path d="M50 31 C 44 24 30 26 28 40 C 26 56 38 68 50 68 C 62 68 74 56 72 40 C 70 26 56 24 50 31 Z" fill="#fff"/><g transform="translate(50 44) scale(0.95)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 0)"><g transform="translate(0 7)"><path d="M -6 0 L 0 -3.5 L 6 0 L 0 5 Z" fill="#ffa62b" stroke="#4a3426" stroke-width="3.16" stroke-linejoin="round"/><path d="M -6 0 L 6 0" stroke="#4a3426" stroke-width="2.21"/></g></g></g></g></g></svg>
```

### current octopus

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M28 60 C 22 70 14 76 10 84 C 8 90 14 92 17 88" stroke="#4a3426" stroke-width="15.4"/><path d="M28 60 C 22 70 14 76 10 84 C 8 90 14 92 17 88" stroke="#ff8fa8" stroke-width="9"/></g></g><g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40 64 C 38 76 32 84 30 92 C 29 97 35 97 36 93" stroke="#4a3426" stroke-width="15.4"/><path d="M40 64 C 38 76 32 84 30 92 C 29 97 35 97 36 93" stroke="#ff8fa8" stroke-width="9"/></g></g><g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M60 64 C 62 76 68 84 70 92 C 71 97 65 97 64 93" stroke="#4a3426" stroke-width="15.4"/><path d="M60 64 C 62 76 68 84 70 92 C 71 97 65 97 64 93" stroke="#ff8fa8" stroke-width="9"/></g></g><g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M72 60 C 78 70 86 76 90 84 C 92 90 86 92 83 88" stroke="#4a3426" stroke-width="15.4"/><path d="M72 60 C 78 70 86 76 90 84 C 92 90 86 92 83 88" stroke="#ff8fa8" stroke-width="9"/></g></g><path d="M50 66 L50 90" stroke="#4a3426" stroke-width="15.4" stroke-linecap="round"/><path d="M50 66 L50 90" stroke="#ff8fa8" stroke-width="9" stroke-linecap="round"/><path d="M18 56 C 12 26 30 6 50 6 C 70 6 88 26 82 56 C 78 70 22 70 18 56 Z" fill="#ff8fa8" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g fill="#ffc2d1"><circle cx="66" cy="22" r="4"/><circle cx="74" cy="32" r="2.6"/><circle cx="28" cy="30" r="2.8"/></g><ellipse cx="32" cy="20" rx="5" ry="9" fill="rgba(255,255,255,0.6)" transform="rotate(-25 32 20)"/><g transform="translate(50 42) scale(0.85)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 11)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="3.53" stroke-linecap="round"/></g></g></svg>
```

### current whale

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M38 28 C 36 20 32 16 26 14" stroke="#4a3426" stroke-width="10.4"/><path d="M38 28 C 36 20 32 16 26 14" stroke="#8fdcff" stroke-width="4"/></g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40 28 C 40 18 42 12 44 8" stroke="#4a3426" stroke-width="10.4"/><path d="M40 28 C 40 18 42 12 44 8" stroke="#8fdcff" stroke-width="4"/></g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M42 28 C 46 20 50 16 56 15" stroke="#4a3426" stroke-width="10.4"/><path d="M42 28 C 46 20 50 16 56 15" stroke="#8fdcff" stroke-width="4"/></g></g><path d="M72 62 C 82 58 86 50 85 40 L 90 40 C 92 52 88 64 78 70 Z" fill="#4f8fe0" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M87 44 C 80 40 76 32 78 25 C 84 29 86 33 87 37 C 88 33 92 27 99 25 C 99 33 95 40 87 44 Z" fill="#4f8fe0" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 62 C 6 40 24 29 46 29 C 66 29 80 42 82 58 C 84 72 70 82 48 82 C 24 82 6 76 6 62 Z" fill="#4f8fe0" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 67 C 18 78 38 82 54 80 C 66 79 74 74 78 68 C 60 72 32 72 10 67 Z" fill="#dff1ff"/><path d="M26 74 L28 79 M36 75 L37 80 M46 75 L46 80 M56 75 L55 80" stroke="#9cc8f0" stroke-width="1.8" stroke-linecap="round"/><path d="M44 70 C 42 78 36 83 28 84 C 32 78 34 74 36 69 Z" fill="#3f7cc9" stroke="#4a3426" stroke-width="2.56" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="28" cy="40" rx="5" ry="9" fill="rgba(255,255,255,0.6)" transform="rotate(-50 28 40)"/><g transform="translate(30 52) scale(0.62)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 11)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="4.84" stroke-linecap="round"/></g></g></svg>
```

### current unicorn

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><g><ellipse cx="40" cy="94" rx="7" ry="4.5" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="94" rx="7" ry="4.5" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="79" rx="23" ry="16" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="82" rx="14" ry="10" fill="#ffe6f0"/></g><ellipse cx="29" cy="80" rx="5.5" ry="8" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="71" cy="80" rx="5.5" ry="8" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g><g><path d="M25 32 L27 6 L46 20 Z" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M29 25 L30 13 L40 20 Z" fill="#ffc2d9"/></g><g transform="translate(100 0) scale(-1 1)"><g><path d="M25 32 L27 6 L46 20 Z" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M29 25 L30 13 L40 20 Z" fill="#ffc2d9"/></g></g><g stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><circle cx="43.01" cy="17.92" r="10" fill="#ff9ecf"/><circle cx="32.64" cy="23.32" r="10" fill="#b89cff"/><circle cx="25.53" cy="32.59" r="10" fill="#8fd3ff"/><circle cx="23" cy="44" r="9" fill="#ffe07a"/><circle cx="25.53" cy="55.41" r="8" fill="#ff9ecf"/><circle cx="32.64" cy="64.68" r="7" fill="#b89cff"/></g><circle cx="50" cy="44" r="28" fill="#fffafd" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/><g><path d="M44 22 L50 -2 L56 22 Z" fill="#ffd23f" stroke="#4a3426" stroke-width="2.56" stroke-linejoin="round" stroke-linecap="round"/><path d="M45.6 15 L54 12 M47.4 8 L52.6 6" stroke="#e8a51c" stroke-width="2" stroke-linecap="round"/><path d="M36 22 C 40 16 50 16 50 24 C 46 22 40 24 36 22 Z" fill="#ff9ecf" stroke="#4a3426" stroke-width="2.56" stroke-linejoin="round" stroke-linecap="round"/></g><g><ellipse cx="50" cy="58" rx="16" ry="11.5" fill="#ffd6e6"/><path d="M43 53.5 q1.6 -1.6 3.2 0 M53.8 53.5 q1.6 -1.6 3.2 0" fill="none" stroke="#4a3426" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/></g><g transform="translate(50 44) scale(0.95)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 19.5)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="3.16" stroke-linecap="round"/></g></g></g></g></svg>
```

### current star

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50.0,10.0 L62.3,37.0 L91.8,40.4 L70.0,60.5 L75.9,89.6 L50.0,75.0 L24.1,89.6 L30.0,60.5 L8.2,40.4 L37.7,37.0 Z" fill="#ffd23f" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="38" cy="40" rx="4" ry="7" fill="rgba(255,255,255,0.6)" transform="rotate(-25 38 40)"/><g transform="translate(50 56) scale(0.6)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 11)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="5" stroke-linecap="round"/></g></g></svg>
```

### current dino

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g><path d="M64 74 C 80 78 90 72 98 60 C 98 76 86 92 66 90 Z" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g><ellipse cx="40" cy="94" rx="7" ry="4.5" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="60" cy="94" rx="7" ry="4.5" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="79" rx="23" ry="16" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="50" cy="82" rx="14" ry="10" fill="#e3f7c8"/></g><ellipse cx="29" cy="80" rx="5.5" ry="8" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="71" cy="80" rx="5.5" ry="8" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g><g fill="#ffb13b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M25.3 40.1 L13.4 30.7 L28.6 31.1 Z"/><path d="M32.0 26.6 L27.6 12.1 L39.8 21.2 Z"/><path d="M45.2 19.5 L50.0 5.0 L54.8 19.5 Z"/><path d="M60.2 21.2 L72.4 12.1 L68.0 26.6 Z"/><path d="M71.4 31.1 L86.6 30.7 L74.7 40.1 Z"/></g><circle cx="50" cy="44" r="28" fill="#7fd06b" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/><g fill="#5fb54c"><circle cx="31" cy="33" r="3.6"/><circle cx="67" cy="29" r="3"/><circle cx="72" cy="37" r="2.2"/><circle cx="29" cy="56" r="2.4"/></g><g transform="translate(50 44) scale(0.95)"><ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55"/><g transform="translate(-12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(12 0)"><g><g><ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426"/><circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff"/><circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8"/></g></g></g><g transform="translate(0 11)"><path d="M -5 0 Q 0 5 5 0" fill="none" stroke="#4a3426" stroke-width="3.16" stroke-linecap="round"/></g></g></g></g></svg>
```

### top shell of the meadow egg (full size)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="_R_0_"><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z"/></clipPath></defs><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z" fill="#fff6e6" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#_R_0_)"><g><path d="M0 70 H100 V100 H0 Z" fill="#f3dfbd" opacity="0.7"/><circle cx="36" cy="34" r="7" fill="#8fd16a"/><circle cx="62" cy="28" r="5" fill="#ff9ecf"/><circle cx="70" cy="52" r="8" fill="#ffd23f"/><circle cx="30" cy="60" r="6" fill="#ff9ecf"/><circle cx="50" cy="76" r="7.5" fill="#8fd16a"/><circle cx="74" cy="76" r="4.5" fill="#7cc8ff"/><circle cx="48" cy="48" r="4" fill="#7cc8ff"/><circle cx="26" cy="80" r="4" fill="#ffd23f"/></g></g><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z" fill="none" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></svg>
```

### top shell of the sea egg (full size)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="_R_0_"><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z"/></clipPath></defs><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z" fill="#c9f0fb" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#_R_0_)"><g><path d="M0 68 H100 V100 H0 Z" fill="#8fd6ee" opacity="0.55"/><g fill="none" stroke="#3fb4d8" stroke-width="3" stroke-linecap="round"><path d="M8 38 q8 -11 16 0 M24 38 q8 -11 16 0 M40 38 q8 -11 16 0 M56 38 q8 -11 16 0 M72 38 q8 -11 16 0 M88 38 q8 -11 16 0"/><path d="M16 52 q8 -11 16 0 M32 52 q8 -11 16 0 M48 52 q8 -11 16 0 M64 52 q8 -11 16 0 M80 52 q8 -11 16 0 M96 52 q8 -11 16 0"/><path d="M8 66 q8 -11 16 0 M24 66 q8 -11 16 0 M40 66 q8 -11 16 0 M56 66 q8 -11 16 0 M72 66 q8 -11 16 0 M88 66 q8 -11 16 0"/><path d="M16 80 q8 -11 16 0 M32 80 q8 -11 16 0 M48 80 q8 -11 16 0 M64 80 q8 -11 16 0 M80 80 q8 -11 16 0 M96 80 q8 -11 16 0"/></g><g fill="#fff"><circle cx="44" cy="22" r="3"/><circle cx="60" cy="27" r="2"/><circle cx="36" cy="30" r="1.6"/></g></g></g><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z" fill="none" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></svg>
```

### top shell of the space egg (full size)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="_R_0_"><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z"/></clipPath></defs><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z" fill="#7c6ae6" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#_R_0_)"><g><path d="M0 62 H100 V100 H0 Z" fill="#4b3bb0" opacity="0.6"/><g fill="#ffd23f" stroke="#e8a51c" stroke-width="1.4" stroke-linejoin="round"><path d="M40.0,25.0 L42.5,30.6 L48.6,31.2 L44.0,35.3 L45.3,41.3 L40.0,38.2 L34.7,41.3 L36.0,35.3 L31.4,31.2 L37.5,30.6 Z"/><path d="M66.0,43.0 L67.9,47.3 L72.7,47.8 L69.1,51.0 L70.1,55.7 L66.0,53.3 L61.9,55.7 L62.9,51.0 L59.3,47.8 L64.1,47.3 Z"/><path d="M34.0,59.5 L35.8,63.6 L40.2,64.0 L36.9,66.9 L37.8,71.3 L34.0,69.0 L30.2,71.3 L31.1,66.9 L27.8,64.0 L32.2,63.6 Z"/><path d="M60.0,70.0 L62.2,75.0 L67.6,75.5 L63.5,79.1 L64.7,84.5 L60.0,81.7 L55.3,84.5 L56.5,79.1 L52.4,75.5 L57.8,75.0 Z"/></g><g fill="#fff"><circle cx="58" cy="24" r="2"/><circle cx="26" cy="50" r="1.8"/><circle cx="74" cy="66" r="2"/><circle cx="46" cy="52" r="1.5"/><circle cx="48" cy="86" r="1.6"/></g></g></g><path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z" fill="none" stroke="#4a3426" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></svg>
```
