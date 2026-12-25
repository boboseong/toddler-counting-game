import GiantPuppy from "./designs/giant-puppy";
import GiantDino from "./designs/giant-dino";
// 자동 생성 (model-compare/scripts/svg-to-babies.mjs). 손으로 고치지 말고 스크립트를 고쳐 다시 만든다.
// 모험 떠나기에서 알에서 나오는 거인 친구 그림 (registry 의 'giant-' 열쇠). 얼굴은 그린 그대로 쓴다.
import { Svg } from "./Svg";
import type { ArtProps } from "./types";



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



/** 거인 친구 id → 그림 */
export const GIANT = {
  puppy: GiantPuppy,
  whale: GiantWhale,
  dino: GiantDino,
} as const;
