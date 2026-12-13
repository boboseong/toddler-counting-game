/*
 * 남은 아기 열두 마리를 그리라는 요청 본문을 만든다 (3차: 아스트라 전용).
 *   node model-compare/scripts/build-babies.mjs
 * 참고 그림 두 장을 붙인다: raw/babies.ref-current.png (지금 그림 12 + 알 껍데기 모자 3),
 * raw/babies.ref-astra6.png (앞서 아스트라가 그린 아기 여섯). 결과: raw/babies.messages.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const img = (name) => readFileSync(join(root, "raw", name)).toString("base64");

const TABLE = `| # | data-id | Korean name | map | notes |
|---|---------|-------------|-----|-------|
| 1 | kitten | 아기 고양이 | meadow | BABY |
| 2 | piglet | 아기 돼지 | meadow | BABY |
| 3 | hedgehog | 아기 고슴도치 | meadow | BABY |
| 4 | fox | 아기 여우 | meadow | BABY |
| 5 | turtle | 아기 거북이 | sea | BABY |
| 6 | dolphin | 아기 돌고래 | sea | BABY |
| 7 | crab | 아기 꽃게 | sea | BABY |
| 8 | otter | 아기 수달 | sea | BABY |
| 9 | dragon | 아기 용 | space | BABY |
| 10 | alien | 아기 외계인 | space | BABY |
| 11 | robot | 아기 로봇 | space | BABY |
| 12 | moonrabbit | 아기 달토끼 | space | BABY |`;

const NOTES = `Colours: keep each animal's own colours as in image 1 (the current drawings). The composition is yours. The hints are suggestions, not orders.

Meadow babies (cap = the meadow egg top: cream with coloured dots):
1. **kitten** (BABY). Current: a cat with pointy ears. Make a fluffy newborn kitten: short round ears with the inner pink, a little tuft, tiny paws. Prop: a small yarn ball held by one paw.
2. **piglet** (BABY). Current: a round pink pig with a snout. Make a soft pink piglet, round snout not covering the mouth, small curly tail behind. Prop: a small yellow rubber duck held in both hands in front of the body (not near the mouth).
3. **hedgehog** (BABY). Current: a brown hedgehog with spikes. Make a baby hedgehog with only a few short soft spikes on the back, a pale belly, and a round nose. Prop: a yellow rattle ring in one hand.
4. **fox** (BABY). Current: an orange fox with a bushy tail. Make a newborn fox: big round ears, cream muzzle and cheeks, a short fluffy tail with a cream tip, wrapped in a small light-blue blanket that covers the lower body.

Sea babies (cap = the sea egg top: pale blue with scallop arcs):
5. **turtle** (BABY). Current: a green turtle with a shell. Make a tiny baby turtle: a small rounded shell with a simple pattern, stubby flippers, a small head. Prop: a bubble wand (a thin stick with a round bubble) held by one flipper.
6. **dolphin** (BABY). Current: a blue dolphin with a fin and a beak. Make a chubby baby dolphin: short round beak, a small dorsal fin beside the cap, a pale belly. Prop: a beach ball (yellow and red) next to it.
7. **crab** (BABY). Current: a red crab with claws and eyes on stalks. Make a round baby crab: small round claws, the face sits on the body, short legs. Prop: a white bib around the front.
8. **otter** (BABY). Current: a brown otter. Make a round baby otter: small round ears, cream muzzle and belly, floating on its back. Prop: a pink seashell rattle held in one paw.

Space babies (cap = the space egg top: purple with gold stars):
9. **dragon** (BABY). Current: a green dragon with wings. Make a baby dragon: tiny stubby wings, two short horn nubs that poke out beside the cap, a small curled tail. Prop: a little toy star.
10. **alien** (BABY). Current: a green alien with antennae. Make a baby alien: a very big round head, two short antennae with round tips poking out beside the cap. Prop: a balloon on a string.
11. **robot** (BABY). Current: a grey-blue rounded robot. Make a chubby baby robot: rounded square body, one small antenna with a ball on top, round eyes in the face. Prop: a coloured building block in one hand.
12. **moonrabbit** (BABY). Current: a white rabbit with a moon. Make a baby moon rabbit: long ears, one folded, a small crescent-moon mark on the forehead area beside the cap, a pale belly. Prop: a small milk bottle.

Props must not repeat within one map. The six babies in image 2 already use: duck a heart bib, rabbit a pacifier, penguin a bottle, octopus a pacifier on a ribbon, unicorn a heart diaper, star a blanket. Use the props above for the twelve, so that within each map every baby's prop is different from the others on that map.`;

const BRIEF = `# Brief: redraw 12 more hatched friends as BABIES for a toddler counting game, as SVG

You are an expert character illustrator who draws directly in SVG code. Draw twelve characters. Your SVG will be rendered exactly as you write it, with no clean-up, and judged next to the other drawings. The set goes into a live game played by 2–4-year-olds, so both charm and technical correctness count.

## 1. The game and the problem

The game is a Korean counting game for toddlers (2–4 years old). All of its art is hand-written flat SVG in one consistent, cute, thick-outline style. Image 1 shows the current drawings of these twelve animals, and image 2 shows six babies already drawn in this same style. Match image 2 closely: same line weights, palette logic, face, and cap.

In the mode "모험 떠나기" (go on an adventure) a child walks to a nest holding an egg, taps it, and a friend hatches. Hatched friends are collected, and later they walk in a line behind the child.

The problem: the hatched friends reuse the same drawings as the ordinary animals used everywhere else in the game. A child cannot tell "the special friend from my egg" from "a kitten". Redraw each one as a tiny newborn BABY (아기) so it reads as special, while it stays obviously the same species and the same art world.

## 2. What to draw

${TABLE}

## 3. Design language: babies

The game draws every character in the same square box, often only 28–40 px wide. So "baby" must be built into the drawing through proportion, pose and one prop.

### The eggshell cap is the ruler (required)

Every hatched friend wears the top piece of its own egg as a cap: a dome with a zigzag broken edge in its map's colours (section 5). On a baby the cap is too big: it sits on the head like a helmet, about 55–75% as wide as the head, and tilts a little. The cap must not hide the eyes, the mouth or the feature that identifies the species (ears, horns, antennae, spikes). Let those poke out beside, under or through it. Do not draw the bottom half of the egg as a seat.

### Baby proportions and pose

- The head is about two thirds of the total height. The body is small, and the limbs are short stubs.
- Pose: sitting or sitting-with-legs-out, so the soles or pads show, like a baby who cannot walk yet. A standing baby reads as a small adult. Fish, crabs and other unusual animals can use the same idea: a soft, round body with short stubs.
- Scale in the frame: the whole figure, cap included, takes about 80% of the frame height and sits on the ground at y ≈ 95, with some air above.
- Face: a big forehead. Eyes larger than standard (eye scale 1.15–1.3), set low and wide apart. A small mouth. Slightly bigger blush.
- One baby prop, plus the cap, as listed in the notes. Never put anything in or over the mouth, because the game animates the mouth. Each baby has its own prop.

## 4. Style guide (exact values from the game's source)

- Canvas: \`viewBox="0 0 100 100"\`.
- Outline: every main shape has \`stroke="#4a3426"\` (a dark warm brown, never black), \`stroke-width="3.2"\`, \`stroke-linejoin="round"\`, \`stroke-linecap="round"\`. Small parts such as props, horns and fins use the thin outline, \`stroke-width="2.56"\`.
- Inner detail lines (belly lines, wrinkles, spots) are plain strokes 1.4–2.6 wide with no outline, often at opacity 0.5–0.7.
- Patches of colour inside a shape (muzzle, belly, markings) are flat fills with no stroke.
- Flat fills only. No gradients, filters, shadows, blur, patterns or masks. Shading is a second flat shape.
- One glossy highlight on the upper left of the head: \`<ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/>\` (move and scale it to fit).
- Shapes: circles, ellipses and smooth cubic curves. Everything is round and chubby. Front-facing characters are symmetric about x = 50, apart from a deliberate tilt of the cap or a prop.

### The shared face (use exactly this geometry)

\`\`\`svg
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
\`\`\`

- (X, Y) is the midpoint between the eyes. S is the face scale: 0.9–1.0 on a standard head, 0.5–0.7 on a small head.
- The mouth's stroke-width is 3 ÷ S, so it always renders about 3 units thick.
- For bigger eyes add \`scale(E)\` to each eye group: \`transform="translate(-12 0) scale(1.25)"\`.
- Birds and crabs may use a beak instead of the mouth. Keep it small.
- Both eyes and the mouth must be fully visible. Nothing may cover them.

### Palette

- Ink \`#4a3426\`, blush \`#ff8fab\`, highlight \`rgba(255,255,255,0.6)\`.
- Accent colours used across the game: pink \`#ff9ecf\`, red \`#ff5a7a\`, orange \`#ffb13b\` and \`#ffa62b\`, yellow \`#ffd23f\` (darker edge \`#e8a51c\`), green \`#8fd16a\` and \`#6cc04a\`, sky \`#7cc8ff\` and \`#8fd3ff\`, blue \`#4f8fe0\`, purple \`#b58cf2\` and \`#7c6ae6\`, cream \`#fff6e6\` and \`#fff1c9\`, white \`#ffffff\`.
- Keep each species' own colours (image 1). Soft and bright. No pure black. At most about six fill colours per character, plus white.

## 5. The three egg tops (the cap must match its map)

- meadow: shell \`#fff6e6\`, with round dots of radius 4–8 in \`#8fd16a\`, \`#ff9ecf\`, \`#ffd23f\` and \`#7cc8ff\`.
- sea: shell \`#c9f0fb\`, with rows of scallop arcs, \`stroke="#3fb4d8"\` \`stroke-width="3"\`, and a few small white bubbles.
- space: shell \`#7c6ae6\`, with gold five-point stars, \`fill="#ffd23f"\` \`stroke="#e8a51c"\` \`stroke-width="1.4"\`, and a few small white dots.
- Every shell has the normal ink outline and a zigzag broken edge. The full-size top shell in the game is
  \`M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z\`.
  Scale and place it yourself. Clip the pattern to the shell shape with a clipPath.

## 6. Notes per character

${NOTES}

## 7. Technical constraints (hard requirements)

1. Each character is one standalone SVG document whose root is \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-id="ID">\`, with the id from the table. No \`width\` or \`height\`.
2. Allowed elements: \`svg\`, \`g\`, \`path\`, \`circle\`, \`ellipse\`, \`rect\`, \`line\`, \`polygon\`, \`polyline\`, \`defs\`, \`clipPath\`, \`title\`, \`desc\`. Nothing else. No \`text\`, \`image\`, \`use\`, \`symbol\`, \`style\`, \`script\`, \`filter\`, \`mask\`, \`pattern\`, gradients, animation or \`foreignObject\`. No \`class\` or \`style\` attributes.
3. An \`id\` is only needed for a clipPath. Every id must start with the character id, for example \`kitten-cap-clip\`.
4. Everything, stroke width included, stays inside 1 ≤ x ≤ 99 and 1 ≤ y ≤ 99.
5. Babies sit on the ground at y ≈ 94–97.
6. Group the drawing into parts with a \`data-part\` attribute, back to front: \`back\` (tail, wings, anything behind the body), \`body\`, \`arms\` (if any), \`head\` (ears, head shape, markings, highlight), \`face\` (as specified above), \`cap\` (the eggshell cap), \`props\` (the baby prop). Keep each part in one group.
7. Numbers have at most one decimal place. Aim for 30–80 drawing elements and under 7 KB per SVG.
8. Well-formed XML: every attribute quoted, every tag closed.

## 8. Output format

Return exactly twelve SVG documents in the order of the table, each in its own fenced code block that starts with \`\`\`svg. The first two children of every \`<svg>\` are a \`<title>\` with the Korean name and a \`<desc>\` with one Korean sentence of at most 80 characters that says which cues make it read as a baby. Write nothing outside the twelve code blocks: no introduction, no commentary.

## 9. Check each drawing before you answer

- Squint at it at 32 px. Is it instantly a BABY? Is the species still obvious and clearly different from the current drawing in image 1?
- Are both eyes and the mouth unobstructed, and does the face use the shared geometry?
- Are the outline colour and weights right? Is anything outside the canvas? Does the cap carry its map's pattern and sit at baby size?
- Shapes that should touch do touch, with no floating limbs and no gaps. The layers are in the right order.
- Do the twelve work as one set, with the same line, palette and cap logic, and no two babies with the same prop in one map?`;

const messages = [
  {
    role: "user",
    content: [
      { type: "text", text: BRIEF },
      { type: "text", text: "Image 1: the current drawings of these twelve animals (labelled), with the three egg-top shells." },
      { type: "image_url", image_url: { url: `data:image/png;base64,${img("babies.ref-current.png")}` } },
      { type: "text", text: "Image 2: six babies already drawn in this style (duck, rabbit, penguin, octopus, unicorn, star). Match them." },
      { type: "image_url", image_url: { url: `data:image/png;base64,${img("babies.ref-astra6.png")}` } },
    ],
  },
];
writeFileSync(join(root, "raw", "babies.messages.json"), JSON.stringify(messages));
console.log("brief chars:", BRIEF.length);
