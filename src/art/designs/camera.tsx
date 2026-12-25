import { Face } from "../Face";
import { stroke } from "../palette";
import { Svg } from "../Svg";
import type { ArtProps } from "../types";

const body = "M5 44 Q5 26 23 26 H30 C39 26 36 9 46 9 H62 C72 9 69 26 78 26 Q95 26 95 44 V73 Q95 91 77 91 H23 Q5 91 5 73 Z";

export default function Design({ mood = "idle", look, flash = false }: ArtProps & { flash?: boolean }) {
  return (
    <Svg>
      <rect x="14" y="16" width="18" height="16" rx="6" fill="#ff7069" {...stroke} />
      <path d={body} fill="#ffcf46" />
      <path d="M5 62 C20 72 79 76 95 61 V73 Q95 91 77 91 H23 Q5 91 5 73 Z" fill="#ffa329" />
      <path d={body} fill="none" {...stroke} />
      <path d="M12 43 Q12 33 23 33" fill="none" stroke="#fff3a8" strokeWidth="4" strokeLinecap="round" />
      <rect x="12" y="51" width="5" height="20" rx="2.5" fill="#ee8a22" />
      <rect x="43" y="15" width="22" height="9" rx="3.5" fill="#fff7d9" {...stroke} strokeWidth="2.4" />
      <path d="M50 16.2 H55 L51 22.8 H46Z" fill="#ffdf88" />
      <circle cx="83" cy="39" r="4" fill="#fffaf1" {...stroke} strokeWidth="2.4" />
      <circle cx="51" cy="57" r="28" fill="#fff9e9" {...stroke} />
      <circle cx="51" cy="57" r="22" fill="#78ddfa" />
      <path d="M29 57 A22 22 0 0 0 73 57 Q51 87 29 57Z" fill="#3ab1ec" />
      <circle cx="51" cy="57" r="22" fill="none" {...stroke} strokeWidth="2.5" />
      <path d="M41 43 Q45 40 51 40" fill="none" stroke="#e1faff" strokeWidth="3.8" strokeLinecap="round" />
      <Face x={51} y={55} s={0.72} eyeScale={1.1} mouthDy={1.5} mouthScale={[1.2, 1.15]} mood={mood} look={look} />
      {flash && (
        <path d="M54 2 Q56 17 71 19 Q56 21 54 36 Q52 21 37 19 Q52 17 54 2Z" fill="#fff" {...stroke} stroke="#ffdf46" strokeWidth="2" />
      )}
    </Svg>
  );
}
