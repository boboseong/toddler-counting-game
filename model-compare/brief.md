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
