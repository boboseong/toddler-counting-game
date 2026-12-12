// 자동 생성 (model-compare/scripts/svg-to-babies.mjs). 손으로 고치지 말고 스크립트를 고쳐 다시 만든다.
// 모험 떠나기에서 알에서 나오는 아기 친구 그림. 같은 동물의 평범한 그림과 구분하려고 따로 둔다 (registry 의 'baby-' 열쇠).
import { Face } from "./Face";
import { Svg } from "./Svg";
import type { ArtProps } from "./types";

function BabyDuck(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="duck-cap-clip">
          <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" />
        </clipPath>
      </defs>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="79" rx="17.5" ry="14.5" fill="#ffd84d" />
        <ellipse cx="50" cy="83" rx="12" ry="9" fill="#fff1c9" stroke="none" />
      </g>
      <g data-part="arms" fill="#f5b92e" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M36 69 C29 67 21 72 20 80 Q20 84 25 83 Q27 88 32 84 C36 81 38 74 36 69Z" />
        <path d="M64 69 C71 67 79 72 80 80 Q80 84 75 83 Q73 88 68 84 C64 81 62 74 64 69Z" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="2.56" strokeLinejoin="round" strokeLinecap="round">
        <path d="M38 70 Q50 66 62 70 L60 81 Q58 88 50 88 Q42 88 40 81Z" fill="#7cc8ff" />
        <path d="M50 84 C47 82 44 79 46 77 Q48 75 50 78 Q52 75 54 77 C56 79 53 82 50 84Z" fill="#fff" stroke="none" />
      </g>
      <g data-part="back" fill="#ff9f1c" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M43 89 C43 84 40 79 36 79 Q32 77 31 82 Q26 79 25 84 Q20 84 22 89 C24 94 32 96 38 95 Q43 94 43 89Z" />
        <path d="M57 89 C57 84 60 79 64 79 Q68 77 69 82 Q74 79 75 84 Q80 84 78 89 C76 94 68 96 62 95 Q57 94 57 89Z" />
        <path d="M31 82 L33 86 M25 84 L29 88 M69 82 L67 86 M75 84 L71 88" fill="none" strokeWidth="1.8" opacity="0.55" />
      </g>
      <g data-part="head">
        <path d="M22 42 C25 34 32 29 38 27 Q30 25 31 19 Q39 18 44 24 Q45 18 51 20 L54 25 C69 26 79 37 80 48 Q85 50 82 55 Q86 60 79 65 C73 72 62 75 50 75 C38 75 27 72 21 65 Q14 60 18 55 Q15 50 20 48Z" fill="#ffd84d" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
        <ellipse cx="27.5" cy="43" rx="3.8" ry="6.5" fill="rgba(255,255,255,0.6)" transform="rotate(-25 27.5 43)" />
      </g>
      <g data-part="face" transform="translate(50 55) scale(1)">
        <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <g transform="translate(-14 0) scale(1.2)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(14 0) scale(1.2)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(0 7)">
          <path d="M-6 0 L0 -3.5 L6 0 L0 5Z" fill="#ff9f1c" stroke="#4a3426" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-6 0 L6 0" stroke="#4a3426" strokeWidth="2.1" />
        </g>
      </g>
      <g data-part="cap" transform="translate(54 38) rotate(9)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="#fff6e6" />
        <g clipPath="url(#duck-cap-clip)">
          <circle cx="-11" cy="-11" r="5" fill="#8fd16a" />
          <circle cx="3" cy="-16" r="4.2" fill="#ff9ecf" />
          <circle cx="14" cy="-7" r="5.6" fill="#ffd23f" />
          <circle cx="-2" cy="-4" r="4.1" fill="#7cc8ff" />
        </g>
        <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
    </Svg>
  );
}

function BabyRabbit({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="rabbit-cap-clip">
          <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" />
        </clipPath>
      </defs>
      <g data-part="back" fill="#f7f1ea" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <circle cx="27" cy="81" r="7.5" fill="#fff" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="79" rx="17" ry="14.5" fill="#f7f1ea" />
        <ellipse cx="50" cy="82" rx="11.5" ry="10" fill="#fff" stroke="none" />
        <g transform="rotate(-22 34 86)">
          <ellipse cx="34" cy="86" rx="9" ry="10.5" fill="#f7f1ea" />
          <ellipse cx="34" cy="88" rx="5.3" ry="4.8" fill="#ffb3c1" stroke="none" />
          <g fill="#ffb3c1" stroke="none">
            <circle cx="30.5" cy="82" r="1.6" />
            <circle cx="34" cy="80.8" r="1.7" />
            <circle cx="37.5" cy="82" r="1.6" />
          </g>
        </g>
        <g transform="rotate(22 66 86)">
          <ellipse cx="66" cy="86" rx="9" ry="10.5" fill="#f7f1ea" />
          <ellipse cx="66" cy="88" rx="5.3" ry="4.8" fill="#ffb3c1" stroke="none" />
          <g fill="#ffb3c1" stroke="none">
            <circle cx="62.5" cy="82" r="1.6" />
            <circle cx="66" cy="80.8" r="1.7" />
            <circle cx="69.5" cy="82" r="1.6" />
          </g>
        </g>
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="2.56" strokeLinejoin="round" strokeLinecap="round">
        <path d="M80 73 L85 77 L74 88 Q71 91 68 88 Q65 85 68 82Z" fill="#ffd23f" />
        <circle cx="84" cy="71" r="8.7" fill="#ff9ecf" />
        <path d="M77 67 Q85 69 90 76" fill="none" stroke="#fff6e6" strokeWidth="3" />
        <circle cx="84" cy="71" r="8.7" fill="none" />
        <circle cx="82" cy="67" r="1.9" fill="#fff" stroke="none" />
      </g>
      <g data-part="arms" fill="#f7f1ea" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M34 68 Q26 69 25 76 C23 82 30 85 34 80 Q38 76 39 71Z" />
        <path d="M62 70 Q67 68 72 73 C79 74 78 82 73 83 Q66 83 62 77Z" />
      </g>
      <g data-part="head" strokeLinejoin="round" strokeLinecap="round">
        <g stroke="#4a3426" strokeWidth="3.2" fill="#f7f1ea">
          <path d="M26 44 C18 37 11 19 17 13 C24 6 33 19 37 34 L39 43Z" />
          <path d="M74 44 C82 37 89 19 83 13 C76 6 67 19 63 34 L61 43Z" />
        </g>
        <path d="M28 37 C23 31 17 18 21 17 Q26 16 33 35Z" fill="#ffb3c1" />
        <path d="M72 37 C77 31 83 18 79 17 Q74 16 67 35Z" fill="#ffb3c1" />
        <path d="M50 25 C68 25 79 35 81 50 C86 66 71 75 50 75 C29 75 14 66 19 50 C21 35 32 25 50 25Z" fill="#f7f1ea" stroke="#4a3426" strokeWidth="3.2" />
        <ellipse cx="25.5" cy="47" rx="3.5" ry="6" fill="rgba(255,255,255,0.6)" transform="rotate(-25 25.5 47)" />
        <ellipse cx="50" cy="64" rx="13" ry="8.8" fill="#fff" />
        <path d="M46.5 59 L53.5 59 L50 63Z" fill="#ff8fa3" stroke="#ff8fa3" strokeWidth="1.5" />
      </g>
      <Face x={50} y={54} s={1} eyeGap={14} eyeScale={1.3} mood={mood} look={look} />
      <g data-part="cap" transform="translate(48 38) rotate(-10)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="#fff6e6" />
        <g clipPath="url(#rabbit-cap-clip)">
          <circle cx="-12" cy="-8" r="5.3" fill="#ffd23f" />
          <circle cx="-3" cy="-17" r="4.5" fill="#8fd16a" />
          <circle cx="11" cy="-11" r="5.1" fill="#ff9ecf" />
          <circle cx="0" cy="-4" r="4" fill="#7cc8ff" />
        </g>
        <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
    </Svg>
  );
}

function BabyPenguin(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="penguin-cap-clip">
          <path d="M-23 2 L-16 -5 L-9 1 L-1 -6 L7 1 L15 -5 L23 2 C22 -12 13 -23 0 -23 C-13 -23 -22 -12 -23 2Z" />
        </clipPath>
      </defs>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="79" rx="18.5" ry="15" fill="#3d4a63" />
        <ellipse cx="50" cy="81" rx="13.5" ry="11.5" fill="#fff" stroke="none" />
        <g fill="#ffa62b">
          <path d="M44 90 Q44 96 36 96 C28 96 24 92 26 87 Q27 84 31 85 Q32 80 36 83 Q40 80 42 84Z" />
          <path d="M56 90 Q56 96 64 96 C72 96 76 92 74 87 Q73 84 69 85 Q68 80 64 83 Q60 80 58 84Z" />
        </g>
        <path d="M31 85 L33 88 M36 83 L37 87 M69 85 L67 88 M64 83 L63 87" fill="none" strokeWidth="1.8" opacity="0.55" />
      </g>
      <g data-part="arms" fill="#3d4a63" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M37 68 C29 67 25 72 18 73 C12 73 12 80 17 83 C24 87 34 83 40 76Z" />
        <path d="M63 68 C73 67 80 77 80 84 Q79 89 74 86 Q66 82 62 74Z" />
      </g>
      <g data-part="head" strokeLinejoin="round" strokeLinecap="round">
        <path d="M50 22 C68 22 81 33 82 49 Q85 54 82 58 C83 68 68 76 50 76 C32 76 17 68 18 58 Q15 54 18 49 C19 33 32 22 50 22Z" fill="#3d4a63" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M50 48 C44 38 30 38 25 48 C19 61 31 72 50 72 C69 72 81 61 75 48 C70 38 56 38 50 48Z" fill="#fff" />
        <ellipse cx="26.5" cy="39" rx="3.4" ry="5.8" fill="rgba(255,255,255,0.6)" transform="rotate(-25 26.5 39)" />
      </g>
      <g data-part="face" transform="translate(50 55.5) scale(1)">
        <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <g transform="translate(-13.5 0) scale(1.2)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(13.5 0) scale(1.2)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(0 7)">
          <path d="M-6 0 L0 -3.5 L6 0 L0 5Z" fill="#ffa62b" stroke="#4a3426" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-6 0 L6 0" stroke="#4a3426" strokeWidth="2.1" />
        </g>
      </g>
      <g data-part="cap" transform="translate(53 38) rotate(8)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-23 2 L-16 -5 L-9 1 L-1 -6 L7 1 L15 -5 L23 2 C22 -12 13 -23 0 -23 C-13 -23 -22 -12 -23 2Z" fill="#c9f0fb" />
        <g clipPath="url(#penguin-cap-clip)">
          <g fill="none" stroke="#3fb4d8" strokeWidth="3">
            <path d="M-24 -10 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0" />
            <path d="M-30 -2 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0" />
          </g>
          <g fill="#fff">
            <circle cx="-6" cy="-17" r="2.8" />
            <circle cx="4" cy="-18" r="1.8" />
            <circle cx="9" cy="-9" r="1.6" />
          </g>
        </g>
        <path d="M-23 2 L-16 -5 L-9 1 L-1 -6 L7 1 L15 -5 L23 2 C22 -12 13 -23 0 -23 C-13 -23 -22 -12 -23 2Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
      <g data-part="props" transform="translate(13.5 79) rotate(-11)" stroke="#4a3426" strokeWidth="2.56" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-5 -10 C-5 -13 -3 -14 -3 -16 C-3 -21 3 -21 3 -16 Q3 -14 5 -10Z" fill="#ffa62b" />
        <path d="M-5 -7 H5 Q7.5 -5 7.5 -1 V10 Q7.5 14 3.5 14 H-3.5 Q-7.5 14 -7.5 10 V-1 Q-7.5 -5 -5 -7Z" fill="#fff" />
        <path d="M-5.5 0 Q0 -2 5.5 0 V9.5 Q5.5 12 3 12 H-3 Q-5.5 12 -5.5 9.5Z" fill="#fff1c9" stroke="none" />
        <rect x="-8" y="-11.5" width="16" height="5.5" rx="2" fill="#7cc8ff" />
        <path d="M0 1 H5 M2 5 H5 M0 9 H5" stroke="#3fb4d8" strokeWidth="1.7" fill="none" />
      </g>
    </Svg>
  );
}

function BabyOctopus({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="octopus-cap-clip">
          <path d="M-23 2 L-16 -5 L-9 1 L-1 -6 L7 1 L15 -5 L23 2 C22 -12 13 -23 0 -23 C-13 -23 -22 -12 -23 2Z" />
        </clipPath>
      </defs>
      <g data-part="back" fill="#ff8fa8" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M39 65 C39 79 32 90 21 90 C12 90 7 84 9 77 C10 71 17 69 20 74 Q22 78 18 81 C24 83 27 77 27 68Z" />
        <path d="M61 65 C61 79 68 90 79 90 C88 90 93 84 91 77 C90 71 83 69 80 74 Q78 78 82 81 C76 83 73 77 73 68Z" />
        <g fill="#ffc2d1" stroke="none">
          <ellipse cx="16" cy="85" rx="2.1" ry="1.7" />
          <ellipse cx="23" cy="85.5" rx="2.1" ry="1.7" />
          <ellipse cx="84" cy="85" rx="2.1" ry="1.7" />
          <ellipse cx="77" cy="85.5" rx="2.1" ry="1.7" />
        </g>
      </g>
      <g data-part="body" fill="#ff8fa8" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M33 64 Q50 60 67 64 L68 78 Q68 85 60 86 H40 Q32 85 32 78Z" />
        <path d="M48 72 C49 84 47 96 37 96 C29 96 24 90 26 84 C28 78 35 78 36 83 Q37 86 34 88 Q39 89 38 74Z" />
        <path d="M52 72 C51 84 53 96 63 96 C71 96 76 90 74 84 C72 78 65 78 64 83 Q63 86 66 88 Q61 89 62 74Z" />
        <g fill="#ffc2d1" stroke="none">
          <ellipse cx="33" cy="91" rx="2.3" ry="1.7" />
          <ellipse cx="40" cy="91" rx="2.3" ry="1.7" />
          <ellipse cx="67" cy="91" rx="2.3" ry="1.7" />
          <ellipse cx="60" cy="91" rx="2.3" ry="1.7" />
        </g>
      </g>
      <g data-part="head">
        <path d="M17 55 C14 33 30 20 50 20 C70 20 86 33 83 55 C82 70 69 77 50 77 C31 77 18 70 17 55Z" fill="#ff8fa8" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
        <g fill="#ffc2d1">
          <circle cx="71" cy="39" r="4.2" />
          <circle cx="76" cy="46" r="2.4" />
          <circle cx="24" cy="53" r="2.3" />
        </g>
        <ellipse cx="26" cy="44" rx="3.8" ry="6.4" fill="rgba(255,255,255,0.6)" transform="rotate(-25 26 44)" />
        <ellipse cx="30" cy="63.5" rx="5.5" ry="3.8" fill="#ff5a7a" opacity="0.7" />
        <ellipse cx="70" cy="63.5" rx="5.5" ry="3.8" fill="#ff5a7a" opacity="0.7" />
      </g>
      <Face x={50} y={55.5} s={1} eyeGap={14} eyeScale={1.3} mood={mood} look={look} />
      <g data-part="cap" transform="translate(47 38) rotate(-9)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-23 2 L-16 -5 L-9 1 L-1 -6 L7 1 L15 -5 L23 2 C22 -12 13 -23 0 -23 C-13 -23 -22 -12 -23 2Z" fill="#c9f0fb" />
        <g clipPath="url(#octopus-cap-clip)">
          <g fill="none" stroke="#3fb4d8" strokeWidth="3">
            <path d="M-24 -10 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0" />
            <path d="M-30 -2 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0 q6 -8 12 0" />
          </g>
          <g fill="#fff">
            <circle cx="-7" cy="-16.5" r="2.6" />
            <circle cx="1" cy="-19" r="1.7" />
            <circle cx="8" cy="-16" r="2.1" />
            <circle cx="-15" cy="-8" r="1.5" />
          </g>
        </g>
        <path d="M-23 2 L-16 -5 L-9 1 L-1 -6 L7 1 L15 -5 L23 2 C22 -12 13 -23 0 -23 C-13 -23 -22 -12 -23 2Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="2.56" strokeLinejoin="round" strokeLinecap="round">
        <path d="M33 73 Q35 82 45 84 L48 79 Q40 77 38 71Z" fill="#fff6e6" />
        <circle cx="35" cy="72.5" r="3.8" fill="#ffd23f" />
        <circle cx="34" cy="71.5" r="1.2" fill="#fff" stroke="none" />
        <path d="M50 77 C45 74 39 74 38.5 80 C38 86 44 88 50 84 C56 88 62 86 61.5 80 C61 74 55 74 50 77Z" fill="#7cc8ff" />
        <circle cx="42.5" cy="80" r="1.6" fill="#fff" stroke="none" />
        <circle cx="57.5" cy="80" r="1.6" fill="#fff" stroke="none" />
        <circle cx="50" cy="89.5" r="5.5" fill="none" strokeWidth="5.6" />
        <circle cx="50" cy="89.5" r="5.5" fill="none" stroke="#ffd23f" strokeWidth="2.8" />
        <circle cx="50" cy="81.5" r="4.1" fill="#fff6e6" />
        <circle cx="50" cy="81.5" r="2" fill="#ff9ecf" stroke="none" />
      </g>
    </Svg>
  );
}

function BabyUnicorn({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="unicorn-cap-clip">
          <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M65 75 Q76 66 83 73 Q91 81 81 87 Q74 91 68 84 Q78 85 77 79 Q75 75 65 82Z" fill="#b89cff" />
        <path d="M73 74 Q84 72 83 81" fill="none" stroke="#ff9ecf" strokeWidth="3.5" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="79" rx="17.5" ry="14.5" fill="#fffafd" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="2.56" strokeLinejoin="round" strokeLinecap="round">
        <path d="M33 79 Q50 83 67 79 Q67 94 50 94 Q33 94 33 79Z" fill="#fff" />
        <path d="M35 80 Q50 84 65 80" fill="none" stroke="#8fd3ff" strokeWidth="3.5" />
        <path d="M50 91 Q43 87 46 84 Q48 83 50 85 Q52 83 54 84 Q57 87 50 91Z" fill="#ff9ecf" stroke="none" />
      </g>
      <g data-part="arms" stroke="#4a3426" strokeLinejoin="round" strokeLinecap="round">
        <g fill="#fffafd" strokeWidth="3.2">
          <path d="M35 68 Q25 68 24 77 Q23 84 30 84 Q38 83 39 73Z" />
          <path d="M65 68 Q75 68 76 77 Q77 84 70 84 Q62 83 61 73Z" />
          <g transform="rotate(-20 34 87)">
            <ellipse cx="34" cy="87" rx="9.4" ry="9.8" />
            <ellipse cx="34" cy="88" rx="6.3" ry="6.4" fill="#b89cff" stroke="none" />
            <path d="M30 85 Q34 82 38 85" fill="none" stroke="#fff" strokeWidth="1.8" opacity="0.7" />
          </g>
          <g transform="rotate(20 66 87)">
            <ellipse cx="66" cy="87" rx="9.4" ry="9.8" />
            <ellipse cx="66" cy="88" rx="6.3" ry="6.4" fill="#b89cff" stroke="none" />
            <path d="M62 85 Q66 82 70 85" fill="none" stroke="#fff" strokeWidth="1.8" opacity="0.7" />
          </g>
        </g>
      </g>
      <g data-part="head" strokeLinejoin="round" strokeLinecap="round">
        <g stroke="#4a3426" strokeWidth="3.2">
          <circle cx="75" cy="45" r="9" fill="#8fd3ff" />
          <circle cx="78" cy="55" r="7.5" fill="#b89cff" />
          <circle cx="75" cy="64" r="6.8" fill="#ff9ecf" />
          <path d="M24 43 Q15 33 20 20 Q23 17 42 33Z" fill="#fffafd" />
          <path d="M76 43 Q85 33 80 20 Q77 17 58 33Z" fill="#fffafd" />
        </g>
        <path d="M25 37 Q21 31 23 25 L35 34Z" fill="#ffc2d9" />
        <path d="M75 37 Q79 31 77 25 L65 34Z" fill="#ffc2d9" />
        <path d="M50 25 C68 25 80 37 81 52 C83 66 68 76 50 76 C32 76 17 66 19 52 C20 37 32 25 50 25Z" fill="#fffafd" stroke="#4a3426" strokeWidth="3.2" />
        <ellipse cx="26" cy="45" rx="3.8" ry="6" fill="rgba(255,255,255,0.6)" transform="rotate(-25 26 45)" />
        <ellipse cx="50" cy="64" rx="15.5" ry="9.5" fill="#ffd6e6" />
        <path d="M43 61 Q44.5 59.5 46 61 M54 61 Q55.5 59.5 57 61" fill="none" stroke="#4a3426" strokeWidth="1.8" opacity="0.65" />
      </g>
      <Face x={50} y={54} s={1} eyeGap={14} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(44 39) rotate(-9)">
          <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="#7c6ae6" />
          <g clipPath="url(#unicorn-cap-clip)">
            <g fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4">
              <path d="M-10 -17 L-8.2 -13 L-4 -12.5 L-7.2 -9.6 L-6.3 -5.5 L-10 -7.6 L-13.7 -5.5 L-12.8 -9.6 L-16 -12.5 L-11.8 -13Z" />
              <path d="M-1 -21 L0.1 -18.5 L2.8 -18.2 L0.8 -16.4 L1.3 -13.7 L-1 -15 L-3.3 -13.7 L-2.8 -16.4 L-4.8 -18.2 L-2.1 -18.5Z" />
            </g>
            <g fill="#fff">
              <circle cx="-17" cy="-6" r="1.5" />
              <circle cx="-2" cy="-7" r="1.7" />
              <circle cx="15" cy="-9" r="1.8" />
              <circle cx="12" cy="-15" r="1.2" />
            </g>
          </g>
          <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
        </g>
        <path d="M43.5 34 L48.8 9 Q50 5.5 51.2 9 L57 34 Q50 38 43.5 34Z" fill="#ffd23f" stroke="#4a3426" strokeWidth="2.56" />
        <path d="M46 28 L54 25 M47.5 20 L52.5 18" fill="none" stroke="#e8a51c" strokeWidth="2.1" />
        <path d="M45 36 Q47 31 54 33 Q59 28 65 32 Q70 34 69 40 Q63 38 60 42 Q53 44 50 39 Q46 40 45 36Z" fill="#ff9ecf" stroke="#4a3426" strokeWidth="2.56" />
        <path d="M56 35 Q60 34 62 37" fill="none" stroke="#fff" strokeWidth="1.7" opacity="0.7" />
      </g>
    </Svg>
  );
}

function BabyStar({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="star-cap-clip">
          <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" />
        </clipPath>
      </defs>
      <g data-part="body" strokeLinejoin="round" strokeLinecap="round">
        <path d="M50 21 C60 21 63 32 68 40 Q69 43 74 43 C85 43 92 46 91 53 C91 60 84 64 77 69 Q74 71 75 76 C78 87 77 94 69 95 C61 96 55 89 50 86 C45 89 39 96 31 95 C23 94 22 87 25 76 Q26 71 23 69 C16 64 9 60 9 53 C8 46 15 43 26 43 Q31 43 32 40 C37 32 40 21 50 21Z" fill="#ffd23f" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M17 56 Q20 61 26 63 M83 56 Q80 61 74 63" fill="none" stroke="#e8a51c" strokeWidth="2.5" opacity="0.65" />
        <path d="M38 78 Q50 83 62 78 Q55 86 50 84 Q45 86 38 78Z" fill="#ffe07a" />
      </g>
      <g data-part="head">
        <ellipse cx="29" cy="49" rx="3.8" ry="6.5" fill="rgba(255,255,255,0.6)" transform="rotate(34 29 49)" />
      </g>
      <Face x={50} y={58} s={1} eyeGap={13.5} eyeScale={1.3} mood={mood} look={look} />
      <g data-part="cap" transform="translate(52 37) rotate(10)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="#7c6ae6" />
        <g clipPath="url(#star-cap-clip)">
          <g fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4">
            <path d="M-7 -19 L-5 -14.5 L0 -14 L-3.7 -10.6 L-2.7 -5.8 L-7 -8.3 L-11.3 -5.8 L-10.3 -10.6 L-14 -14 L-9 -14.5Z" />
            <path d="M10 -13 L11.6 -9.5 L15.5 -9.1 L12.6 -6.5 L13.4 -2.7 L10 -4.6 L6.6 -2.7 L7.4 -6.5 L4.5 -9.1 L8.4 -9.5Z" />
          </g>
          <g fill="#fff">
            <circle cx="3" cy="-18" r="2" />
            <circle cx="10" cy="-15" r="1.4" />
            <circle cx="-17" cy="-7" r="1.7" />
            <circle cx="-1" cy="-7" r="1.4" />
            <circle cx="18" cy="-5" r="1.3" />
          </g>
        </g>
        <path d="M-22 2 L-15 -5 L-8 1 L0 -6 L7 1 L15 -5 L22 2 C21 -11 13 -23 0 -23 C-13 -23 -21 -11 -22 2Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="2.56" strokeLinejoin="round" strokeLinecap="round">
        <path d="M25 78 Q32 83 42 85 Q43 91 36 95 C28 99 20 92 22 85Z" fill="#ff9ecf" />
        <path d="M75 78 Q68 83 58 85 Q57 91 64 95 C72 99 80 92 78 85Z" fill="#ff9ecf" />
        <path d="M25 75 Q33 80 42 81 Q46 82 44 87 Q43 89 39 88 Q30 86 23 81 Q20 78 25 75Z" fill="#fff6e6" />
        <path d="M75 75 Q67 80 58 81 Q54 82 56 87 Q57 89 61 88 Q70 86 77 81 Q80 78 75 75Z" fill="#fff6e6" />
        <path d="M26 87 Q26 91 30 92 M74 87 Q74 91 70 92" fill="none" stroke="#fff" strokeWidth="1.8" opacity="0.75" />
      </g>
    </Svg>
  );
}

function BabyKitten({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="kitten-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M35 87 C21 97 8 87 11 76 C12 70 19 69 21 75 C22 81 26 82 34 77 Z" fill="#f8aa50" />
        <path d="M14 84 Q18 80 22 81" fill="none" stroke="#d9802c" strokeWidth="2.6" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="76" rx="25" ry="18" fill="#f8aa50" />
        <ellipse cx="50" cy="80" rx="16" ry="12" fill="#fff1d9" stroke="none" />
        <g transform="rotate(23 33 86)">
          <ellipse cx="33" cy="86" rx="10" ry="10.5" fill="#fff1d9" />
          <ellipse cx="33" cy="88" rx="5" ry="4" fill="#ff9ecf" stroke="none" />
          <path d="M29 82 L29 83 M34 81 L34 82 M38 83 L38 84" stroke="#ff9ecf" strokeWidth="2.6" />
        </g>
        <g transform="rotate(-23 64 86)">
          <ellipse cx="64" cy="86" rx="10" ry="10.5" fill="#fff1d9" />
          <ellipse cx="64" cy="88" rx="5" ry="4" fill="#ff9ecf" stroke="none" />
          <path d="M60 82 L60 83 M65 81 L65 82 M69 83 L69 84" stroke="#ff9ecf" strokeWidth="2.6" />
        </g>
      </g>
      <g data-part="arms" fill="#f8aa50" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 65 Q19 73 26 80 Q32 85 37 79 Q40 75 36 69 Z" />
        <path d="M72 65 Q82 68 80 78 C78 85 68 83 65 76 L64 69 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M18 43 Q15 27 19 19 Q23 15 39 29 L62 29 Q77 15 81 19 Q85 27 82 43 Z" fill="#f8aa50" />
        <path d="M22 36 Q20 27 22 24 Q27 26 33 32 Z M78 36 Q80 27 78 24 Q73 26 67 32 Z" fill="#ff9ecf" stroke="none" />
        <path d="M17 48 C18 34 29 24 43 24 Q40 19 35 19 Q43 15 50 23 C68 22 82 33 83 48 Q89 51 85 57 Q90 62 82 65 C76 72 65 75 50 75 C35 75 24 72 18 65 Q10 62 15 57 Q11 51 17 48 Z" fill="#f8aa50" />
        <path d="M27 62 Q32 54 42 55 Q50 51 58 55 Q68 54 73 62 C69 71 59 73 50 73 C41 73 31 71 27 62 Z" fill="#fff1d9" stroke="none" />
        <path d="M19 48 L25 50 M18 54 L24 55 M81 48 L75 50 M82 54 L76 55 M42 33 L44 40 M51 34 L51 41 M60 33 L58 40" fill="none" stroke="#d9802c" strokeWidth="2.6" />
        <path d="M46 57 Q50 55 54 57 L50 61 Z" fill="#ff8fab" stroke="none" />
        <path d="M29 62 L15 60 M29 65 L15 67 M71 62 L85 60 M71 65 L85 67" fill="none" strokeWidth="1.6" opacity="0.6" />
        <ellipse cx="26" cy="41" rx="4.5" ry="7" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 41)" />
      </g>
      <Face x={50} y={52} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(53 14) rotate(8)">
        <g clipPath="url(#kitten-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#fff6e6" />
          <circle cx="-12" cy="11" r="5.5" fill="#8fd16a" />
          <circle cx="4" cy="7" r="4.5" fill="#ff9ecf" />
          <circle cx="15" cy="18" r="6" fill="#ffd23f" />
          <circle cx="-3" cy="20" r="4" fill="#7cc8ff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 91 Q84 96 90 92 Q94 89 96 93" fill="none" stroke="#df6698" />
        <circle cx="80" cy="82" r="11" fill="#ff9ecf" />
        <path d="M73 75 Q83 76 88 86 M77 72 Q87 75 90 81 M70 82 Q80 83 84 92 M72 88 Q79 83 83 75" fill="none" stroke="#df6698" strokeWidth="1.8" />
        <path d="M73 74 Q76 72 79 73" fill="none" stroke="#fff" strokeWidth="2.2" />
        <path d="M66 73 Q71 70 75 74 Q78 78 74 81 Q68 83 65 78" fill="#f8aa50" />
      </g>
    </Svg>
  );
}

function BabyPiglet({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="piglet-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" fill="none" stroke="#4a3426" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 80 C87 88 93 75 85 71 C77 67 76 79 84 78 Q93 77 93 68" />
        <path d="M70 80 C87 88 93 75 85 71 C77 67 76 79 84 78 Q93 77 93 68" stroke="#ffbecb" strokeWidth="2.6" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="76" rx="26" ry="18.5" fill="#ffbecb" />
        <ellipse cx="50" cy="81" rx="17" ry="12" fill="#ffe4e9" stroke="none" />
        <g transform="rotate(24 29 86)">
          <ellipse cx="29" cy="86" rx="10" ry="10.5" fill="#ffbecb" />
          <path d="M21 88 Q24 82 29 86 Q34 82 37 88 Q36 95 29 95 Q22 95 21 88 Z" fill="#f1879c" stroke="none" />
          <path d="M29 86 L29 90" fill="none" strokeWidth="2" />
        </g>
        <g transform="rotate(-24 71 86)">
          <ellipse cx="71" cy="86" rx="10" ry="10.5" fill="#ffbecb" />
          <path d="M63 88 Q66 82 71 86 Q76 82 79 88 Q78 95 71 95 Q64 95 63 88 Z" fill="#f1879c" stroke="none" />
          <path d="M71 86 L71 90" fill="none" strokeWidth="2" />
        </g>
      </g>
      <g data-part="arms" fill="#ffbecb" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M29 65 C21 70 24 80 34 84 Q40 87 44 81 L40 69 Z" />
        <path d="M71 65 C79 70 76 80 66 84 Q60 87 56 81 L60 69 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M37 29 C29 21 15 18 12 25 Q9 34 20 43 L34 38 Z M63 29 C71 21 85 18 88 25 Q91 34 80 43 L66 38 Z" fill="#ffbecb" />
        <path d="M29 30 Q21 24 16 27 Q15 33 22 38 Z M71 30 Q79 24 84 27 Q85 33 78 38 Z" fill="#f1879c" stroke="none" />
        <path d="M16 50 C16 32 31 22 50 22 C69 22 84 32 84 50 C87 66 72 74 50 74 C28 74 13 66 16 50 Z" fill="#ffbecb" />
        <ellipse cx="50" cy="57" rx="8.5" ry="5.2" fill="#f1879c" strokeWidth="256e-2" />
        <ellipse cx="46.5" cy="57" rx="1.5" ry="2.3" fill="#4a3426" stroke="none" />
        <ellipse cx="53.5" cy="57" rx="1.5" ry="2.3" fill="#4a3426" stroke="none" />
        <ellipse cx="26" cy="40" rx="5" ry="7" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 40)" />
      </g>
      <Face x={50} y={52} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(47 14) rotate(-8)">
        <g clipPath="url(#piglet-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#fff6e6" />
          <circle cx="-14" cy="17" r="6" fill="#ffd23f" />
          <circle cx="-5" cy="6" r="4.5" fill="#8fd16a" />
          <circle cx="10" cy="11" r="5.5" fill="#ff9ecf" />
          <circle cx="0" cy="20" r="4" fill="#7cc8ff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 81 C36 75 40 70 46 71 C51 71 53 76 51 79 Q58 82 64 76 Q68 90 54 92 L46 92 Q36 92 37 84 Z" fill="#ffd23f" />
        <path d="M40 76 L35 78 Q35 81 41 81 Z" fill="#ffa62b" />
        <circle cx="44" cy="75" r="1.5" fill="#4a3426" stroke="none" />
        <path d="M48 83 Q53 87 59 83 Q55 90 49 88" fill="#ffa62b" stroke="none" />
        <path d="M31 77 Q35 75 40 79 Q44 83 40 86 Q35 89 30 84 M69 77 Q65 75 60 79 Q56 83 60 86 Q65 89 70 84" fill="#ffbecb" />
      </g>
    </Svg>
  );
}

function BabyHedgehog({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="hedgehog-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M23 77 Q12 76 14 68 Q5 66 12 59 Q2 52 13 49 Q5 38 18 39 Q12 26 26 32 Q24 19 37 27 Q41 17 50 25 Q59 17 63 27 Q76 19 74 32 Q88 26 82 39 Q95 38 87 49 Q98 52 88 59 Q95 66 86 68 Q88 76 77 77 L67 86 L33 86 Z" fill="#90603e" />
        <path d="M18 48 L23 50 M82 48 L77 50 M16 61 L22 60 M84 61 L78 60" fill="none" stroke="#c18a58" strokeWidth="2.4" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="76" rx="25" ry="18.5" fill="#dcae7c" />
        <ellipse cx="50" cy="80" rx="16" ry="12.5" fill="#fff1d9" stroke="none" />
        <g transform="rotate(22 32 86)">
          <ellipse cx="32" cy="86" rx="10" ry="10.5" fill="#e8bd8e" />
          <ellipse cx="32" cy="88" rx="5.5" ry="4.5" fill="#c18a58" stroke="none" />
          <path d="M28 82 L28 83 M32 81 L32 82 M36 82 L36 83" strokeWidth="1.8" />
        </g>
        <g transform="rotate(-22 68 86)">
          <ellipse cx="68" cy="86" rx="10" ry="10.5" fill="#e8bd8e" />
          <ellipse cx="68" cy="88" rx="5.5" ry="4.5" fill="#c18a58" stroke="none" />
          <path d="M64 82 L64 83 M68 81 L68 82 M72 82 L72 83" strokeWidth="1.8" />
        </g>
      </g>
      <g data-part="arms" fill="#e8bd8e" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M29 66 Q20 72 26 80 Q34 86 39 79 Q41 75 36 70 Z" />
        <path d="M68 67 Q77 67 78 76 Q78 84 70 84 Q62 82 63 74 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <circle cx="25" cy="39" r="7" fill="#dcae7c" />
        <circle cx="75" cy="39" r="7" fill="#dcae7c" />
        <circle cx="25" cy="39" r="3.5" fill="#ff9ecf" stroke="none" />
        <circle cx="75" cy="39" r="3.5" fill="#ff9ecf" stroke="none" />
        <path d="M18 51 C18 32 33 23 50 23 C67 23 82 32 82 51 C84 66 69 75 50 75 C31 75 16 66 18 51 Z" fill="#90603e" />
        <path d="M20 54 Q21 40 33 38 Q43 36 50 43 Q57 36 67 38 Q79 40 80 54 C81 66 67 73 50 73 C33 73 19 66 20 54 Z" fill="#f2d3ac" stroke="none" />
        <ellipse cx="50" cy="61" rx="12" ry="9.5" fill="#fff1d9" stroke="none" />
        <ellipse cx="50" cy="58" rx="4.8" ry="3.8" fill="#4a3426" stroke="none" />
        <ellipse cx="48.5" cy="56.7" rx="1.7" ry="1" fill="#fff" stroke="none" opacity="0.7" />
        <ellipse cx="27" cy="43" rx="4.2" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 27 43)" />
      </g>
      <Face x={50} y={52} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(53 14) rotate(8)">
        <g clipPath="url(#hedgehog-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#fff6e6" />
          <circle cx="-13" cy="12" r="5.5" fill="#7cc8ff" />
          <circle cx="1" cy="6" r="4.5" fill="#ffd23f" />
          <circle cx="14" cy="15" r="6" fill="#8fd16a" />
          <circle cx="-3" cy="20" r="4.5" fill="#ff9ecf" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinejoin="round" strokeLinecap="round">
        <g transform="rotate(27 82 68)">
          <rect x="79.5" y="74" width="5" height="16" rx="2.5" fill="#ffd23f" />
          <path d="M82 58 A10 10 0 1 0 82 78 A10 10 0 1 0 82 58 M82 63 A5 5 0 1 1 82 73 A5 5 0 1 1 82 63 Z" fill="#ffd23f" fillRule="evenodd" />
          <path d="M75 66 Q76 62 80 61" stroke="#fff" strokeWidth="2" fill="none" />
          <circle cx="87" cy="61.5" r="3.2" fill="#ff9ecf" strokeWidth="1.8" />
        </g>
        <path d="M68 77 Q72 74 76 78 Q80 82 75 85 Q70 87 67 83" fill="#e8bd8e" />
      </g>
    </Svg>
  );
}

function BabyFox({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="fox-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M59 85 C73 82 76 69 86 67 Q93 65 95 55 C100 72 95 91 78 94 Q67 96 59 90 Z" fill="#f47c29" />
        <path d="M82 69 Q92 65 95 55 Q99 69 93 80 L89 76 L85 79 L85 73 L80 74 Z" fill="#fff6e6" stroke="none" />
        <path d="M82 69 Q93 65 95 55 Q99 69 93 80" fill="none" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="50" cy="77" rx="25" ry="18" fill="#f47c29" />
        <ellipse cx="50" cy="80" rx="15" ry="12" fill="#fff6e6" stroke="none" />
      </g>
      <g data-part="arms" fill="#f47c29" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 65 Q19 70 24 79 Q29 85 38 77 L38 68 Z" />
        <path d="M72 65 Q81 70 76 79 Q71 85 62 77 L62 68 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 46 C11 37 12 18 17 15 Q22 11 40 30 L60 30 Q78 11 83 15 C88 18 89 37 84 46 Z" fill="#f47c29" />
        <path d="M20 39 Q16 28 19 21 Q25 23 34 34 Z M80 39 Q84 28 81 21 Q75 23 66 34 Z" fill="#fff1c9" stroke="none" />
        <path d="M16 50 C16 33 31 23 50 23 C69 23 84 33 84 50 L87 56 L82 57 Q88 62 80 65 Q69 75 50 75 Q31 75 20 65 Q12 62 18 57 L13 56 Z" fill="#f47c29" />
        <path d="M17 53 Q32 53 43 61 Q50 55 57 61 Q68 53 83 53 L85 55 L79 57 Q85 62 78 64 Q67 73 50 73 Q33 73 22 64 Q15 62 21 57 L15 55 Z" fill="#fff6e6" stroke="none" />
        <path d="M39 60 Q50 50 61 60 Q61 69 50 71 Q39 69 39 60 Z" fill="#fff6e6" stroke="none" />
        <path d="M45 57 Q50 54 55 57 Q55 61 50 62 Q45 61 45 57 Z" fill="#4a3426" stroke="none" />
        <ellipse cx="26" cy="40" rx="4.5" ry="7.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 40)" />
      </g>
      <Face x={50} y={52} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(47 15) rotate(-7)">
        <g clipPath="url(#fox-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#fff6e6" />
          <circle cx="-14" cy="15" r="5.5" fill="#ff9ecf" />
          <circle cx="-4" cy="6" r="4.5" fill="#7cc8ff" />
          <circle cx="11" cy="10" r="5" fill="#8fd16a" />
          <circle cx="2" cy="21" r="5.5" fill="#ffd23f" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M24 71 Q28 69 36 74 Q50 79 64 74 Q72 69 76 71 Q82 80 73 89 Q67 96 50 96 Q33 96 27 89 Q18 80 24 71 Z" fill="#8fd3ff" />
        <path d="M26 75 Q44 78 66 92 Q51 97 38 93 Q26 89 24 79 Z" fill="#c9f0fb" stroke="none" />
        <path d="M24 73 Q41 78 59 92 M76 73 Q58 79 49 85" fill="none" stroke="#4f8fe0" strokeWidth="2.4" />
        <path d="M28 69 Q35 67 41 73 Q44 78 38 80 Q32 81 28 76 Z M72 69 Q65 67 59 73 Q56 78 62 80 Q68 81 72 76 Z" fill="#f47c29" strokeWidth="256e-2" />
        <path d="M32 74 L34 76 M68 74 L66 76" fill="none" strokeWidth="1.6" />
        <path d="M33 84 Q37 88 43 89" fill="none" stroke="#fff" strokeWidth="2.4" />
      </g>
    </Svg>
  );
}

function BabyTurtle({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="turtle-cap-clip">
          <path d="M-20 23 L-14 17 L-7 22 L0 16 L7 22 L14 17 L20 23 C19 11 12 0 0 0 C-12 0-19 11-20 23 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M14 77 C14 57 28 45 50 45 C72 45 86 57 86 77 Q86 88 76 89 L24 89 Q14 88 14 77 Z" fill="#4caf50" />
        <path d="M17 68 L28 70 L34 59 M28 70 L24 81 M83 68 L72 70 L66 59 M72 70 L76 81" fill="none" stroke="#2d843c" strokeWidth="2.5" />
        <path d="M15 78 Q50 84 85 78 L85 84 Q50 91 15 84 Z" fill="#8fd16a" strokeWidth="256e-2" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="75" rx="23" ry="19" fill="#8fd16a" />
        <ellipse cx="50" cy="78" rx="16" ry="14" fill="#fff1c9" strokeWidth="256e-2" />
        <path d="M37 76 Q50 80 63 76 M38 83 Q50 87 62 83" fill="none" stroke="#e8a51c" strokeWidth="1.8" opacity="0.6" />
        <g transform="rotate(27 30 87)">
          <ellipse cx="30" cy="87" rx="11" ry="8.5" fill="#8fd16a" />
          <ellipse cx="30" cy="88" rx="6.5" ry="4.5" fill="#bde88f" stroke="none" />
        </g>
        <g transform="rotate(-27 70 87)">
          <ellipse cx="70" cy="87" rx="11" ry="8.5" fill="#8fd16a" />
          <ellipse cx="70" cy="88" rx="6.5" ry="4.5" fill="#bde88f" stroke="none" />
        </g>
      </g>
      <g data-part="arms" fill="#8fd16a" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M30 62 C21 60 10 67 10 77 Q10 84 18 82 Q31 79 36 68 Z" />
        <path d="M68 62 C77 61 85 67 85 74 Q85 81 77 81 Q66 76 64 68 Z" />
        <path d="M15 76 Q20 71 24 71 M77 71 L81 74" fill="none" stroke="#4caf50" strokeWidth="2" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M22 48 C22 32 34 24 50 24 C66 24 78 32 78 48 C80 62 68 70 50 70 C32 70 20 62 22 48 Z" fill="#8fd16a" />
        <path d="M25 56 Q50 48 75 56 Q70 68 50 68 Q30 68 25 56 Z" fill="#bde88f" stroke="none" />
        <ellipse cx="30" cy="37" rx="4" ry="6" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 30 37)" />
        <path d="M47 53 L47 54 M53 53 L53 54" fill="none" strokeWidth="1.8" opacity="0.6" />
      </g>
      <Face x={50} y={49} s={1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(47 16) rotate(-8)">
        <g clipPath="url(#turtle-cap-clip)">
          <rect x="-21" y="-1" width="42" height="26" fill="#c9f0fb" />
          <path d="M-25 11 Q-20 3-15 11 Q-10 3-5 11 Q0 3 5 11 Q10 3 15 11 Q20 3 25 11 M-25 20 Q-20 12-15 20 Q-10 12-5 20 Q0 12 5 20 Q10 12 15 20 Q20 12 25 20" fill="none" stroke="#3fb4d8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-5" cy="4" r="2.5" fill="#fff" />
          <circle cx="8" cy="5" r="1.8" fill="#fff" />
          <circle cx="-13" cy="13" r="1.6" fill="#fff" />
        </g>
        <path d="M-20 23 L-14 17 L-7 22 L0 16 L7 22 L14 17 L20 23 C19 11 12 0 0 0 C-12 0-19 11-20 23 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M76 80 L84 57 Q85 54 88 56 L89 58 L81 81 Q78 84 76 80 Z" fill="#ffd23f" />
        <circle cx="88" cy="49" r="8" fill="#c9f0fb" />
        <circle cx="88" cy="49" r="5.5" fill="#8fd3ff" stroke="none" />
        <path d="M84 49 Q84 45 88 45" fill="none" stroke="#fff" strokeWidth="2.4" />
        <circle cx="91" cy="52" r="1.3" fill="#fff" stroke="none" />
        <path d="M74 70 Q80 69 83 74 Q85 78 80 80 Q75 82 72 77" fill="#8fd16a" />
      </g>
    </Svg>
  );
}

function BabyDolphin({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="dolphin-cap-clip">
          <path d="M-22 25 L-15 18 L-8 24 L0 17 L8 24 L15 18 L22 25 C21 12 13 0 0 0 C-13 0-21 12-22 25 Z" />
        </clipPath>
        <clipPath id="dolphin-ball-clip">
          <circle cx="18" cy="82" r="13" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="#79bbed">
        <path d="M48 36 Q59 18 77 20 Q68 27 71 43 Z" />
        <path d="M53 83 Q74 87 80 69 C74 61 78 53 84 48 Q89 56 88 63 Q96 61 97 54 C100 69 95 77 86 78 Q81 96 56 94 Z" />
        <path d="M84 69 Q89 69 92 67" fill="none" stroke="#4f8fe0" strokeWidth="2.3" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M21 53 C20 36 34 25 48 25 C67 25 79 42 78 64 C78 83 68 95 49 95 C30 95 18 82 21 53 Z" fill="#79bbed" />
        <path d="M25 67 Q46 59 68 72 Q74 78 68 86 Q62 93 49 93 Q30 93 25 67 Z" fill="#e5f5ff" stroke="none" />
      </g>
      <g data-part="arms" fill="#79bbed" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 63 Q15 63 12 74 Q14 79 24 76 L33 70 Z" />
        <path d="M63 64 Q78 64 83 78 Q86 85 78 85 Q67 84 59 74" />
        <path d="M69 73 Q73 73 77 79" fill="none" stroke="#4f8fe0" strokeWidth="2" opacity="0.6" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M76 63 C78 42 65 24 45 24 C27 24 15 35 14 52 Q5 52 4 59 Q3 66 15 67 Q28 77 45 76 Q63 76 72 67" fill="#79bbed" />
        <path d="M6 60 Q21 58 31 61 Q49 67 69 61 Q67 70 52 73 Q32 78 16 65 Q7 65 6 60 Z" fill="#e5f5ff" stroke="none" />
        <path d="M15 53 Q20 53 23 55" fill="none" stroke="#4f8fe0" strokeWidth="2.2" />
        <ellipse cx="24" cy="40" rx="4.5" ry="7.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-30 24 40)" />
      </g>
      <Face x={42} y={52} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(40 14) rotate(-9)">
        <g clipPath="url(#dolphin-cap-clip)">
          <rect x="-23" y="-1" width="46" height="28" fill="#c9f0fb" />
          <path d="M-30 12 Q-24 3-18 12 Q-12 3-6 12 Q0 3 6 12 Q12 3 18 12 Q24 3 30 12 M-30 22 Q-24 13-18 22 Q-12 13-6 22 Q0 13 6 22 Q12 13 18 22 Q24 13 30 22" fill="none" stroke="#3fb4d8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-6" cy="4" r="2.6" fill="#fff" />
          <circle cx="8" cy="5" r="2" fill="#fff" />
          <circle cx="0" cy="14" r="1.8" fill="#fff" />
        </g>
        <path d="M-22 25 L-15 18 L-8 24 L0 17 L8 24 L15 18 L22 25 C21 12 13 0 0 0 C-13 0-21 12-22 25 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" strokeLinecap="round" strokeLinejoin="round">
        <g clipPath="url(#dolphin-ball-clip)">
          <circle cx="18" cy="82" r="13" fill="#ffd23f" />
          <path d="M15 79 Q6 77 6 69 L19 65 Q15 73 15 79 Q25 68 33 77 L33 88 Q26 78 15 79 Q20 89 15 98 L4 91 Q12 89 15 79 Z" fill="#ff5a7a" />
          <path d="M15 79 Q20 82 31 82 L28 88 Q20 86 15 79 Z" fill="#fff" />
        </g>
        <circle cx="18" cy="82" r="13" fill="none" stroke="#4a3426" strokeWidth="256e-2" />
        <circle cx="15" cy="79" r="3" fill="#fff" />
        <path d="M10 75 Q12 72 16 72" fill="none" stroke="#fff" strokeWidth="2" />
      </g>
    </Svg>
  );
}

function BabyCrab({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="crab-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" fill="#ff684f" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 64 Q14 59 8 70 Q5 77 12 79 Q18 79 29 72 Z M74 64 Q86 59 92 70 Q95 77 88 79 Q82 79 71 72 Z" />
        <path d="M27 71 Q10 73 13 84 Q15 90 22 87 L35 78 Z M73 71 Q90 73 87 84 Q85 90 78 87 L65 78 Z" />
        <path d="M34 76 Q22 82 24 91 Q27 98 36 93 L43 82 Z M66 76 Q78 82 76 91 Q73 98 64 93 L57 82 Z" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="68" rx="32" ry="21" fill="#ff684f" />
        <ellipse cx="50" cy="74" rx="23" ry="13" fill="#ff987a" stroke="none" />
      </g>
      <g data-part="arms" fill="#ff684f" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M29 66 Q20 67 13 56 L8 53 Q8 68 25 74 Z M71 66 Q80 67 87 56 L92 53 Q92 68 75 74 Z" />
        <path d="M14 59 C2 57 1 43 9 37 L14 46 L21 39 Q29 52 18 58 Z" />
        <path d="M86 59 C98 57 99 43 91 37 L86 46 L79 39 Q71 52 82 58 Z" />
        <path d="M8 46 Q6 50 10 53 M92 46 Q94 50 90 53" fill="none" stroke="#ffb3a2" strokeWidth="2.5" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 55 C18 36 31 25 50 25 C69 25 82 36 82 55 C85 71 70 79 50 79 C30 79 15 71 18 55 Z" fill="#ff684f" />
        <path d="M23 64 Q50 73 77 64 Q71 77 50 77 Q29 77 23 64 Z" fill="#ff987a" stroke="none" />
        <ellipse cx="27" cy="43" rx="4.5" ry="7" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 27 43)" />
        <circle cx="73" cy="43" r="2.5" fill="#ffb3a2" stroke="none" />
        <circle cx="77" cy="49" r="1.5" fill="#ffb3a2" stroke="none" />
      </g>
      <Face x={50} y={54} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(53 15) rotate(8)">
        <g clipPath="url(#crab-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#c9f0fb" />
          <path d="M-30 12 Q-24 3-18 12 Q-12 3-6 12 Q0 3 6 12 Q12 3 18 12 Q24 3 30 12 M-30 22 Q-24 13-18 22 Q-12 13-6 22 Q0 13 6 22 Q12 13 18 22 Q24 13 30 22" fill="none" stroke="#3fb4d8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-7" cy="5" r="2.5" fill="#fff" />
          <circle cx="8" cy="4" r="1.8" fill="#fff" />
          <circle cx="-12" cy="15" r="1.8" fill="#fff" />
          <circle cx="10" cy="14" r="2.2" fill="#fff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M31 71 Q34 69 38 72 Q50 79 62 72 Q66 69 69 71 L66 85 Q66 91 60 91 Q56 98 50 94 Q44 98 40 91 Q34 91 34 85 Z" fill="#fff" />
        <path d="M36 76 Q50 84 64 76" fill="none" stroke="#7cc8ff" strokeWidth="3" />
        <path d="M44 85 Q47 81 51 84 Q55 82 58 85 Q54 90 50 89 Q46 90 44 85 Z" fill="#7cc8ff" stroke="none" />
        <circle cx="54" cy="85.5" r="0.9" fill="#4a3426" stroke="none" />
      </g>
    </Svg>
  );
}

function BabyOtter({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="otter-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M47 87 Q26 98 12 84 Q4 75 8 69 Q11 67 15 72 Q21 81 35 78 Z" fill="#96633e" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M27 61 Q17 74 25 86 Q33 96 50 95 Q67 96 75 86 Q83 74 73 61 Z" fill="#96633e" />
        <ellipse cx="50" cy="78" rx="19" ry="15.5" fill="#f8e1c1" stroke="none" />
        <g transform="rotate(25 31 85)">
          <ellipse cx="31" cy="85" rx="11" ry="11.5" fill="#96633e" />
          <ellipse cx="31" cy="87" rx="6" ry="5" fill="#f8e1c1" stroke="none" />
          <circle cx="26" cy="81" r="1.6" fill="#f8e1c1" stroke="none" />
          <circle cx="31" cy="79.5" r="1.6" fill="#f8e1c1" stroke="none" />
          <circle cx="36" cy="81" r="1.6" fill="#f8e1c1" stroke="none" />
        </g>
        <g transform="rotate(-25 69 85)">
          <ellipse cx="69" cy="85" rx="11" ry="11.5" fill="#96633e" />
          <ellipse cx="69" cy="87" rx="6" ry="5" fill="#f8e1c1" stroke="none" />
          <circle cx="64" cy="81" r="1.6" fill="#f8e1c1" stroke="none" />
          <circle cx="69" cy="79.5" r="1.6" fill="#f8e1c1" stroke="none" />
          <circle cx="74" cy="81" r="1.6" fill="#f8e1c1" stroke="none" />
        </g>
      </g>
      <g data-part="arms" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="#96633e">
        <path d="M25 62 Q18 69 28 76 Q37 83 43 76 Q46 71 37 67 Z" />
        <path d="M75 62 Q83 68 76 77 Q70 83 63 77 Q59 70 66 66 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="23" cy="33" r="9" fill="#96633e" />
        <circle cx="77" cy="33" r="9" fill="#96633e" />
        <circle cx="23" cy="33" r="4.5" fill="#66422c" stroke="none" />
        <circle cx="77" cy="33" r="4.5" fill="#66422c" stroke="none" />
        <path d="M16 47 C16 30 31 21 50 21 C69 21 84 30 84 47 C87 63 72 73 50 73 C28 73 13 63 16 47 Z" fill="#96633e" />
        <path d="M18 52 Q21 39 34 39 Q42 39 50 43 Q58 39 66 39 Q79 39 82 52 Q83 69 50 71 Q17 69 18 52 Z" fill="#f8e1c1" stroke="none" />
        <path d="M36 60 Q37 54 44 54 Q50 51 56 54 Q63 54 64 60 Q62 69 50 69 Q38 69 36 60 Z" fill="#fff6e6" stroke="none" />
        <ellipse cx="50" cy="56" rx="4.8" ry="3.5" fill="#4a3426" stroke="none" />
        <path d="M28 59 L14 57 M28 62 L14 64 M72 59 L86 57 M72 62 L86 64" fill="none" strokeWidth="1.6" opacity="0.6" />
        <ellipse cx="27" cy="36" rx="4.5" ry="7.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 27 36)" />
      </g>
      <Face x={50} y={50} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(46 12) rotate(-9)">
        <g clipPath="url(#otter-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#c9f0fb" />
          <path d="M-30 12 Q-24 3-18 12 Q-12 3-6 12 Q0 3 6 12 Q12 3 18 12 Q24 3 30 12 M-30 22 Q-24 13-18 22 Q-12 13-6 22 Q0 13 6 22 Q12 13 18 22 Q24 13 30 22" fill="none" stroke="#3fb4d8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-7" cy="5" r="2.5" fill="#fff" />
          <circle cx="7" cy="4" r="1.8" fill="#fff" />
          <circle cx="12" cy="14" r="2.2" fill="#fff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinecap="round" strokeLinejoin="round">
        <g transform="rotate(28 79 68)">
          <rect x="76" y="70" width="6" height="17" rx="3" fill="#ffd23f" />
          <path d="M76 74 Q65 69 68 63 Q69 59 73 60 Q74 55 79 56 Q84 55 85 60 Q90 59 91 64 Q93 69 82 74 Z" fill="#ff9ecf" />
          <path d="M73 62 L77 70 M79 59 L79 70 M85 62 L81 70" fill="none" stroke="#df6698" strokeWidth="1.8" />
          <path d="M71 64 Q71 62 73 62" fill="none" stroke="#fff" strokeWidth="2" />
          <rect x="74.5" y="72" width="9" height="4.5" rx="2" fill="#ff9ecf" strokeWidth="1.8" />
        </g>
        <path d="M65 72 Q71 69 75 74 Q79 79 73 82 Q67 84 64 79" fill="#96633e" />
      </g>
    </Svg>
  );
}

function BabyDragon({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="dragon-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M61 84 Q79 92 83 82 Q84 78 82 74 Q91 75 95 68 Q99 85 86 91 Q75 98 62 92 Z" fill="#b58cf2" />
        <path d="M81 75 L85 68 L89 75" fill="#ff9ecf" strokeWidth="256e-2" />
        <path d="M30 66 C21 51 6 57 4 72 Q12 68 17 76 Q21 69 29 78 Z M70 66 C79 51 94 57 96 72 Q88 68 83 76 Q79 69 71 78 Z" fill="#ff9ecf" />
        <path d="M17 75 Q17 66 24 64 M83 75 Q83 66 76 64" fill="none" stroke="#df6698" strokeWidth="2" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="76" rx="25" ry="18.5" fill="#b58cf2" />
        <ellipse cx="50" cy="79" rx="16" ry="13" fill="#eee4ff" stroke="none" />
        <path d="M38 80 Q50 84 62 80 M41 87 Q50 90 59 87" fill="none" stroke="#b58cf2" strokeWidth="2" />
        <g transform="rotate(24 31 86)">
          <ellipse cx="31" cy="86" rx="10.5" ry="10" fill="#b58cf2" />
          <ellipse cx="31" cy="88" rx="6" ry="4.5" fill="#eee4ff" stroke="none" />
          <path d="M26 81 L28 83 M31 80 L32 82 M36 81 L36 83" fill="none" stroke="#fff1c9" strokeWidth="2.4" />
        </g>
        <g transform="rotate(-24 69 86)">
          <ellipse cx="69" cy="86" rx="10.5" ry="10" fill="#b58cf2" />
          <ellipse cx="69" cy="88" rx="6" ry="4.5" fill="#eee4ff" stroke="none" />
          <path d="M64 81 L66 83 M69 80 L70 82 M74 81 L74 83" fill="none" stroke="#fff1c9" strokeWidth="2.4" />
        </g>
      </g>
      <g data-part="arms" fill="#b58cf2" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 65 Q21 72 28 81 Q35 86 43 79 L39 68 Z" />
        <path d="M72 65 Q79 72 72 81 Q65 86 57 79 L61 68 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M24 38 Q16 27 18 16 Q19 12 23 16 Q31 22 36 32 Z M76 38 Q84 27 82 16 Q81 12 77 16 Q69 22 64 32 Z" fill="#fff1c9" strokeWidth="256e-2" />
        <path d="M20 24 L27 21 M80 24 L73 21" fill="none" stroke="#e8a51c" strokeWidth="1.8" />
        <path d="M16 49 C16 32 31 22 50 22 C69 22 84 32 84 49 C87 65 72 74 50 74 C28 74 13 65 16 49 Z" fill="#b58cf2" />
        <circle cx="25" cy="47" r="3.2" fill="#9271d5" stroke="none" />
        <circle cx="75" cy="47" r="3.2" fill="#9271d5" stroke="none" />
        <circle cx="71" cy="39" r="2.5" fill="#9271d5" stroke="none" />
        <path d="M36 62 Q36 55 43 55 Q50 51 57 55 Q64 55 64 62 Q61 71 50 71 Q39 71 36 62 Z" fill="#d9bfff" stroke="none" />
        <path d="M46 57 L46 58 M54 57 L54 58" fill="none" strokeWidth="2" opacity="0.6" />
        <ellipse cx="27" cy="38" rx="4.7" ry="7" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 27 38)" />
      </g>
      <Face x={50} y={51} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(53 13) rotate(8)">
        <g clipPath="url(#dragon-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#7c6ae6" />
          <g fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M-8 4 L-5.9 9 L-0.5 9.5 L-4.6 13 L-3.2 18.2 L-8 15.4 L-12.8 18.2 L-11.4 13 L-15.5 9.5 L-10.1 9 Z" />
            <path d="M10 9 L11.7 13 L16 13.5 L12.8 16.4 L13.7 20.5 L10 18.3 L6.3 20.5 L7.2 16.4 L4 13.5 L8.3 13 Z" />
          </g>
          <circle cx="5" cy="5" r="2.1" fill="#fff" />
          <circle cx="-18" cy="17" r="1.5" fill="#fff" />
          <circle cx="0" cy="16" r="1.3" fill="#fff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M48 72 Q50 68 52 72 L55 78 L62 79 Q66 80 63 83 L58 87 L59 93 Q60 96 56 95 L50 92 L44 95 Q40 96 41 93 L42 87 L37 83 Q34 80 38 79 L45 78 Z" fill="#ffd23f" />
        <path d="M48 77 L46 81 L42 82" fill="none" stroke="#fff1c9" strokeWidth="2.2" />
        <path d="M31 76 Q36 73 40 77 Q44 81 40 84 Q34 87 30 82 M69 76 Q64 73 60 77 Q56 81 60 84 Q66 87 70 82" fill="#b58cf2" />
      </g>
    </Svg>
  );
}

function BabyAlien({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="alien-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" fill="none" stroke="#4a3426" strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M29 34 Q22 22 16 18 M63 34 Q70 22 76 18" />
        <path d="M29 34 Q22 22 16 18 M63 34 Q70 22 76 18" stroke="#91df89" strokeWidth="2.5" />
        <circle cx="15" cy="16" r="5.8" fill="#ffd23f" strokeWidth="256e-2" />
        <circle cx="77" cy="16" r="5.8" fill="#ffd23f" strokeWidth="256e-2" />
        <path d="M13 14 L14 13 M75 14 L76 13" stroke="#fff" strokeWidth="2" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M23 71 Q23 60 46 60 Q69 60 69 71 L67 84 Q63 94 46 94 Q29 94 25 84 Z" fill="#77b6f6" />
        <ellipse cx="46" cy="80" rx="15" ry="12" fill="#e5f5ff" stroke="none" />
        <path d="M46 73 L48.3 77.9 L54 78.5 L49.8 82.2 L51 87.5 L46 84.8 L41 87.5 L42.2 82.2 L38 78.5 L43.7 77.9 Z" fill="#ffd23f" strokeWidth="2" />
        <g transform="rotate(23 27 86)">
          <ellipse cx="27" cy="86" rx="10" ry="10.5" fill="#77b6f6" />
          <ellipse cx="27" cy="87" rx="6" ry="6.5" fill="#e5f5ff" stroke="none" />
          <path d="M24 83 Q27 81 30 83" stroke="#fff" strokeWidth="2" fill="none" />
        </g>
        <g transform="rotate(-23 65 86)">
          <ellipse cx="65" cy="86" rx="10" ry="10.5" fill="#77b6f6" />
          <ellipse cx="65" cy="87" rx="6" ry="6.5" fill="#e5f5ff" stroke="none" />
          <path d="M62 83 Q65 81 68 83" stroke="#fff" strokeWidth="2" fill="none" />
        </g>
      </g>
      <g data-part="arms" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M25 63 Q12 68 17 79 Q22 85 29 80 L35 68 Z M67 63 Q80 65 79 76 Q74 83 67 79 L59 68 Z" fill="#77b6f6" />
        <ellipse cx="23" cy="77" rx="6.5" ry="6" fill="#91df89" />
        <ellipse cx="73" cy="75" rx="6.5" ry="6" fill="#91df89" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 47 C12 30 26 21 46 21 C66 21 80 30 80 47 C81 64 66 74 46 74 C26 74 11 64 12 47 Z" fill="#91df89" />
        <circle cx="19.5" cy="46" r="3" fill="#68c56c" stroke="none" />
        <circle cx="72.5" cy="46" r="3" fill="#68c56c" stroke="none" />
        <circle cx="68" cy="37" r="3.8" fill="#68c56c" stroke="none" />
        <circle cx="25" cy="35" r="3.5" fill="#68c56c" stroke="none" />
        <ellipse cx="23" cy="39" rx="4.8" ry="7.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 23 39)" />
      </g>
      <Face x={46} y={51} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(43 12) rotate(-7)">
        <g clipPath="url(#alien-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#7c6ae6" />
          <g fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M6 4 L8.1 9 L13.5 9.5 L9.4 13 L10.8 18.2 L6 15.4 L1.2 18.2 L2.6 13 L-1.5 9.5 L3.9 9 Z" />
            <path d="M-11 9 L-9.3 13 L-5 13.5 L-8.2 16.4 L-7.3 20.5 L-11 18.3 L-14.7 20.5 L-13.8 16.4 L-17 13.5 L-12.7 13 Z" />
          </g>
          <circle cx="-7" cy="5" r="2" fill="#fff" />
          <circle cx="17" cy="16" r="1.7" fill="#fff" />
          <circle cx="-1" cy="15" r="1.3" fill="#fff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M87 53 C91 63 77 64 76 75 Q73 81 79 86" fill="none" strokeWidth="1.8" />
        <path d="M86 48 L82 55 L90 55 Z" fill="#ff5a7a" />
        <path d="M87 51 C81 51 77 44 77 37 Q77 26 87 25 Q97 25 97 37 C97 44 92 51 87 51 Z" fill="#ff5a7a" />
        <ellipse cx="83" cy="34" rx="2.5" ry="4" transform="rotate(25 83 34)" fill="rgba(255,255,255,0.6)" stroke="none" />
        <path d="M68 73 Q73 69 78 72 Q82 76 77 80 Q73 82 69 78" fill="#91df89" />
        <path d="M75 73 L77 75" fill="none" strokeWidth="1.6" />
      </g>
    </Svg>
  );
}

function BabyRobot({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="robot-cap-clip">
          <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M29 30 L24 15" fill="none" strokeWidth="6.5" />
        <path d="M29 30 L24 15" fill="none" stroke="#a7bcd2" strokeWidth="2.4" />
        <circle cx="23" cy="13" r="5.8" fill="#ff5a7a" strokeWidth="256e-2" />
        <circle cx="21" cy="11" r="1.8" fill="#fff" stroke="none" />
        <rect x="10" y="39" width="14" height="19" rx="6" fill="#a7bcd2" />
        <rect x="76" y="39" width="14" height="19" rx="6" fill="#a7bcd2" />
        <path d="M15 45 L15 52 M85 45 L85 52" fill="none" stroke="#738da9" strokeWidth="2.2" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="27" y="61" width="46" height="33" rx="15" fill="#d5dfeb" />
        <rect x="35" y="73" width="30" height="16" rx="7" fill="#f8fbff" strokeWidth="256e-2" />
        <circle cx="42" cy="81" r="3" fill="#ff5a7a" strokeWidth="1.7" />
        <circle cx="50" cy="81" r="3" fill="#ffd23f" strokeWidth="1.7" />
        <circle cx="58" cy="81" r="3" fill="#8fd16a" strokeWidth="1.7" />
        <g transform="rotate(22 29 86)">
          <rect x="18.5" y="76" width="21" height="20" rx="9" fill="#a7bcd2" />
          <rect x="23" y="80" width="12" height="12" rx="5" fill="#e9f1fa" stroke="none" />
          <path d="M26 84 L32 84 M26 88 L32 88" fill="none" stroke="#a7bcd2" strokeWidth="1.8" />
        </g>
        <g transform="rotate(-22 67 86)">
          <rect x="56.5" y="76" width="21" height="20" rx="9" fill="#a7bcd2" />
          <rect x="61" y="80" width="12" height="12" rx="5" fill="#e9f1fa" stroke="none" />
          <path d="M64 84 L70 84 M64 88 L70 88" fill="none" stroke="#a7bcd2" strokeWidth="1.8" />
        </g>
      </g>
      <g data-part="arms" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 65 Q17 63 16 74 Q16 83 25 83 Q34 83 35 73 Z M72 65 Q83 63 84 74 Q84 83 75 83 Q66 83 65 73 Z" fill="#a7bcd2" />
        <ellipse cx="25" cy="76" rx="7" ry="7.5" fill="#d5dfeb" strokeWidth="256e-2" />
        <ellipse cx="75" cy="76" rx="7" ry="7.5" fill="#d5dfeb" strokeWidth="256e-2" />
        <path d="M21 76 Q25 78 29 76" fill="none" stroke="#738da9" strokeWidth="1.8" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="16" y="22" width="68" height="51" rx="18" fill="#d5dfeb" />
        <rect x="22" y="35" width="56" height="33" rx="14" fill="#f8fbff" stroke="none" />
        <path d="M25 58 Q27 65 35 65 M65 65 Q73 65 75 58" fill="none" stroke="#e5edf6" strokeWidth="2.5" />
        <ellipse cx="26" cy="34" rx="4.5" ry="7" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 34)" />
      </g>
      <Face x={50} y={50} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(56 12) rotate(9)">
        <g clipPath="url(#robot-cap-clip)">
          <rect x="-24" y="-1" width="48" height="29" fill="#7c6ae6" />
          <g fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M-8 4 L-5.9 9 L-0.5 9.5 L-4.6 13 L-3.2 18.2 L-8 15.4 L-12.8 18.2 L-11.4 13 L-15.5 9.5 L-10.1 9 Z" />
            <path d="M10 9 L11.7 13 L16 13.5 L12.8 16.4 L13.7 20.5 L10 18.3 L6.3 20.5 L7.2 16.4 L4 13.5 L8.3 13 Z" />
          </g>
          <circle cx="5" cy="5" r="2.1" fill="#fff" />
          <circle cx="-18" cy="17" r="1.5" fill="#fff" />
          <circle cx="0" cy="16" r="1.3" fill="#fff" />
        </g>
        <path d="M-23 26 L-16 19 L-8 25 L0 18 L8 25 L16 19 L23 26 C22 12 14 0 0 0 C-14 0-22 12-23 26 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M71 73 L80 67 L94 71 L94 86 L85 93 L71 89 Z" fill="#7cc8ff" />
        <path d="M71 73 L80 67 L94 71 L85 77 Z" fill="#ffd23f" />
        <path d="M71 73 L85 77 L85 93 L71 89 Z" fill="#ff5a7a" />
        <path d="M75 78 L81 80 L81 87 L75 85 Z" fill="#fff1c9" stroke="none" />
        <path d="M89 78 L91 76 L91 84 L89 86 Z" fill="#fff" stroke="none" opacity="0.7" />
        <path d="M66 73 Q71 69 75 73 Q78 77 74 81 Q68 83 65 78" fill="#d5dfeb" />
        <path d="M70 74 L73 76" fill="none" stroke="#738da9" strokeWidth="1.8" />
      </g>
    </Svg>
  );
}

function BabyMoonRabbit({ mood, look }: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="moonrabbit-cap-clip">
          <path d="M-22 25 L-15 18 L-8 24 L0 17 L8 24 L15 18 L22 25 C21 12 13 0 0 0 C-13 0-21 12-22 25 Z" />
        </clipPath>
      </defs>
      <g data-part="back" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="75" cy="79" r="10" fill="#fff" />
        <path d="M78 73 Q82 74 82 78" fill="none" stroke="#fff1c9" strokeWidth="2.3" />
      </g>
      <g data-part="body" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="50" cy="77" rx="24" ry="18" fill="#fff1c9" />
        <ellipse cx="50" cy="80" rx="16" ry="13" fill="#fff" stroke="none" />
        <g transform="rotate(23 31 86)">
          <ellipse cx="31" cy="86" rx="10.5" ry="11" fill="#fff6e6" />
          <ellipse cx="31" cy="87" rx="6.5" ry="7" fill="#ffb7cb" stroke="none" />
          <path d="M27 84 Q28 81 31 81" fill="none" stroke="#fff" strokeWidth="2" />
        </g>
        <g transform="rotate(-23 67 86)">
          <ellipse cx="67" cy="86" rx="10.5" ry="11" fill="#fff6e6" />
          <ellipse cx="67" cy="87" rx="6.5" ry="7" fill="#ffb7cb" stroke="none" />
          <path d="M63 84 Q64 81 67 81" fill="none" stroke="#fff" strokeWidth="2" />
        </g>
      </g>
      <g data-part="arms" fill="#fff1c9" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M26 66 Q19 73 26 80 Q33 86 39 79 Q42 75 37 68 Z" />
        <path d="M71 66 Q82 67 81 76 Q80 83 72 83 Q64 81 63 73 Z" />
      </g>
      <g data-part="head" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M24 40 Q12 25 16 11 Q18 4 25 6 C34 9 41 24 40 35 Z" fill="#fff1c9" />
        <path d="M26 34 Q19 22 21 13 Q22 10 25 12 Q33 19 35 32 Z" fill="#ffd86c" stroke="none" />
        <path d="M59 33 Q66 9 78 11 Q89 12 89 24 Q89 34 82 38 Q75 42 70 34 L68 29 L68 38 Z" fill="#fff1c9" />
        <path d="M67 26 Q74 14 80 17 Q85 19 83 28 Q81 35 77 32 Q72 26 67 26 Z" fill="#ffd86c" stroke="none" />
        <path d="M69 27 Q76 23 84 28" fill="none" strokeWidth="2.3" />
        <path d="M17 50 C17 33 31 23 50 23 C69 23 83 33 83 50 C86 65 71 75 50 75 C29 75 14 65 17 50 Z" fill="#fff1c9" />
        <path d="M30 61 Q37 54 44 55 Q50 52 56 55 Q63 54 70 61 Q68 72 50 73 Q32 72 30 61 Z" fill="#fff" stroke="none" />
        <path d="M46 57 Q50 55 54 57 L50 61 Z" fill="#ff8fab" stroke="none" />
        <path d="M69 31 C62 31 60 37 63 41 Q66 46 72 43 C66 42 65 35 69 31 Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
        <ellipse cx="25" cy="41" rx="4.5" ry="7" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 25 41)" />
      </g>
      <Face x={50} y={52} s={1.1} eyeGap={12} eyeScale={1.2} mood={mood} look={look} />
      <g data-part="cap" transform="translate(41 15) rotate(-10)">
        <g clipPath="url(#moonrabbit-cap-clip)">
          <rect x="-23" y="-1" width="46" height="28" fill="#7c6ae6" />
          <g fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M-7 4 L-4.9 9 L0.5 9.5 L-3.6 13 L-2.2 18.2 L-7 15.4 L-11.8 18.2 L-10.4 13 L-14.5 9.5 L-9.1 9 Z" />
            <path d="M10 8 L11.7 12 L16 12.5 L12.8 15.4 L13.7 19.5 L10 17.3 L6.3 19.5 L7.2 15.4 L4 12.5 L8.3 12 Z" />
          </g>
          <circle cx="5" cy="4.5" r="1.9" fill="#fff" />
          <circle cx="-17" cy="16" r="1.6" fill="#fff" />
          <circle cx="1" cy="15" r="1.3" fill="#fff" />
        </g>
        <path d="M-22 25 L-15 18 L-8 24 L0 17 L8 24 L15 18 L22 25 C21 12 13 0 0 0 C-13 0-21 12-22 25 Z" fill="none" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g data-part="props" stroke="#4a3426" strokeWidth="256e-2" strokeLinecap="round" strokeLinejoin="round">
        <g transform="rotate(15 81 79)">
          <path d="M76 70 L78 67 L78 63 Q81 58 84 63 L84 67 L86 70 Z" fill="#ffb13b" />
          <rect x="72.5" y="72" width="17" height="21.5" rx="4.5" fill="#fff" />
          <path d="M74.5 81 Q81 79 87.5 81 L87.5 89 Q87.5 91.5 85 91.5 L77 91.5 Q74.5 91.5 74.5 89 Z" fill="#fff1c9" stroke="none" />
          <rect x="72" y="68" width="18" height="6" rx="2.5" fill="#7cc8ff" />
          <path d="M83 79 L87 79 M84 83 L87 83 M83 87 L87 87" fill="none" stroke="#4f8fe0" strokeWidth="1.8" />
        </g>
        <path d="M67 74 Q72 70 77 74 Q81 79 76 82 Q70 85 66 80" fill="#fff1c9" />
      </g>
    </Svg>
  );
}

/** 아기 친구 id → 그림 */
export const BABY = {
  duck: BabyDuck,
  rabbit: BabyRabbit,
  penguin: BabyPenguin,
  octopus: BabyOctopus,
  unicorn: BabyUnicorn,
  star: BabyStar,
  kitten: BabyKitten,
  piglet: BabyPiglet,
  hedgehog: BabyHedgehog,
  fox: BabyFox,
  turtle: BabyTurtle,
  dolphin: BabyDolphin,
  crab: BabyCrab,
  otter: BabyOtter,
  dragon: BabyDragon,
  alien: BabyAlien,
  robot: BabyRobot,
  moonrabbit: BabyMoonRabbit,
} as const;
