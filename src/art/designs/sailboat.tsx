import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const foresail = "M47 6 Q50 6 53 9 C72 20 84 35 87 50 Q88 54 83 54 Q66 52 47 55 Z";
const mainsail = "M47 24 Q47 21 44 23 C28 30 17 40 13 51 Q12 55 17 54 Q31 52 47 55 Z";
const hull = "M9 60 Q51 65 91 59 C95 58 96 61 95 65 C89 85 74 95 53 95 H42 C22 95 10 83 5 65 Q4 59 9 60 Z";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d="M47 6 V64" {...stroke} />
      <path d="M47 6 Q37 3 26 9 Q24 10 27 12 Q37 15 47 16 Z" fill="#ff6158" {...stroke} />

      <path d={mainsail} fill="#ffe276" />
      <path d="M13 51 Q30 46 40 32 Q38 43 30 49 Q38 49 47 47 V55 Q31 52 17 54 Q12 55 13 51" fill="#ffc340" />
      <path d="M24 43 Q29 37 36 34" fill="none" stroke="#fff6be" strokeWidth="3" strokeLinecap="round" />
      <path d={mainsail} fill="none" {...stroke} />

      <path d={foresail} fill="#fffdf5" />
      <path d="M52 9 Q78 30 77 49 Q61 49 47 55 Q66 52 83 54 Q88 54 87 50 C84 35 72 20 52 9" fill="#ccecf8" />
      <path d="M47 34 Q64 30 82 36 Q84 40 85 45 Q66 39 47 43 Z" fill="#65c4eb" />
      <path d={foresail} fill="none" {...stroke} />

      <path d={hull} fill="#ff975e" />
      <path d="M5 65 C15 82 26 90 44 90 H55 C72 90 86 80 95 65 C89 85 74 95 53 95 H42 C22 95 10 83 5 65" fill="#f9714f" />
      <path d="M9 60 Q51 65 91 59 C95 58 96 61 95 65 Q53 72 5 65 Q4 59 9 60" fill="#ffca86" />
      <path d="M14 65 Q18 65.5 24 66" fill="none" stroke="#fff4d5" strokeWidth="2.6" strokeLinecap="round" />
      <path d={hull} fill="none" {...stroke} />
      <Face
        x={51}
        y={mood === "hmm" ? 78 : 75}
        s={0.84}
        eyeGap={13}
        mouthDy={mood === "hungry" ? -2 : 0}
        mood={mood}
        look={look}
      />
    </Svg>
  );
}
