// 자동 생성 (model-compare/scripts/svg-to-babies.mjs). 손으로 고치지 말고 스크립트를 고쳐 다시 만든다.
// 모험 떠나기에서 알에서 나오는 거인 친구 그림 (registry 의 'giant-' 열쇠). 얼굴은 그린 그대로 쓴다.
import { Svg } from "./Svg";
import type { ArtProps } from "./types";

function GiantPuppy(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="puppy-cap-clip">
          <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" />
        </clipPath>
        <clipPath id="puppy-tail-clip">
          <path d="M73 60 C83 51 80 34 87 30 C94 26 97 35 96 44 C96 59 90 69 78 73Z" />
        </clipPath>
      </defs>
      <g data-part="back" strokeLinecap="round" strokeLinejoin="round">
        <path d="M73 60 C83 51 80 34 87 30 C94 26 97 35 96 44 C96 59 90 69 78 73Z" fill="#eab676" />
        <g clipPath="url(#puppy-tail-clip)">
          <path d="M81 40 Q86 44 89 40 Q93 37 97 43 L97 26 H81Z" fill="#fff3df" />
        </g>
        <path d="M73 60 C83 51 80 34 87 30 C94 26 97 35 96 44 C96 59 90 69 78 73Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
      <g data-part="body" strokeLinecap="round" strokeLinejoin="round">
        <path d="M48.5 26 C29 26 15 37 11 53 C5 59 3 67 4.5 77 C6 88 15 92 27 92 H71 C85 92 93 85 93 73 C93 64 90 58 85 53 C81 37 68 26 48.5 26Z" fill="#eab676" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M34 38 C37 34 43 35 48.5 38 C54 35 60 34 63 38 C69 45 69 57 65 69 C62 82 56 89 48.5 90 C41 89 35 82 32 69 C28 57 28 45 34 38Z" fill="#fff3df" />
        <path d="M11 54 Q16 49 21 50 M85 54 Q80 49 75 50" fill="none" stroke="#9c6536" strokeWidth="2.3" opacity="0.6" />
        <path d="M42 45 Q48.5 51 55 45" fill="none" stroke="#eab676" strokeWidth="2.2" opacity="0.7" />
      </g>
      <g data-part="arms" strokeLinecap="round" strokeLinejoin="round">
        <path d="M27 45 C19 48 15 59 17 69 C12 72 9 78 10 85 C11 94 19 96 29 96 C40 96 46 93 46 84 C46 78 43 73 41 70 L40 56" fill="#eab676" />
        <path d="M10 85 C10 80 13 76 17 75 C20 71 25 71 29 74 C34 71 40 73 43 77 Q46 81 46 84 C46 93 40 96 29 96 C19 96 11 94 10 85Z" fill="#fff3df" />
        <path d="M27 45 C19 48 15 59 17 69 C12 72 9 78 10 85 C11 94 19 96 29 96 C40 96 46 93 46 84 C46 78 43 73 41 70 L40 56" fill="none" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M22 95 Q19 89 23 85 M34 95 Q31 89 35 85" fill="none" stroke="#4a3426" strokeWidth="2.4" />
        <path d="M70 45 C78 48 82 59 80 69 C85 72 88 78 87 85 C86 94 78 96 68 96 C57 96 51 93 51 84 C51 78 54 73 56 70 L57 56" fill="#eab676" />
        <path d="M87 85 C87 80 84 76 80 75 C77 71 72 71 68 74 C63 71 57 73 54 77 Q51 81 51 84 C51 93 57 96 68 96 C78 96 86 94 87 85Z" fill="#fff3df" />
        <path d="M70 45 C78 48 82 59 80 69 C85 72 88 78 87 85 C86 94 78 96 68 96 C57 96 51 93 51 84 C51 78 54 73 56 70 L57 56" fill="none" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M63 95 Q66 89 62 85 M75 95 Q78 89 74 85" fill="none" stroke="#4a3426" strokeWidth="2.4" />
      </g>
      <g data-part="head" strokeLinecap="round" strokeLinejoin="round">
        <path d="M36 13 C28 9 20 15 18.5 25 C17 33 20 39 25 38 C31 37 33 31 34 24Z" fill="#9c6536" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M61 13 C69 9 77 15 78.5 25 C80 33 77 39 72 38 C66 37 64 31 63 24Z" fill="#9c6536" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M48.5 8 C36.5 8 28.5 15.5 28.5 26 C28.5 35.5 37 40.5 48.5 40.5 C60 40.5 68.5 35.5 68.5 26 C68.5 15.5 60.5 8 48.5 8Z" fill="#eab676" stroke="#4a3426" strokeWidth="3.2" />
        <ellipse cx="57.5" cy="22.8" rx="7.3" ry="7.5" fill="#d9964f" transform="rotate(18 57.5 22.8)" />
        <ellipse cx="48.5" cy="31.5" rx="10" ry="6.5" fill="#fff3df" />
        <ellipse cx="48.5" cy="28.8" rx="3.3" ry="2.3" fill="#4a3426" />
        <ellipse cx="35.4" cy="17.5" rx="2.7" ry="4.2" fill="rgba(255,255,255,0.6)" transform="rotate(-25 35.4 17.5)" />
      </g>
      <g data-part="face" transform="translate(48.5 24.2) scale(0.7)">
        <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <g transform="translate(-12 0)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(12 0)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <path d="M-5 11 Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="4.3" strokeLinecap="round" />
      </g>
      <g data-part="cap" transform="rotate(-7 48.5 8) translate(40.5 2.6) scale(0.8) scale(0.2)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" fill="#fff6e6" />
        <g clipPath="url(#puppy-cap-clip)">
          <circle cx="33" cy="35" r="8" fill="#8fd16a" />
          <circle cx="49" cy="22" r="8" fill="#ff9ecf" />
          <circle cx="65" cy="35" r="8" fill="#ffd23f" />
          <circle cx="48" cy="45" r="7" fill="#7cc8ff" />
        </g>
        <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" fill="none" stroke="#4a3426" strokeWidth="20" />
      </g>
      <g data-part="props" transform="scale(0.8)" stroke="#4a3426" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9.2" y="104" width="5.5" height="14" rx="1.5" fill="#9c6536" />
        <path d="M12 110 C6 111 2.5 107 4.5 102 C2.5 98 5 95 7 94 C7 88 16 87 17 94 C21 95 22 99 20 102 C23 107 18 111 12 110Z" fill="#8fd16a" />
        <path d="M7 100 Q7 96 11 96" fill="none" stroke="#fff6e6" strokeWidth="2.2" opacity="0.7" />
        <path d="M101 105 L110 97 L119 105 V118 H101Z" fill="#fff3df" />
        <path d="M106 118 V113 C106 107 114 107 114 113 V118Z" fill="#9c6536" />
        <path d="M98.5 105 L108.5 95.5 Q110 94 111.5 95.5 L121.5 105 L118 108 L110 101 L102 108Z" fill="#ff5a7a" />
      </g>
    </Svg>
  );
}

function GiantWhale(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="whale-body-clip">
          <path d="M3.7 56 C3.7 35 15.5 21 34 20 C50 19 60 23 69 34 C74.7 41 77.5 45.5 80.2 40 C82 36 81.7 30 81 26 L89 24 C94.5 46 91 65 78 79 C68 90 52 96 37.5 96 C16 96 3.7 81.5 3.7 56Z" />
        </clipPath>
        <clipPath id="whale-cap-clip">
          <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" />
        </clipPath>
      </defs>
      <g data-part="back" strokeLinejoin="round" strokeLinecap="round">
        <path d="M18 29 C17 22 14 18 8.5 16.5 C3.5 15 4.8 8.7 9.5 9 C14 9.3 17.8 13.8 19 18 C18.3 10.5 19.5 3.4 24 3.4 C28.5 3.4 29 7.7 26.5 10.5 C23 14.4 22.5 20 23.5 27Z" fill="#8fdcff" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M10 12.5 Q14 14 15.5 17 M23.5 7 Q21.5 10 21.5 13" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.8" />
        <path d="M6.5 22 C4 24.5 3.5 27 5.5 28 C8.6 29.5 10 25.5 6.5 22Z" fill="#8fdcff" stroke="#4a3426" strokeWidth="2.6" />
      </g>
      <g data-part="body" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.7 56 C3.7 35 15.5 21 34 20 C50 19 60 23 69 34 C74.7 41 77.5 45.5 80.2 40 C82 36 81.7 30 81 26 L89 24 C94.5 46 91 65 78 79 C68 90 52 96 37.5 96 C16 96 3.7 81.5 3.7 56Z" fill="#4f8fe0" />
        <g clipPath="url(#whale-body-clip)">
          <path d="M2 60 C22 66 47 69 67 60 C80 54 87 46 92 38 L96 92 L42 98 L4 92Z" fill="#dff1ff" />
          <g fill="none" stroke="#4f8fe0" strokeWidth="2.1" opacity="0.5">
            <path d="M12 68 Q15 80 25 87" />
            <path d="M24 69 C26 80 31 88 38 93" />
            <path d="M36 69 C38 81 43 89 50 94" />
            <path d="M48 68 Q52 82 63 89" />
            <path d="M61 65 Q67 77 76 80" />
          </g>
          <ellipse cx="53" cy="36.5" rx="4.6" ry="3.5" fill="#7cc8ff" transform="rotate(25 53 36.5)" />
          <circle cx="62.5" cy="43" r="3.1" fill="#7cc8ff" />
          <circle cx="52" cy="46" r="2.1" fill="#7cc8ff" />
          <circle cx="70.5" cy="49" r="1.8" fill="#7cc8ff" />
        </g>
        <path d="M3.7 56 C3.7 35 15.5 21 34 20 C50 19 60 23 69 34 C74.7 41 77.5 45.5 80.2 40 C82 36 81.7 30 81 26 L89 24 C94.5 46 91 65 78 79 C68 90 52 96 37.5 96 C16 96 3.7 81.5 3.7 56Z" fill="none" stroke="#4a3426" strokeWidth="3.2" />
      </g>
      <g data-part="arms" strokeLinejoin="round" strokeLinecap="round">
        <g transform="scale(0.8)">
          <path d="M106 23 C108 15 114 9 120 7 C123 21 119 32 107 38 C95 38 86 28 86 14 C95 14 102 17 106 23Z" fill="#4f8fe0" stroke="#4a3426" strokeWidth="3.2" />
          <path d="M92 21 Q96 29 102 32 M116 16 Q115 25 111 29" fill="none" stroke="#3f7cc9" strokeWidth="3" opacity="0.8" />
          <path d="M61 69 C71 64 84 72 95 83 C103 91 109 101 104 105 C98 110 82 106 70 98 C59 90 54 75 61 69Z" fill="#3f7cc9" stroke="#4a3426" strokeWidth="3.2" />
          <path d="M67 77 Q78 92 95 98" fill="none" stroke="#8fd3ff" strokeWidth="2.8" opacity="0.7" />
        </g>
      </g>
      <g data-part="head">
        <ellipse cx="14.3" cy="35.6" rx="4" ry="6.4" fill="rgba(255,255,255,0.6)" transform="rotate(34 14.3 35.6)" />
      </g>
      <g data-part="face" transform="translate(26.5 46.2) scale(0.8)">
        <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <g transform="translate(-12 0)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(12 0)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <path d="M-5 11 Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="3.8" strokeLinecap="round" />
      </g>
      <g data-part="cap" transform="rotate(-8 33 19) translate(25 14) scale(0.8) scale(0.2)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" fill="#c9f0fb" />
        <g clipPath="url(#whale-cap-clip)">
          <g fill="none" stroke="#3fb4d8" strokeWidth="3">
            <path d="M18 22 Q26 34 34 22 Q42 34 50 22 Q58 34 66 22 Q74 34 82 22" />
            <path d="M10 34 Q18 46 26 34 Q34 46 42 34 Q50 46 58 34 Q66 46 74 34 Q82 46 90 34" />
            <path d="M18 46 Q26 58 34 46 Q42 58 50 46 Q58 58 66 46 Q74 58 82 46" />
          </g>
          <circle cx="38" cy="29" r="4" fill="#ffffff" />
          <circle cx="55" cy="18" r="3" fill="#ffffff" />
          <circle cx="61" cy="42" r="4" fill="#ffffff" />
        </g>
        <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" fill="none" stroke="#4a3426" strokeWidth="20" />
      </g>
      <g data-part="props" transform="rotate(13 55 22) scale(0.8)" stroke="#4a3426" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M68 6 V28" fill="none" />
        <path d="M68 7 L55 24 H68Z" fill="#fff6e6" />
        <path d="M68 10 L79 24 H68Z" fill="#ffd23f" />
        <path d="M54 26 H81 L76 32 H60Z" fill="#ff5a7a" />
        <path d="M62 29 H73" fill="none" stroke="#ffffff" strokeWidth="1.8" />
      </g>
    </Svg>
  );
}

function GiantDino(_: ArtProps) {
  return (
    <Svg>
      <defs>
        <clipPath id="dino-cap-clip">
          <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" />
        </clipPath>
      </defs>
      <g data-part="back" strokeLinecap="round" strokeLinejoin="round">
        <g transform="scale(0.8)" fill="#ffb13b" stroke="#4a3426" strokeWidth="3.2">
          <path d="M32 31 L20 14 Q18 10 23 12 L42 20Z" />
          <path d="M58 20 L73 11 Q77 9 75 15 L68 31Z" />
          <path d="M64 40 L81 25 Q84 22 84 27 L85 50Z" />
          <path d="M82 48 L100 37 Q105 34 103 41 L98 65Z" />
          <path d="M96 64 L111 55 Q115 53 113 59 L107 79Z" />
        </g>
        <path d="M65 61 C80 68 89 59 94 49 Q96 45 96.5 51 C99 72 87 85 68 85Z" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M82 73 Q90 67 93 59" fill="none" stroke="#5fb54c" strokeWidth="2.6" />
        <circle cx="87" cy="65" r="2.3" fill="#5fb54c" />
      </g>
      <g data-part="body" strokeLinecap="round" strokeLinejoin="round">
        <path d="M39 29 C61 20 78 39 82 61 C86 78 72 89 53 90 C31 92 12 85 12 68 C12 51 21 36 39 29Z" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M37 39 C20 43 15 63 23 77 C31 90 54 91 65 79 C78 64 61 34 37 39Z" fill="#e3f7c8" />
        <path d="M26 51 Q37 56 49 53 M22 61 Q36 67 52 63 M23 72 Q38 78 53 73" fill="none" stroke="#7fd06b" strokeWidth="2.2" opacity="0.65" />
        <ellipse cx="73" cy="56" rx="3.4" ry="4.2" fill="#5fb54c" transform="rotate(-22 73 56)" />
        <circle cx="66" cy="34" r="2.1" fill="#5fb54c" />
        <path d="M23 74 C17 76 13 82 13 90 Q13 96 21 96 H39 C49 96 51 88 45 83 L42 80" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M21 95 Q20 90 24 87 M32 95 Q31 90 35 87" fill="none" stroke="#4a3426" strokeWidth="2.4" opacity="0.7" />
        <g transform="translate(69.5 77) rotate(25)">
          <path d="M-18 0 C-18 -12 -10 -20 0 -20 C11 -20 18 -12 18 0 C18 13 10 19.5 0 19.5 C-11 19.5 -18 13 -18 0Z" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
          <ellipse cx="0" cy="0.5" rx="14.3" ry="15.4" fill="#e3f7c8" />
          <ellipse cx="-8.3" cy="-5.6" rx="2.9" ry="3.7" fill="#5fb54c" transform="rotate(-18 -8.3 -5.6)" />
          <ellipse cx="0" cy="-8.2" rx="3.2" ry="3.8" fill="#5fb54c" />
          <ellipse cx="8.3" cy="-5.6" rx="2.9" ry="3.7" fill="#5fb54c" transform="rotate(18 8.3 -5.6)" />
          <ellipse cx="0" cy="5.5" rx="8.3" ry="6.4" fill="#5fb54c" />
        </g>
      </g>
      <g data-part="arms" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 43 C19 42 17 38 16 33 C15 26 10 24 6.5 27 C1.5 32 3 47 11 53 Q15 56 20 55" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M7.5 34 Q10 31 13 34" fill="none" stroke="#4a3426" strokeWidth="2" opacity="0.6" />
        <path d="M57 39 C64 38 71 43 70 49 C69 55 63 57 57 55 C52 54 50 50 54 47 L56 46" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M57 49 Q59 52 62 51" fill="none" stroke="#4a3426" strokeWidth="2" opacity="0.6" />
      </g>
      <g data-part="head" strokeLinecap="round" strokeLinejoin="round">
        <path d="M38.5 8.5 C27.5 8.5 19.2 16 19.2 26.4 C19.2 36.4 27 41 38.5 41 C50.2 41 58.2 36.2 58.2 26 C58.2 15.9 49 8.5 38.5 8.5Z" fill="#7fd06b" stroke="#4a3426" strokeWidth="3.2" />
        <circle cx="49.5" cy="16.8" r="3.2" fill="#5fb54c" />
        <circle cx="54" cy="22" r="1.8" fill="#5fb54c" />
        <circle cx="23.5" cy="23" r="2.3" fill="#5fb54c" />
        <ellipse cx="38.5" cy="32.2" rx="10.5" ry="6.7" fill="#e3f7c8" />
        <ellipse cx="36" cy="28.7" rx="0.9" ry="1.2" fill="#4a3426" opacity="0.6" />
        <ellipse cx="41" cy="28.7" rx="0.9" ry="1.2" fill="#4a3426" opacity="0.6" />
        <ellipse cx="26.3" cy="17.5" rx="2.9" ry="4.5" fill="rgba(255,255,255,0.6)" transform="rotate(-25 26.3 17.5)" />
      </g>
      <g data-part="face" transform="translate(38.5 24.2) scale(0.7)">
        <ellipse cx="-20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <ellipse cx="20" cy="8" rx="5" ry="3.4" fill="#ff8fab" opacity="0.55" />
        <g transform="translate(-12 0)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <g transform="translate(12 0)">
          <ellipse cx="0" cy="0" rx="4.6" ry="5.6" fill="#4a3426" />
          <circle cx="-1.6" cy="-2.2" r="1.9" fill="#fff" />
          <circle cx="1.8" cy="2" r="0.9" fill="#fff" opacity="0.8" />
        </g>
        <path d="M-5 11 Q0 16 5 11" fill="none" stroke="#4a3426" strokeWidth="4.3" strokeLinecap="round" />
      </g>
      <g data-part="cap" transform="rotate(7 38.5 8) translate(30.5 2.6) scale(0.8) scale(0.2)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" fill="#7c6ae6" />
        <g clipPath="url(#dino-cap-clip)">
          <path d="M43 17 L47 26 L57 27 L50 34 L52 44 L43 39 L34 44 L36 34 L29 27 L39 26Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
          <path d="M65 31 L67 36 L73 37 L69 41 L70 47 L65 44 L60 47 L61 41 L57 37 L63 36Z" fill="#ffd23f" stroke="#e8a51c" strokeWidth="1.4" />
          <circle cx="57" cy="21" r="3.2" fill="#ffffff" />
          <circle cx="27" cy="43" r="3" fill="#ffffff" />
          <circle cx="54" cy="46" r="2.5" fill="#ffffff" />
        </g>
        <path d="M16 61 L26 53 L34 61 L42 52 L50 60 L58 51 L66 59 L74 51 L84 59 C83 42 73 8 50 8 C27 8 17 44 16 61Z" fill="none" stroke="#4a3426" strokeWidth="20" />
      </g>
      <g data-part="props" transform="translate(14.5 67) rotate(-22) scale(0.8)" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="0" cy="0" rx="14.5" ry="4.7" fill="#ffd23f" stroke="#4a3426" strokeWidth="3.2" />
        <circle cx="0" cy="0" r="8.7" fill="#7c6ae6" stroke="#4a3426" strokeWidth="3.2" />
        <path d="M-5.5 -3 Q-4 -6 -1 -6" fill="none" stroke="#b58cf2" strokeWidth="2.5" />
        <path d="M-14.5 0 C-14.5 6 14.5 6 14.5 0 Q14.5 -1.5 11 -2.5 C13 1 -13 1 -11 -2.5 Q-14.5 -1.5 -14.5 0Z" fill="#ffd23f" stroke="#4a3426" strokeWidth="2.5" />
      </g>
    </Svg>
  );
}

/** 거인 친구 id → 그림 */
export const GIANT = {
  puppy: GiantPuppy,
  whale: GiantWhale,
  dino: GiantDino,
} as const;
