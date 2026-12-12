/*
 * 거인 세 마리(강아지 · 고래 · 공룡)를 그리라는 요청 본문을 만든다 (ChatGPT 계정 Codex CLI 로 보낸다).
 *   node model-compare/scripts/build-giants.mjs
 * 참고 그림: raw/giants.ref.png (지금 그림 세 + 앞서 아스트라가 그린 거인 세). 결과: raw/giants.brief.txt
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const BRIEF = `# Brief: draw 3 GIANT friends for a toddler counting game, as SVG

You are an expert character illustrator who draws directly in SVG code. Draw three characters. Your SVG will be rendered exactly as you write it, with no clean-up, and judged next to the other drawings. The set goes into a live game played by 2–4-year-olds, so both charm and technical correctness count.

## 1. The game and the problem

The game is a Korean counting game for toddlers (2–4 years old). All of its art is hand-written flat SVG in one consistent, cute, thick-outline style. The attached image has two rows. The top row shows the current drawings of these three animals (puppy, whale, dino). The bottom row shows the earlier giant drawings in this same style. Match the line weights, palette and face of the bottom row, but make each giant clearly a GIANT.

In the mode "모험 떠나기" (go on an adventure) a child hatches friends from eggs. Babies are already drawn as tiny newborns with a big head. These three must read as GIANT friends, so the child sees a difference from the ordinary animals.

## 2. What to draw

| # | data-id | Korean name | map | notes |
|---|---------|-------------|-----|-------|
| 1 | puppy | 거인 강아지 | meadow | GIANT |
| 2 | whale | 거인 고래 | sea | GIANT |
| 3 | dino | 거인 공룡 | space | GIANT |

## 3. Design language: giants

The game draws every character in the same square box, often only 28–40 px wide. So "giant" must be built into the drawing through proportion, pose and scale props.

- Fills the frame from edge to edge (about x 3–97, y 3–97) and looks as if it barely fits.
- Proportion: an enormous body and feet with a comparatively small head, about 35–45% of the body width, as if seen from the ground looking up. The face must still be readable: face scale at least 0.6.
- One or two scale props that prove the size: a tiny tree, house or fence by the foot (meadow); a tiny sailboat, island or seagull riding on its back (sea); a tiny ringed planet, rocket or moon near its knee (space). Each tiny prop is still at least 8 units across and uses the thin outline.
- The eggshell cap is the ruler. Every friend wears the top piece of its own egg as a cap in its map's colours. On a GIANT the cap is absurdly small: it perches on top of the head like a bottle cap, about 10–14 units wide (never smaller, or it disappears).
- Friendly, never scary: soft round shapes, a gentle smile, blush. No teeth, claws or angry brows.
- The three giants must not share one pose.

## 4. Style guide (exact values from the game's source)

- Canvas: \`viewBox="0 0 100 100"\`.
- Outline: every main shape has \`stroke="#4a3426"\` (a dark warm brown, never black), \`stroke-width="3.2"\`, \`stroke-linejoin="round"\`, \`stroke-linecap="round"\`. Small parts such as props, horns and fins use the thin outline, \`stroke-width="2.56"\`.
- Inner detail lines are plain strokes 1.4–2.6 wide with no outline, often at opacity 0.5–0.7.
- Patches of colour inside a shape are flat fills with no stroke.
- Flat fills only. No gradients, filters, shadows, blur, patterns or masks. Shading is a second flat shape.
- One glossy highlight on the upper left of the head: \`<ellipse cx="34" cy="27" rx="5" ry="8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 34 27)"/>\` (move and scale it to fit).
- Shapes: circles, ellipses and smooth cubic curves. Everything is round and chubby.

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

- (X, Y) is the midpoint between the eyes. S is the face scale, 0.6–0.8 on a giant's small head.
- The mouth's stroke-width is 3 ÷ S, so it always renders about 3 units thick.
- Both eyes and the mouth must be fully visible. Nothing may cover them.

### Palette

- Ink \`#4a3426\`, blush \`#ff8fab\`, highlight \`rgba(255,255,255,0.6)\`.
- Accent colours used across the game: pink \`#ff9ecf\`, red \`#ff5a7a\`, orange \`#ffb13b\` and \`#ffa62b\`, yellow \`#ffd23f\` (darker edge \`#e8a51c\`), green \`#8fd16a\` and \`#6cc04a\`, sky \`#7cc8ff\` and \`#8fd3ff\`, blue \`#4f8fe0\`, purple \`#b58cf2\` and \`#7c6ae6\`, cream \`#fff6e6\` and \`#fff1c9\`, white \`#ffffff\`.
- Keep each species' own colours (top row of the image). Soft and bright. No pure black.

## 5. The three egg tops (the cap must match its map)

- meadow: shell \`#fff6e6\`, with round dots of radius 4–8 in \`#8fd16a\`, \`#ff9ecf\`, \`#ffd23f\` and \`#7cc8ff\`.
- sea: shell \`#c9f0fb\`, with rows of scallop arcs, \`stroke="#3fb4d8"\` \`stroke-width="3"\`, and a few small white bubbles.
- space: shell \`#7c6ae6\`, with gold five-point stars, \`fill="#ffd23f"\` \`stroke="#e8a51c"\` \`stroke-width="1.4"\`, and a few small white dots.
- Every shell has the normal ink outline and a zigzag broken edge. The full-size top shell is
  \`M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C 83 42 73 8 50 8 C 27 8 17 44 16 61 Z\`.
  Scale it down to bottle-cap size yourself. Clip the pattern to the shell shape with a clipPath.

## 6. Notes per character

Colours are the ones the current drawing uses (top row of the image). The composition is yours. The hints are suggestions, not orders.

1. **puppy** (GIANT, meadow). Fur \`#eab676\`, muzzle and belly \`#fff3df\`, floppy ears \`#9c6536\`, dot nose, a patch \`#d9964f\` over one eye. A towering, gentle puppy with huge paws. A tiny tree and a tiny doghouse beside its foot prove the size. Meadow cap.
2. **whale** (GIANT, sea). Side view facing left. Body \`#4f8fe0\`, belly \`#dff1ff\`, fin \`#3f7cc9\`, water spout \`#8fdcff\`. A whale so big it fills the frame, with a tiny sailboat or island riding on its back. Sea cap.
3. **dino** (GIANT, space). Green \`#7fd06b\`, belly \`#e3f7c8\`, orange spikes \`#ffb13b\`, darker spots \`#5fb54c\`, a tail. A huge, round, friendly dinosaur standing in space, with a tiny ringed planet or rocket near its knee. Space cap.

## 7. Technical constraints (hard requirements)

1. Each character is one standalone SVG document whose root is \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-id="ID">\`, with the id from the table. No \`width\` or \`height\`.
2. Allowed elements: \`svg\`, \`g\`, \`path\`, \`circle\`, \`ellipse\`, \`rect\`, \`line\`, \`polygon\`, \`polyline\`, \`defs\`, \`clipPath\`, \`title\`, \`desc\`. Nothing else. No \`text\`, \`image\`, \`use\`, \`symbol\`, \`style\`, \`script\`, \`filter\`, \`mask\`, \`pattern\`, gradients, animation or \`foreignObject\`. No \`class\` or \`style\` attributes.
3. An \`id\` is only needed for a clipPath. Every id must start with the character id, for example \`puppy-cap-clip\`.
4. Everything, stroke width included, stays inside 1 ≤ x ≤ 99 and 1 ≤ y ≤ 99.
5. Giants stand or sit on the ground at y ≈ 94–97.
6. Group the drawing into parts with a \`data-part\` attribute, back to front: \`back\`, \`body\`, \`arms\` (if any), \`head\`, \`face\` (as specified above), \`cap\`, \`props\` (the scale props). Keep each part in one group.
7. Numbers have at most one decimal place. Aim for 30–80 drawing elements and under 7 KB per SVG.
8. Well-formed XML: every attribute quoted, every tag closed.

## 8. Output format

Return exactly three SVG documents in the order of the table, each in its own fenced code block that starts with \`\`\`svg. The first two children of every \`<svg>\` are a \`<title>\` with the Korean name and a \`<desc>\` with one Korean sentence of at most 80 characters that says which cues make it read as a giant. Write nothing outside the three code blocks: no introduction, no commentary.

## 9. Check each drawing before you answer

- Squint at it at 32 px. Is it instantly a GIANT? Is the species still obvious and clearly different from the ordinary animal in the top row?
- Are both eyes and the mouth unobstructed, and does the face use the shared geometry?
- Does the cap carry its map's pattern and sit at bottle-cap size?
- Shapes that should touch do touch, with no floating limbs and no gaps. The layers are in the right order.
- Do the three work as one set, with the same line, palette and cap logic, and each in a different pose?`;

writeFileSync(join(root, "raw", "giants.brief.txt"), BRIEF);
console.log("giants brief chars:", BRIEF.length);
