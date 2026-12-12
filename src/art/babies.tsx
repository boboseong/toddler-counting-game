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

function BabyKitten(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="kitten-cap-clip">
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" />
        </clipPath>
        <clipPath id="kitten-yarn-clip">
          <circle cx="27" cy="84" r="10.5" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M66 85C84 91 94 78 90 66C87 58 78 60 79 67C81 75 79 79 67 76Z" fill="#f8a94e" />
          <path d="M83 79Q88 80 91 77M84 71Q87 72 91 70" fill="none" stroke="#c87b2d" strokeWidth="2.5" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="22" ry="16" fill="#f8a94e" />
          <ellipse cx="50" cy="82" rx="15" ry="11" fill="#fff1d9" stroke="none" />
          <ellipse cx="35" cy="86" rx="9.5" ry="9" fill="#f8a94e" transform="rotate(-20 35 86)" />
          <ellipse cx="65" cy="86" rx="9.5" ry="9" fill="#f8a94e" transform="rotate(20 65 86)" />
          <g fill="#ff9eaa" stroke="none">
            <ellipse cx="65" cy="88" rx="4.5" ry="3.5" />
            <circle cx="61" cy="83" r="1.5" />
            <circle cx="65" cy="82" r="1.5" />
            <circle cx="69" cy="83" r="1.5" />
          </g>
        </g>
        <g data-part="arms" fill="#f8a94e">
          <path d="M31 67Q21 70 25 80Q28 86 35 80L40 72Z" />
          <path d="M69 67Q79 71 74 80Q70 85 64 80L60 72Z" />
          <path d="M66 79L67 76M71 80L71 77" stroke="#c87b2d" strokeWidth="1.6" fill="none" />
        </g>
        <g data-part="head">
          <path d="M18 45Q15 31 19 20Q21 16 25 19L42 31M82 45Q85 31 81 20Q79 16 75 19L58 31" fill="#f8a94e" />
          <path d="M22 38L23 24 35 33ZM78 38L77 24 65 33Z" fill="#ff9eaa" stroke="none" />
          <path d="M50 24C33 24 20 33 17 48Q16 53 19 56L14 59Q15 63 22 65L19 68Q29 76 50 76Q71 76 81 68L78 65Q85 63 86 59L81 56Q84 53 83 48C80 33 67 24 50 24Z" fill="#f8a94e" />
          <path d="M21 46L29 48M20 52L27 54M79 46L71 48M80 52L73 54" fill="none" stroke="#cd7b2c" strokeWidth="2.6" />
          <path d="M43 35L46 42 50 38 54 43 57 34" fill="#f8a94e" stroke="#cd7b2c" strokeWidth="2.3" />
          <path d="M50 58C39 53 33 61 37 67Q41 73 50 73Q59 73 63 67C67 61 61 53 50 58Z" fill="#fff1d9" stroke="none" />
          <path d="M46 58Q50 56 54 58L50 62Z" fill="#ff8fab" stroke="none" />
          <path d="M24 59L12 57M24 63L13 65M76 59L88 57M76 63L87 65" fill="none" strokeWidth="1.8" />
          <ellipse cx="26" cy="41" rx="4" ry="6" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 41)" />
        </g>
        <g data-part="face" transform="translate(50 54) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-8 50 31)">
          <g clipPath="url(#kitten-cap-clip)" stroke="none">
            <rect x="25" y="12" width="50" height="32" fill="#fff6e6" />
            <circle cx="39" cy="25" r="5.5" fill="#8fd16a" />
            <circle cx="55" cy="22" r="4.5" fill="#ff9ecf" />
            <circle cx="65" cy="33" r="5.5" fill="#ffd23f" />
            <circle cx="47" cy="36" r="4" fill="#7cc8ff" />
          </g>
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" fill="none" />
        </g>
        <g data-part="props">
          <path d="M20 90Q10 96 9 88Q9 84 13 85" fill="none" stroke="#ff5a7a" strokeWidth="2.5" />
          <circle cx="27" cy="84" r="10.5" fill="#ff9ecf" strokeWidth="2.56" />
          <g clipPath="url(#kitten-yarn-clip)" fill="none" stroke="#e96194" strokeWidth="1.8">
            <path d="M15 83Q22 73 36 76M15 88Q24 78 39 80M20 96Q27 85 40 85" />
            <path d="M19 73Q32 80 33 96M15 77Q28 84 28 97" />
          </g>
          <path d="M30 74Q36 70 40 75Q43 80 38 83Q32 85 29 80Q27 77 30 74Z" fill="#f8a94e" strokeWidth="2.56" />
          <path d="M32 80L33 78M36 81L37 79" fill="none" stroke="#c87b2d" strokeWidth="1.5" />
        </g>
      </g>
    </Svg>
  );
}

function BabyPiglet(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="piglet-cap-clip">
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M68 82C83 89 94 76 87 71C80 66 78 78 85 79Q94 80 94 69" fill="none" strokeWidth="6" />
          <path d="M68 82C83 89 94 76 87 71C80 66 78 78 85 79Q94 80 94 69" fill="none" stroke="#ffbfd0" strokeWidth="2.8" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="23" ry="16" fill="#ffc1d0" />
          <ellipse cx="50" cy="82" rx="16" ry="11" fill="#ffe5ea" stroke="none" />
          <ellipse cx="32" cy="86" rx="10" ry="9" fill="#ffc1d0" transform="rotate(-24 32 86)" />
          <ellipse cx="68" cy="86" rx="10" ry="9" fill="#ffc1d0" transform="rotate(24 68 86)" />
          <path d="M25 87Q26 80 32 81L33 85 36 82Q40 87 36 91Q29 95 25 87ZM75 87Q74 80 68 81L67 85 64 82Q60 87 64 91Q71 95 75 87Z" fill="#ed8fa8" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M27 68Q19 74 26 81Q33 86 42 80L40 72Z" fill="#ffc1d0" />
          <path d="M73 68Q81 74 74 81Q67 86 58 80L60 72Z" fill="#ffc1d0" />
        </g>
        <g data-part="head">
          <path d="M37 29Q22 16 12 25Q7 31 16 43Q20 48 25 42L36 35Z" fill="#ffc1d0" />
          <path d="M63 29Q78 16 88 25Q93 31 84 43Q80 48 75 42L64 35Z" fill="#ffc1d0" />
          <path d="M15 28Q21 24 29 32L20 40Q14 34 15 28ZM85 28Q79 24 71 32L80 40Q86 34 85 28Z" fill="#f18ba7" stroke="none" />
          <path d="M50 24C29 24 16 37 16 54C16 69 30 75 50 75C70 75 84 69 84 54C84 37 71 24 50 24Z" fill="#ffc1d0" />
          <ellipse cx="50" cy="57.8" rx="7.2" ry="4.4" fill="#ff91aa" strokeWidth="2.56" />
          <ellipse cx="47.3" cy="57.8" rx="1.2" ry="2" fill="#874a4d" stroke="none" />
          <ellipse cx="52.7" cy="57.8" rx="1.2" ry="2" fill="#874a4d" stroke="none" />
          <ellipse cx="26" cy="41" rx="4.5" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 41)" />
        </g>
        <g data-part="face" transform="translate(50 53) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(7 50 31)">
          <g clipPath="url(#piglet-cap-clip)" stroke="none">
            <rect x="25" y="12" width="50" height="32" fill="#fff6e6" />
            <circle cx="39" cy="25" r="5.5" fill="#8fd16a" />
            <circle cx="55" cy="22" r="4.5" fill="#ff9ecf" />
            <circle cx="65" cy="33" r="5.5" fill="#ffd23f" />
            <circle cx="47" cy="36" r="4" fill="#7cc8ff" />
          </g>
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" fill="none" />
        </g>
        <g data-part="props" strokeWidth="2.56">
          <path d="M41 82C37 78 40 73 45 73Q52 73 52 80Q59 82 64 78Q66 88 58 91Q51 94 43 91Q38 89 41 82Z" fill="#ffd23f" />
          <path d="M40 77Q34 77 35 80Q36 83 42 81Z" fill="#ffa62b" strokeWidth="1.8" />
          <circle cx="45" cy="77.5" r="1.3" fill="#4a3426" stroke="none" />
          <path d="M48 85Q54 81 58 85Q56 90 50 89" fill="#ffb13b" stroke="#e8a51c" strokeWidth="1.5" />
          <path d="M31 77Q36 74 41 79Q45 85 39 88Q33 90 29 84" fill="#ffc1d0" />
          <path d="M69 77Q64 74 59 79Q55 85 61 88Q67 90 71 84" fill="#ffc1d0" />
          <path d="M35 83L38 85M65 83L62 85" stroke="#e98da7" strokeWidth="1.6" fill="none" />
        </g>
      </g>
    </Svg>
  );
}

function BabyHedgehog(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="hedgehog-cap-clip">
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M50 23Q58 14 64 23Q76 16 76 30Q91 27 85 41Q98 45 87 54Q98 64 84 68Q88 81 74 77Q66 89 50 84Q34 89 26 77Q12 81 16 68Q2 64 13 54Q2 45 15 41Q9 27 24 30Q24 16 36 23Q42 14 50 23Z" fill="#94613f" />
          <path d="M17 45L24 48M15 60L23 59M83 45L76 48M85 60L77 59" fill="none" stroke="#c28a59" strokeWidth="2.6" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="23" ry="16" fill="#b77e50" />
          <ellipse cx="50" cy="81" rx="16" ry="12" fill="#fff1d9" stroke="none" />
          <ellipse cx="34" cy="86" rx="9" ry="9.5" fill="#dcae7b" transform="rotate(-25 34 86)" />
          <ellipse cx="66" cy="86" rx="9" ry="9.5" fill="#dcae7b" transform="rotate(25 66 86)" />
          <ellipse cx="34" cy="87" rx="5" ry="5.5" fill="#f8d7ab" stroke="none" />
          <ellipse cx="66" cy="87" rx="5" ry="5.5" fill="#f8d7ab" stroke="none" />
          <path d="M31 84L32 85M35 83L35 85M69 84L68 85M65 83L65 85" fill="none" strokeWidth="1.5" />
        </g>
        <g data-part="arms">
          <path d="M32 67Q21 66 21 77Q23 85 31 81L39 72Z" fill="#dcae7b" />
          <path d="M68 67Q79 66 79 77Q77 85 69 81L61 72Z" fill="#dcae7b" />
          <path d="M72 77L73 80M76 76L77 78" fill="none" strokeWidth="1.5" />
        </g>
        <g data-part="head">
          <circle cx="24" cy="40" r="7" fill="#b77e50" />
          <circle cx="76" cy="40" r="7" fill="#b77e50" />
          <circle cx="24" cy="40" r="3.5" fill="#f8d7ab" stroke="none" />
          <circle cx="76" cy="40" r="3.5" fill="#f8d7ab" stroke="none" />
          <path d="M50 39C39 28 22 34 19 49C15 67 31 76 50 76C69 76 85 67 81 49C78 34 61 28 50 39Z" fill="#f1d0a4" />
          <path d="M35 63Q39 55 50 56Q61 55 65 63Q62 73 50 73Q38 73 35 63Z" fill="#fff1d9" stroke="none" />
          <ellipse cx="50" cy="59" rx="4.5" ry="3.5" fill="#4a3426" stroke="none" />
          <ellipse cx="48.5" cy="57.8" rx="1.3" ry="0.8" fill="#fff" opacity="0.6" stroke="none" />
          <ellipse cx="27" cy="43" rx="4" ry="5.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 27 43)" />
        </g>
        <g data-part="face" transform="translate(50 54) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-6 50 31)">
          <g clipPath="url(#hedgehog-cap-clip)" stroke="none">
            <rect x="25" y="12" width="50" height="32" fill="#fff6e6" />
            <circle cx="39" cy="25" r="5.5" fill="#8fd16a" />
            <circle cx="55" cy="22" r="4.5" fill="#ff9ecf" />
            <circle cx="65" cy="33" r="5.5" fill="#ffd23f" />
            <circle cx="47" cy="36" r="4" fill="#7cc8ff" />
          </g>
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" fill="none" />
        </g>
        <g data-part="props">
          <g transform="rotate(-18 19 75)" strokeWidth="2.56">
            <circle cx="19" cy="76" r="9.5" fill="#ffd23f" />
            <circle cx="19" cy="76" r="4.5" fill="#fff6e6" />
            <rect x="15.5" y="62" width="7" height="6" rx="2.5" fill="#7cc8ff" />
            <circle cx="19" cy="59" r="6.5" fill="#ffd23f" />
            <path d="M13 59Q19 63 25 59" fill="none" stroke="#e8a51c" strokeWidth="2" />
            <ellipse cx="17" cy="56" rx="2" ry="1.5" fill="#fff" opacity="0.8" stroke="none" />
          </g>
          <path d="M24 73Q29 70 33 75Q35 80 29 83Q25 84 22 80Q21 76 24 73Z" fill="#dcae7b" strokeWidth="2.56" />
          <path d="M25 76L27 78M28 75L30 77" fill="none" strokeWidth="1.5" />
        </g>
      </g>
    </Svg>
  );
}

function BabyFox(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="fox-cap-clip">
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" />
        </clipPath>
        <clipPath id="fox-head-clip">
          <path d="M50 25C30 25 17 36 16 53Q16 62 24 67Q32 74 50 76Q68 74 76 67Q84 62 84 53C83 36 70 25 50 25Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M60 83Q79 91 87 78Q94 68 92 55Q82 60 76 67Q65 69 60 83Z" fill="#f17b2d" />
          <path d="M92 55Q82 60 76 67L80 68 78 73 84 72 87 78Q94 68 92 55Z" fill="#fff6e6" strokeWidth="2.56" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="23" ry="16" fill="#f17b2d" />
          <ellipse cx="50" cy="80" rx="15" ry="12" fill="#fff6e6" stroke="none" />
          <ellipse cx="34" cy="88" rx="8" ry="7.5" fill="#f17b2d" transform="rotate(-20 34 88)" />
          <ellipse cx="66" cy="88" rx="8" ry="7.5" fill="#f17b2d" transform="rotate(20 66 88)" />
          <ellipse cx="34" cy="90" rx="4" ry="3" fill="#ffb881" stroke="none" />
          <ellipse cx="66" cy="90" rx="4" ry="3" fill="#ffb881" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M30 65Q20 69 24 79Q29 86 37 79L40 71Z" fill="#f17b2d" />
          <path d="M70 65Q80 69 76 79Q71 86 63 79L60 71Z" fill="#f17b2d" />
        </g>
        <g data-part="head">
          <path d="M17 46Q11 28 16 16Q18 12 23 15Q35 21 42 33Z" fill="#f17b2d" />
          <path d="M83 46Q89 28 84 16Q82 12 77 15Q65 21 58 33Z" fill="#f17b2d" />
          <path d="M21 38Q18 28 20 20Q29 24 35 33ZM79 38Q82 28 80 20Q71 24 65 33Z" fill="#ffb1b5" stroke="none" />
          <path d="M17 24Q16 17 19 15Q23 15 29 20Q22 19 17 24ZM83 24Q84 17 81 15Q77 15 71 20Q78 19 83 24Z" fill="#80452b" stroke="none" />
          <g clipPath="url(#fox-head-clip)" stroke="none">
            <rect x="14" y="23" width="72" height="55" fill="#f17b2d" />
            <path d="M13 52Q29 52 39 60Q50 53 61 60Q71 52 87 52L87 79H13Z" fill="#fff6e6" />
          </g>
          <path d="M50 25C30 25 17 36 16 53Q16 62 24 67Q32 74 50 76Q68 74 76 67Q84 62 84 53C83 36 70 25 50 25Z" fill="none" />
          <path d="M45.5 58Q50 55 54.5 58Q55 61 50 63Q45 61 45.5 58Z" fill="#4a3426" stroke="none" />
          <ellipse cx="26" cy="41" rx="4.3" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 41)" />
        </g>
        <g data-part="face" transform="translate(50 54) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(8 50 31)">
          <g clipPath="url(#fox-cap-clip)" stroke="none">
            <rect x="25" y="12" width="50" height="32" fill="#fff6e6" />
            <circle cx="39" cy="25" r="5.5" fill="#8fd16a" />
            <circle cx="55" cy="22" r="4.5" fill="#ff9ecf" />
            <circle cx="65" cy="33" r="5.5" fill="#ffd23f" />
            <circle cx="47" cy="36" r="4" fill="#7cc8ff" />
          </g>
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" fill="none" />
        </g>
        <g data-part="props">
          <path d="M26 72Q37 77 50 77Q63 77 74 72Q80 85 65 90Q50 96 35 90Q20 85 26 72Z" fill="#8fd3ff" strokeWidth="2.56" />
          <path d="M27 72Q38 77 50 78Q43 83 38 88Q30 86 26 81Q23 77 27 72Z" fill="#c9f0fb" strokeWidth="2.56" />
          <path d="M73 72Q57 76 38 88Q48 94 59 91Q72 89 76 80Q77 75 73 72Z" fill="#8fd3ff" strokeWidth="2.56" />
          <path d="M45 87Q58 81 71 78M53 90Q64 87 70 83" fill="none" stroke="#fff" strokeWidth="2.2" opacity="0.8" />
          <path d="M27 71Q32 69 36 74Q40 80 34 82Q28 83 25 78ZM73 71Q68 69 64 74Q60 80 66 82Q72 83 75 78Z" fill="#f17b2d" strokeWidth="2.56" />
        </g>
      </g>
    </Svg>
  );
}

function BabyTurtle(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="turtle-cap-clip">
          <path d="M30 42L36 36 42 42 49 35 56 41 63 35 70 40C68 24 61 16 50 16C39 16 32 26 30 42Z" />
        </clipPath>
        <clipPath id="turtle-shell-clip">
          <ellipse cx="50" cy="69" rx="33" ry="23" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <ellipse cx="50" cy="69" rx="33" ry="23" fill="#4caa4f" />
          <g clipPath="url(#turtle-shell-clip)" fill="none" stroke="#2f7f39" strokeWidth="2.6">
            <path d="M31 51L35 63 27 74 16 73M35 63L47 67M27 74L31 88M69 51L65 63 73 74 84 73M65 63L53 67M73 74L69 88" />
          </g>
          <path d="M19 74Q50 96 81 74" fill="none" stroke="#8fd16a" strokeWidth="3" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="21" ry="16" fill="#a5db73" />
          <ellipse cx="50" cy="80" rx="15" ry="12" fill="#fff1c9" stroke="none" />
          <path d="M50 71V90M38 78Q50 82 62 78M40 85Q50 88 60 85" fill="none" stroke="#d4b96d" strokeWidth="1.8" opacity="0.7" />
          <path d="M35 80Q23 79 20 88Q19 94 28 95Q38 96 43 88Q44 83 35 80Z" fill="#8fd16a" />
          <path d="M65 80Q77 79 80 88Q81 94 72 95Q62 96 57 88Q56 83 65 80Z" fill="#8fd16a" />
          <ellipse cx="30" cy="89" rx="5.5" ry="3.5" fill="#bde78c" stroke="none" />
          <ellipse cx="70" cy="89" rx="5.5" ry="3.5" fill="#bde78c" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M34 66Q27 62 18 68Q11 74 18 79Q25 83 35 74Z" fill="#8fd16a" />
          <path d="M66 66Q73 62 82 68Q89 74 82 79Q75 83 65 74Z" fill="#8fd16a" />
          <path d="M77 73L82 75M74 76L78 79" fill="none" stroke="#5da747" strokeWidth="1.8" />
        </g>
        <g data-part="head">
          <path d="M50 28C32 28 22 39 22 53C22 66 33 73 50 73C67 73 78 66 78 53C78 39 68 28 50 28Z" fill="#8fd16a" />
          <path d="M29 60Q36 57 42 59Q50 56 58 59Q64 57 71 60Q68 70 50 71Q32 70 29 60Z" fill="#bde78c" stroke="none" />
          <circle cx="46.5" cy="57.5" r="1.2" fill="#579b42" stroke="none" />
          <circle cx="53.5" cy="57.5" r="1.2" fill="#579b42" stroke="none" />
          <ellipse cx="30" cy="44" rx="3.5" ry="5.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 30 44)" />
        </g>
        <g data-part="face" transform="translate(50 52) scale(0.9)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.3)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.3)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3.3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-7 50 32)">
          <g clipPath="url(#turtle-cap-clip)" stroke="none">
            <rect x="28" y="14" width="45" height="31" fill="#c9f0fb" />
            <path d="M27 28Q32 20 37 28Q42 20 47 28Q52 20 57 28Q62 20 67 28Q72 20 77 28M27 37Q32 29 37 37Q42 29 47 37Q52 29 57 37Q62 29 67 37Q72 29 77 37" fill="none" stroke="#3fb4d8" strokeWidth="3" />
            <circle cx="43" cy="21" r="2.4" fill="#fff" />
            <circle cx="53" cy="20" r="1.6" fill="#fff" />
            <circle cx="59" cy="30" r="2" fill="#fff" />
          </g>
          <path d="M30 42L36 36 42 42 49 35 56 41 63 35 70 40C68 24 61 16 50 16C39 16 32 26 30 42Z" fill="none" />
        </g>
        <g data-part="props">
          <path d="M13 53L23 78" fill="none" strokeWidth="5.6" />
          <path d="M13 53L23 78" fill="none" stroke="#ffd23f" strokeWidth="2.5" />
          <circle cx="12" cy="45" r="8.5" fill="#c9f0fb" strokeWidth="2.56" />
          <circle cx="12" cy="45" r="6" fill="none" stroke="#3fb4d8" strokeWidth="1.5" />
          <path d="M7 44Q8 40 12 40" fill="none" stroke="#fff" strokeWidth="2.2" />
          <circle cx="17" cy="32" r="3.5" fill="#c9f0fb" stroke="#3fb4d8" strokeWidth="1.5" />
          <path d="M20 69Q26 66 30 71Q33 76 27 79Q20 81 18 75Q17 72 20 69Z" fill="#8fd16a" strokeWidth="2.56" />
        </g>
      </g>
    </Svg>
  );
}

function BabyDolphin(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="dolphin-cap-clip">
          <path d="M21 41L28 35 35 41 42 34 50 40 58 34 67 40C65 23 57 14 44 14C31 14 23 25 21 41Z" />
        </clipPath>
        <clipPath id="dolphin-ball-clip">
          <circle cx="76" cy="82" r="13" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M55 36Q67 18 82 19Q74 28 78 45L65 51Z" fill="#6eb6e9" />
          <path d="M60 79Q76 78 81 64Q78 55 84 50Q92 54 92 63Q98 68 94 77Q86 76 82 71Q77 88 62 90Z" fill="#78bced" />
          <path d="M83 64Q87 65 91 63" fill="none" stroke="#4f96cf" strokeWidth="2.2" />
        </g>
        <g data-part="body">
          <path d="M21 60Q15 82 33 91Q50 99 67 88Q79 80 70 59Z" fill="#78bced" />
          <path d="M28 67Q23 83 38 90Q51 95 62 85Q67 79 62 70Z" fill="#e3f5ff" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M30 68Q20 69 12 83Q11 88 19 87Q32 86 38 73Z" fill="#78bced" />
          <path d="M60 68Q73 68 79 78Q82 85 74 86Q61 85 55 74Z" fill="#78bced" />
        </g>
        <g data-part="head">
          <path d="M44 25C24 25 13 37 13 53Q13 56 14 58Q5 58 5 64Q5 69 16 70Q26 77 43 77C64 77 77 68 77 53C77 37 63 25 44 25Z" fill="#78bced" />
          <path d="M8 65Q19 63 29 64Q39 57 52 60Q65 61 74 56Q72 72 45 75Q26 76 17 68Q9 68 8 65Z" fill="#e3f5ff" stroke="none" />
          <path d="M6 64Q15 62 24 64" fill="none" strokeWidth="2.3" />
          <ellipse cx="21" cy="42" rx="4.2" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 21 42)" />
        </g>
        <g data-part="face" transform="translate(44 54) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-9 44 31)">
          <g clipPath="url(#dolphin-cap-clip)" stroke="none">
            <rect x="19" y="12" width="50" height="32" fill="#c9f0fb" />
            <path d="M16 27Q22 18 28 27Q34 18 40 27Q46 18 52 27Q58 18 64 27Q70 18 76 27M16 37Q22 28 28 37Q34 28 40 37Q46 28 52 37Q58 28 64 37Q70 28 76 37" fill="none" stroke="#3fb4d8" strokeWidth="3" />
            <circle cx="36" cy="20" r="2.5" fill="#fff" />
            <circle cx="47" cy="18.5" r="1.7" fill="#fff" />
            <circle cx="54" cy="29" r="2.2" fill="#fff" />
          </g>
          <path d="M21 41L28 35 35 41 42 34 50 40 58 34 67 40C65 23 57 14 44 14C31 14 23 25 21 41Z" fill="none" />
        </g>
        <g data-part="props">
          <g clipPath="url(#dolphin-ball-clip)" stroke="none">
            <circle cx="76" cy="82" r="13" fill="#ffd23f" />
            <path d="M72 78Q78 69 88 68L92 79Q82 76 72 78ZM72 78Q80 85 78 97L65 95Q72 89 72 78ZM72 78Q60 79 58 87L58 70Q63 72 72 78Z" fill="#ff5a7a" />
            <circle cx="72" cy="78" r="3.4" fill="#fff" />
            <ellipse cx="70" cy="73.5" rx="3.5" ry="1.7" fill="#fff" opacity="0.7" transform="rotate(-30 70 73.5)" />
          </g>
          <circle cx="76" cy="82" r="13" fill="none" strokeWidth="2.56" />
          <path d="M60 72Q65 71 69 76Q71 81 65 84Q59 83 56 77" fill="#78bced" strokeWidth="2.56" />
        </g>
      </g>
    </Svg>
  );
}

function BabyCrab(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="crab-cap-clip">
          <path d="M26 42L33 36 40 42 48 35 56 41 64 35 74 41C72 23 63 14 50 14C37 14 28 25 26 42Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M29 67Q17 63 11 69Q7 74 12 77Q16 79 21 74L30 76ZM71 67Q83 63 89 69Q93 74 88 77Q84 79 79 74L70 76Z" fill="#ff7155" />
          <path d="M30 73Q18 74 14 82Q12 88 18 89Q23 89 26 83L35 82ZM70 73Q82 74 86 82Q88 88 82 89Q77 89 74 83L65 82Z" fill="#ff7155" />
          <path d="M35 79Q23 85 26 92Q29 97 35 93L42 86ZM65 79Q77 85 74 92Q71 97 65 93L58 86Z" fill="#ff7155" />
        </g>
        <g data-part="body">
          <path d="M50 36C28 36 18 47 18 63C18 79 31 88 50 88C69 88 82 79 82 63C82 47 72 36 50 36Z" fill="#ff6b50" />
          <ellipse cx="50" cy="77" rx="22" ry="10" fill="#ff9b78" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M25 57Q15 56 13 47L7 50Q7 65 24 67Z" fill="#ff6b50" strokeWidth="2.56" />
          <path d="M75 57Q85 56 87 47L93 50Q93 65 76 67Z" fill="#ff6b50" strokeWidth="2.56" />
          <path d="M13 53Q3 51 4 41Q4 35 10 32L14 40 20 33Q26 39 23 47Q21 53 13 53Z" fill="#ff6b50" />
          <path d="M87 53Q97 51 96 41Q96 35 90 32L86 40 80 33Q74 39 77 47Q79 53 87 53Z" fill="#ff6b50" />
          <path d="M8 42Q7 46 11 48M92 42Q93 46 89 48" fill="none" stroke="#ffb498" strokeWidth="2.4" />
        </g>
        <g data-part="head">
          <path d="M50 27C30 27 17 40 17 57Q17 72 31 78Q39 82 50 82Q61 82 69 78Q83 72 83 57C83 40 70 27 50 27Z" fill="#ff6b50" />
          <path d="M31 74Q50 81 69 74Q64 82 50 82Q36 82 31 74Z" fill="#ff9b78" stroke="none" />
          <ellipse cx="26" cy="45" rx="4.2" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 45)" />
        </g>
        <g data-part="face" transform="translate(50 55) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(6 50 31)">
          <g clipPath="url(#crab-cap-clip)" stroke="none">
            <rect x="24" y="12" width="52" height="33" fill="#c9f0fb" />
            <path d="M20 27Q26 18 32 27Q38 18 44 27Q50 18 56 27Q62 18 68 27Q74 18 80 27M20 37Q26 28 32 37Q38 28 44 37Q50 28 56 37Q62 28 68 37Q74 28 80 37" fill="none" stroke="#3fb4d8" strokeWidth="3" />
            <circle cx="42" cy="20" r="2.5" fill="#fff" />
            <circle cx="53" cy="18.5" r="1.7" fill="#fff" />
            <circle cx="60" cy="29" r="2.2" fill="#fff" />
          </g>
          <path d="M26 42L33 36 40 42 48 35 56 41 64 35 74 41C72 23 63 14 50 14C37 14 28 25 26 42Z" fill="none" />
        </g>
        <g data-part="props">
          <path d="M30 73Q32 70 36 72Q50 79 64 72Q68 70 70 73L67 82Q66 92 59 92Q54 98 50 94Q46 98 41 92Q34 92 33 82Z" fill="#fff" strokeWidth="2.56" />
          <path d="M34 75Q50 83 66 75M37 83Q38 89 43 89Q50 95 57 89Q62 89 63 83" fill="none" stroke="#8fd3ff" strokeWidth="2" />
          <path d="M45 85Q49 80 55 84L59 81V88L55 86Q49 90 45 85Z" fill="#ffd23f" stroke="none" />
          <circle cx="48" cy="84.5" r="0.9" fill="#4a3426" stroke="none" />
          <circle cx="34" cy="74" r="2" fill="#ffd23f" strokeWidth="1.5" />
          <circle cx="66" cy="74" r="2" fill="#ffd23f" strokeWidth="1.5" />
        </g>
      </g>
    </Svg>
  );
}

function BabyOtter(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="otter-cap-clip">
          <path d="M20 40L27 34 34 40 41 33 49 39 57 33 66 39C64 22 56 13 43 13C30 13 22 24 20 40Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M61 79Q77 87 91 78Q97 76 95 82Q90 94 63 92Z" fill="#8d5b3b" />
          <path d="M7 83Q12 87 19 84M9 91Q18 95 26 91M76 94Q86 97 93 92" fill="none" stroke="#7cc8ff" strokeWidth="2.5" />
        </g>
        <g data-part="body">
          <path d="M30 58Q51 49 76 60Q94 68 83 84Q75 96 51 94Q30 92 25 77Q23 65 30 58Z" fill="#986440" />
          <path d="M35 67Q53 57 71 66Q82 71 76 82Q69 93 50 91Q35 89 32 78Q30 71 35 67Z" fill="#f8dfbd" stroke="none" />
          <ellipse cx="84" cy="64" rx="9" ry="11" fill="#a46c45" transform="rotate(28 84 64)" />
          <ellipse cx="84" cy="64" rx="5.5" ry="7" fill="#e9b98c" stroke="none" transform="rotate(28 84 64)" />
          <ellipse cx="75" cy="84" rx="10" ry="10.5" fill="#a46c45" transform="rotate(26 75 84)" />
          <ellipse cx="75" cy="84" rx="5.8" ry="6.5" fill="#e9b98c" stroke="none" />
          <path d="M80 60L81 62M84 58L85 60M88 59L89 61M71 80L72 82M75 78L76 80M79 79L80 81" fill="none" strokeWidth="1.5" />
        </g>
        <g data-part="arms">
          <path d="M56 65Q66 61 70 68Q74 75 66 78Q58 81 51 73Z" fill="#986440" />
          <path d="M30 64Q20 63 16 73Q15 80 23 82Q30 83 37 73Z" fill="#986440" />
          <path d="M61 74L63 76M65 72L67 74" fill="none" strokeWidth="1.5" />
        </g>
        <g data-part="head">
          <circle cx="19" cy="32" r="8" fill="#986440" />
          <circle cx="67" cy="32" r="8" fill="#986440" />
          <circle cx="19" cy="32" r="4" fill="#70472f" stroke="none" />
          <circle cx="67" cy="32" r="4" fill="#70472f" stroke="none" />
          <path d="M43 23C24 23 11 35 11 51C11 66 25 74 43 74C61 74 75 66 75 51C75 35 62 23 43 23Z" fill="#986440" />
          <path d="M43 45C35 39 20 42 16 52C11 64 26 72 43 72C60 72 75 64 70 52C66 42 51 39 43 45Z" fill="#f8dfbd" stroke="none" />
          <ellipse cx="43" cy="57.5" rx="4.5" ry="3.2" fill="#4a3426" stroke="none" />
          <path d="M22 59L9 57M22 63L10 64M64 59L77 57M64 63L76 64" fill="none" strokeWidth="1.6" opacity="0.8" />
          <ellipse cx="20" cy="40" rx="4.2" ry="6.2" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 20 40)" />
        </g>
        <g data-part="face" transform="translate(43 52) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-10 43 30)">
          <g clipPath="url(#otter-cap-clip)" stroke="none">
            <rect x="18" y="11" width="50" height="32" fill="#c9f0fb" />
            <path d="M13 26Q19 17 25 26Q31 17 37 26Q43 17 49 26Q55 17 61 26Q67 17 73 26M13 36Q19 27 25 36Q31 27 37 36Q43 27 49 36Q55 27 61 36Q67 27 73 36" fill="none" stroke="#3fb4d8" strokeWidth="3" />
            <circle cx="35" cy="19" r="2.5" fill="#fff" />
            <circle cx="46" cy="17.5" r="1.7" fill="#fff" />
            <circle cx="53" cy="28" r="2.2" fill="#fff" />
          </g>
          <path d="M20 40L27 34 34 40 41 33 49 39 57 33 66 39C64 22 56 13 43 13C30 13 22 24 20 40Z" fill="none" />
        </g>
        <g data-part="props" transform="rotate(-16 25 79)" strokeWidth="2.56">
          <path d="M24 74L24 86Q24 91 28 91Q32 91 31 86L29 73Z" fill="#ffd23f" />
          <path d="M24 79Q14 75 13 69Q12 65 17 64Q18 59 23 61Q27 56 31 61Q36 59 37 65Q42 67 39 72Q35 78 29 79Z" fill="#ff9ecf" />
          <path d="M18 66L24 75M24 64L26 75M31 64L29 75M36 67L31 75" fill="none" stroke="#e66d9e" strokeWidth="1.8" />
          <path d="M21 77Q27 74 33 77L31 81Q27 83 23 81Z" fill="#ff9ecf" />
          <path d="M27 83Q33 79 38 83Q41 88 34 91Q29 93 26 89Q24 86 27 83Z" fill="#986440" />
          <path d="M29 85L31 87M33 84L35 86" fill="none" strokeWidth="1.5" />
        </g>
      </g>
    </Svg>
  );
}

function BabyDragon(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="dragon-cap-clip">
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M32 64Q13 49 4 70Q12 67 17 77Q21 71 30 78Z" fill="#b58cf2" />
          <path d="M68 64Q87 49 96 70Q88 67 83 77Q79 71 70 78Z" fill="#b58cf2" />
          <path d="M26 67Q19 64 17 74M74 67Q81 64 83 74" fill="none" stroke="#8b62d1" strokeWidth="2.2" />
          <path d="M62 84Q79 97 91 84Q96 77 90 74Q85 71 82 77Q80 82 70 76Z" fill="#8fd16a" />
          <path d="M85 79Q90 76 91 81" fill="none" stroke="#5ba74d" strokeWidth="2.2" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="23" ry="16" fill="#8fd16a" />
          <ellipse cx="50" cy="81" rx="16" ry="12" fill="#fff1c9" stroke="none" />
          <path d="M38 80Q50 84 62 80M39 86Q50 90 61 86" fill="none" stroke="#d5b768" strokeWidth="1.8" opacity="0.7" />
          <ellipse cx="33" cy="86" rx="9.5" ry="9.5" fill="#8fd16a" transform="rotate(-25 33 86)" />
          <ellipse cx="67" cy="86" rx="9.5" ry="9.5" fill="#8fd16a" transform="rotate(25 67 86)" />
          <ellipse cx="33" cy="87" rx="5.5" ry="5" fill="#c4ed9f" stroke="none" />
          <ellipse cx="67" cy="87" rx="5.5" ry="5" fill="#c4ed9f" stroke="none" />
          <path d="M30 84L31 86M34 83L35 85M70 84L69 86M66 83L65 85" fill="none" stroke="#5ba74d" strokeWidth="1.6" />
        </g>
        <g data-part="arms">
          <path d="M31 66Q21 68 23 78Q27 86 38 80L42 72Z" fill="#8fd16a" />
          <path d="M69 66Q79 68 77 78Q73 86 62 80L58 72Z" fill="#8fd16a" />
        </g>
        <g data-part="head">
          <path d="M26 38Q18 27 21 16Q22 13 25 16Q31 24 37 30Z" fill="#fff1c9" strokeWidth="2.56" />
          <path d="M74 38Q82 27 79 16Q78 13 75 16Q69 24 63 30Z" fill="#fff1c9" strokeWidth="2.56" />
          <path d="M23 24L29 23M77 24L71 23" fill="none" stroke="#e8a51c" strokeWidth="1.8" />
          <path d="M50 25C30 25 17 37 17 53C17 69 31 76 50 76C69 76 83 69 83 53C83 37 70 25 50 25Z" fill="#8fd16a" />
          <circle cx="25" cy="48" r="3.2" fill="#6cc04a" stroke="none" />
          <circle cx="75" cy="48" r="3.2" fill="#6cc04a" stroke="none" />
          <circle cx="30" cy="40" r="2.5" fill="#6cc04a" stroke="none" />
          <circle cx="70" cy="40" r="2.5" fill="#6cc04a" stroke="none" />
          <ellipse cx="50" cy="63" rx="13" ry="8.5" fill="#c4ed9f" stroke="none" />
          <ellipse cx="46" cy="59" rx="1.4" ry="1.8" fill="#579b42" stroke="none" transform="rotate(-25 46 59)" />
          <ellipse cx="54" cy="59" rx="1.4" ry="1.8" fill="#579b42" stroke="none" transform="rotate(25 54 59)" />
          <ellipse cx="26" cy="41" rx="4.2" ry="6.2" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 41)" />
        </g>
        <g data-part="face" transform="translate(50 54) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-7 50 31)">
          <g clipPath="url(#dragon-cap-clip)" stroke="none">
            <rect x="25" y="12" width="50" height="32" fill="#7c6ae6" />
            <path d="M42 18L44.3 23 50 23.7 45.8 27.5 47 33 42 30.2 37 33 38.2 27.5 34 23.7 39.7 23Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <path d="M60 25L62 29 66.5 29.6 63.2 32.7 64 37 60 34.8 56 37 56.8 32.7 53.5 29.6 58 29Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <circle cx="53" cy="20" r="2" fill="#fff" />
            <circle cx="32" cy="32" r="1.5" fill="#fff" />
            <circle cx="67" cy="25" r="1.4" fill="#fff" />
          </g>
          <path d="M27 41L34 35 41 41 48 34 56 40 64 34 73 40C71 23 63 14 50 14C37 14 29 25 27 41Z" fill="none" />
        </g>
        <g data-part="props" strokeWidth="2.56">
          <path d="M48 73Q50 69 52 73L55 79 62 80Q66 81 63 84L58 88 59 92Q60 96 56 94L50 91 44 94Q40 96 41 92L42 88 37 84Q34 81 38 80L45 79Z" fill="#ffd23f" />
          <path d="M46 81L49 77M43 85L45 86" fill="none" stroke="#fff6e6" strokeWidth="2" />
          <path d="M30 74Q35 71 41 76Q46 82 40 86Q34 88 29 82Z" fill="#8fd16a" />
          <path d="M70 74Q65 71 59 76Q54 82 60 86Q66 88 71 82Z" fill="#8fd16a" />
          <path d="M36 80L39 82M64 80L61 82" fill="none" stroke="#5ba74d" strokeWidth="1.6" />
        </g>
      </g>
    </Svg>
  );
}

function BabyAlien(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="alien-cap-clip">
          <path d="M34 41L41 35 48 41 55 34 63 40 71 34 80 40C78 23 70 14 57 14C44 14 36 25 34 41Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M40 35Q39 25 32 19M74 35Q75 25 82 19" fill="none" strokeWidth="6.5" />
          <path d="M40 35Q39 25 32 19M74 35Q75 25 82 19" fill="none" stroke="#8edf85" strokeWidth="3" />
          <circle cx="31" cy="17" r="5.5" fill="#ffd23f" />
          <circle cx="83" cy="17" r="5.5" fill="#ffd23f" />
          <circle cx="29.5" cy="15.5" r="1.7" fill="#fff" stroke="none" />
          <circle cx="81.5" cy="15.5" r="1.7" fill="#fff" stroke="none" />
        </g>
        <g data-part="body">
          <path d="M38 64Q57 59 76 64Q83 80 74 89Q57 99 40 89Q31 80 38 64Z" fill="#7cc8ff" />
          <ellipse cx="57" cy="80" rx="15" ry="11" fill="#e9f6ff" stroke="none" />
          <path d="M57 75L59.5 80 65 80.7 61 84.5 62 90 57 87.2 52 90 53 84.5 49 80.7 54.5 80Z" fill="#ffd23f" strokeWidth="1.8" />
          <ellipse cx="41" cy="86" rx="9.5" ry="9" fill="#7cc8ff" transform="rotate(-20 41 86)" />
          <ellipse cx="73" cy="86" rx="9.5" ry="9" fill="#7cc8ff" transform="rotate(20 73 86)" />
          <ellipse cx="41" cy="87" rx="5.5" ry="5" fill="#8edf85" stroke="none" />
          <ellipse cx="73" cy="87" rx="5.5" ry="5" fill="#8edf85" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M39 65Q29 63 23 72Q19 80 28 83Q35 84 43 74Z" fill="#7cc8ff" />
          <path d="M75 65Q85 63 89 72Q93 80 86 83Q79 84 71 74Z" fill="#7cc8ff" />
          <circle cx="27" cy="77" r="6.5" fill="#8edf85" strokeWidth="2.56" />
          <circle cx="85" cy="77" r="6.5" fill="#8edf85" strokeWidth="2.56" />
        </g>
        <g data-part="head">
          <path d="M57 24C36 24 23 36 23 53C23 68 37 76 57 76C77 76 91 68 91 53C91 36 78 24 57 24Z" fill="#8edf85" />
          <circle cx="35" cy="42" r="3.2" fill="#6bc76c" stroke="none" />
          <circle cx="79" cy="42" r="3.2" fill="#6bc76c" stroke="none" />
          <circle cx="57" cy="44" r="2.5" fill="#6bc76c" stroke="none" />
          <ellipse cx="33" cy="42" rx="4.3" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 33 42)" />
        </g>
        <g data-part="face" transform="translate(57 54) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.3)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.3)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(6 57 31)">
          <g clipPath="url(#alien-cap-clip)" stroke="none">
            <rect x="32" y="12" width="50" height="32" fill="#7c6ae6" />
            <path d="M49 18L51.3 23 57 23.7 52.8 27.5 54 33 49 30.2 44 33 45.2 27.5 41 23.7 46.7 23Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <path d="M67 25L69 29 73.5 29.6 70.2 32.7 71 37 67 34.8 63 37 63.8 32.7 60.5 29.6 65 29Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <circle cx="60" cy="20" r="2" fill="#fff" />
            <circle cx="39" cy="32" r="1.5" fill="#fff" />
            <circle cx="74" cy="25" r="1.4" fill="#fff" />
          </g>
          <path d="M34 41L41 35 48 41 55 34 63 40 71 34 80 40C78 23 70 14 57 14C44 14 36 25 34 41Z" fill="none" />
        </g>
        <g data-part="props">
          <path d="M13 42C7 55 27 57 23 69Q21 75 27 79" fill="none" strokeWidth="1.8" />
          <path d="M13 39L9 45 16 45Z" fill="#ff5a7a" strokeWidth="2" />
          <path d="M13 42C7 40 3 34 3 27C3 20 7 15 13 15C20 15 24 20 24 27C24 34 19 40 13 42Z" fill="#ff5a7a" strokeWidth="2.56" />
          <ellipse cx="9" cy="24" rx="2.5" ry="4.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(20 9 24)" />
          <circle cx="26" cy="77" r="5.5" fill="#8edf85" strokeWidth="2.56" />
          <path d="M23 76L26 78M26 74L29 76" fill="none" stroke="#5ba74d" strokeWidth="1.6" />
        </g>
      </g>
    </Svg>
  );
}

function BabyRobot(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="robot-cap-clip">
          <path d="M26 41L33 35 40 41 47 34 55 40 63 34 72 40C70 23 62 14 49 14C36 14 28 25 26 41Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <path d="M69 33L75 16" fill="none" strokeWidth="6.5" />
          <path d="M69 33L75 16" fill="none" stroke="#a3bad0" strokeWidth="3" />
          <circle cx="76" cy="14" r="5.5" fill="#ff5a7a" />
          <circle cx="74.5" cy="12.5" r="1.7" fill="#fff" stroke="none" />
        </g>
        <g data-part="body">
          <rect x="28" y="63" width="44" height="30" rx="13" fill="#d4deea" />
          <rect x="36" y="74" width="28" height="14" rx="6" fill="#f8fbff" strokeWidth="2.56" />
          <circle cx="43" cy="81" r="2.8" fill="#ff5a7a" strokeWidth="1.6" />
          <circle cx="50" cy="81" r="2.8" fill="#ffd23f" strokeWidth="1.6" />
          <circle cx="57" cy="81" r="2.8" fill="#8fd16a" strokeWidth="1.6" />
          <rect x="23" y="78" width="19" height="17" rx="8" fill="#a3bad0" transform="rotate(-18 32.5 86.5)" />
          <rect x="58" y="78" width="19" height="17" rx="8" fill="#a3bad0" transform="rotate(18 67.5 86.5)" />
          <ellipse cx="32.5" cy="87" rx="5.5" ry="5" fill="#dce9f4" stroke="none" />
          <ellipse cx="67.5" cy="87" rx="5.5" ry="5" fill="#dce9f4" stroke="none" />
        </g>
        <g data-part="arms">
          <path d="M32 65Q21 65 19 75Q18 83 26 85Q34 85 38 74Z" fill="#a3bad0" />
          <path d="M68 65Q79 65 81 75Q82 83 74 85Q66 85 62 74Z" fill="#a3bad0" />
          <circle cx="75" cy="78" r="6.5" fill="#d4deea" strokeWidth="2.56" />
          <path d="M72 78H78" fill="none" stroke="#91a7bf" strokeWidth="2" />
        </g>
        <g data-part="head">
          <rect x="10" y="41" width="13" height="20" rx="6" fill="#a3bad0" />
          <rect x="77" y="41" width="13" height="20" rx="6" fill="#a3bad0" />
          <rect x="16" y="25" width="68" height="50" rx="17" fill="#d4deea" />
          <rect x="22" y="37" width="56" height="33" rx="14" fill="#f8fbff" stroke="none" />
          <path d="M25 63Q31 70 41 70H59Q69 70 75 63" fill="none" stroke="#e6eef7" strokeWidth="2" />
          <ellipse cx="25" cy="38" rx="4.3" ry="6.5" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 25 38)" />
        </g>
        <g data-part="face" transform="translate(50 53) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-6 49 31)">
          <g clipPath="url(#robot-cap-clip)" stroke="none">
            <rect x="24" y="12" width="50" height="32" fill="#7c6ae6" />
            <path d="M41 18L43.3 23 49 23.7 44.8 27.5 46 33 41 30.2 36 33 37.2 27.5 33 23.7 38.7 23Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <path d="M59 25L61 29 65.5 29.6 62.2 32.7 63 37 59 34.8 55 37 55.8 32.7 52.5 29.6 57 29Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <circle cx="52" cy="20" r="2" fill="#fff" />
            <circle cx="31" cy="32" r="1.5" fill="#fff" />
            <circle cx="66" cy="25" r="1.4" fill="#fff" />
          </g>
          <path d="M26 41L33 35 40 41 47 34 55 40 63 34 72 40C70 23 62 14 49 14C36 14 28 25 26 41Z" fill="none" />
        </g>
        <g data-part="props" transform="rotate(-12 21 82)" strokeWidth="2.56">
          <path d="M11 75L18 70H32L26 75Z" fill="#ffd23f" />
          <path d="M26 75L32 70V86L26 92Z" fill="#4f8fe0" />
          <rect x="10" y="75" width="16" height="17" rx="2" fill="#7cc8ff" />
          <path d="M18 78L20 81.5 24 82 21 85 21.5 89 18 87 14.5 89 15 85 12 82 16 81.5Z" fill="#ff5a7a" stroke="none" />
          <path d="M28 73Q33 70 36 75Q40 80 35 84Q31 87 27 83Q24 79 28 73Z" fill="#d4deea" />
          <path d="M29 78L33 80" fill="none" stroke="#91a7bf" strokeWidth="1.8" />
        </g>
      </g>
    </Svg>
  );
}

function BabyMoonRabbit(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="moonrabbit-cap-clip">
          <path d="M24 41L31 35 38 41 45 34 53 40 61 34 70 40C68 23 60 14 47 14C34 14 26 25 24 41Z" />
        </clipPath>
      </defs>
      <g stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <g data-part="back">
          <circle cx="72" cy="80" r="9" fill="#fffdf5" />
        </g>
        <g data-part="body">
          <ellipse cx="50" cy="78" rx="22" ry="16" fill="#fff9df" />
          <ellipse cx="50" cy="81" rx="15" ry="12" fill="#fff" stroke="none" />
          <ellipse cx="33" cy="85.5" rx="10" ry="10" fill="#fff9df" transform="rotate(-20 33 85.5)" />
          <ellipse cx="67" cy="85.5" rx="10" ry="10" fill="#fff9df" transform="rotate(20 67 85.5)" />
          <ellipse cx="33" cy="86.5" rx="5.8" ry="6" fill="#ffb3c6" stroke="none" />
          <ellipse cx="67" cy="86.5" rx="5.8" ry="6" fill="#ffb3c6" stroke="none" />
          <path d="M30 84Q33 81 36 84M64 84Q67 81 70 84" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.8" />
        </g>
        <g data-part="arms">
          <path d="M30 67Q21 69 24 78Q28 85 36 81L41 72Z" fill="#fff9df" />
          <path d="M70 67Q79 69 76 78Q72 85 64 81L59 72Z" fill="#fff9df" />
        </g>
        <g data-part="head">
          <path d="M24 41C17 32 15 10 23 6C32 2 41 19 41 35Z" fill="#fff9df" />
          <path d="M25 33Q19 17 25 11Q32 13 35 31Z" fill="#ffd879" stroke="none" />
          <path d="M58 32Q66 8 79 11Q89 13 88 25Q88 35 79 36Q74 36 73 30L72 24 68 38Z" fill="#fff9df" />
          <path d="M64 31Q70 15 77 16Q83 16 83 23Q83 30 79 30Q76 30 76 23Q72 18 68 31Z" fill="#ffd879" stroke="none" />
          <path d="M73 23Q77 19 82 22" fill="none" stroke="#d9a94b" strokeWidth="1.7" />
          <path d="M50 25C30 25 17 37 17 54C17 69 31 76 50 76C69 76 83 69 83 54C83 37 70 25 50 25Z" fill="#fff9df" />
          <path d="M37 63Q39 56 50 57Q61 56 63 63Q61 72 50 73Q39 72 37 63Z" fill="#fff" stroke="none" />
          <path d="M46 58Q50 56 54 58L50 62Z" fill="#ff8fab" stroke="none" />
          <path d="M70 35C63 35 60 44 66 47Q71 50 75 45Q69 47 67 42Q65 38 70 35Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
          <ellipse cx="26" cy="43" rx="4.4" ry="6.4" fill="rgba(255,255,255,0.6)" stroke="none" transform="rotate(-25 26 43)" />
        </g>
        <g data-part="face" transform="translate(50 55) scale(1)" stroke="none">
          <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
          <g transform="translate(-12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <g transform="translate(12 0) scale(1.2)">
            <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
            <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
            <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
          </g>
          <path d="M-5 11Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g data-part="cap" transform="rotate(-12 47 31)">
          <g clipPath="url(#moonrabbit-cap-clip)" stroke="none">
            <rect x="22" y="12" width="50" height="32" fill="#7c6ae6" />
            <path d="M39 18L41.3 23 47 23.7 42.8 27.5 44 33 39 30.2 34 33 35.2 27.5 31 23.7 36.7 23Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <path d="M57 25L59 29 63.5 29.6 60.2 32.7 61 37 57 34.8 53 37 53.8 32.7 50.5 29.6 55 29Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
            <circle cx="50" cy="20" r="2" fill="#fff" />
            <circle cx="29" cy="32" r="1.5" fill="#fff" />
            <circle cx="64" cy="25" r="1.4" fill="#fff" />
          </g>
          <path d="M24 41L31 35 38 41 45 34 53 40 61 34 70 40C68 23 60 14 47 14C34 14 26 25 24 41Z" fill="none" />
        </g>
        <g data-part="props" transform="rotate(14 78 81)" strokeWidth="2.56">
          <path d="M73 72Q73 69 75 68V65Q78 60 81 65V68Q83 69 83 72Z" fill="#ffb13b" />
          <rect x="70" y="73" width="16" height="21" rx="4" fill="#fff" />
          <path d="M72 81Q78 79 84 81V89Q84 92 81 92H75Q72 92 72 89Z" fill="#fff1c9" stroke="none" />
          <rect x="69" y="70" width="18" height="6" rx="2.5" fill="#7cc8ff" />
          <path d="M79 80H83M80 84H83M79 88H83" fill="none" stroke="#3fb4d8" strokeWidth="1.8" />
          <path d="M66 76Q71 73 74 78Q78 84 72 87Q65 89 62 83Q61 79 66 76Z" fill="#fff9df" />
          <path d="M67 79L70 81M65 82L68 84" fill="none" stroke="#e8c881" strokeWidth="1.5" />
        </g>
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
