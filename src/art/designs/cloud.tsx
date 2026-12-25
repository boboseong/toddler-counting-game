import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const crown = "M17 44 C16 32 27 24 38 30 C47 7 80 14 79 39";
const cloud = `${crown} C101 40 102 71 81 76 Q73 78 67 75 C60 85 40 85 32 76 C22 81 5 75 5 60 Q5 48 17 44 Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={cloud} fill="#b9e4fa" />
      <path
        d={`${crown} C93 40 96 58 84 66 Q77 71 67 67 C60 78 41 78 33 68 C21 76 5 68 5 60 Q5 48 17 44 Z`}
        fill="#f6fcff"
      />
      <path d="M17 44 C16 32 27 24 38 30 Q36 34 37 40 C33 34 23 34 17 44 Z" fill="#def3ff" />
      <path d="M79 39 C75 39 71 41 68 46 Q79 41 87 49 Q85 41 79 39 Z" fill="#def3ff" />
      <path d="M44 32 C48 22 61 19 67 26 C59 24 50 29 46 34 Q43 36 44 32 Z" fill="#fff" />
      <path d={cloud} fill="none" {...stroke} />
      <Face x={50} y={51} s={0.96} mood={mood} look={look} />
    </Svg>
  );
}
