import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path
        d="M50 3
           C54.8 3 55 15.6 59 16.7 S68 9 72.3 11.5
           C76.5 13.9 71.5 22.7 74.4 25.6 S86.1 23.5 88.5 27.7
           C91 32 82.2 37 83.3 41 S97 45.2 97 50
           S84.4 55 83.3 59 S91 68 88.5 72.3
           C86.1 76.5 77.3 71.5 74.4 74.4 S76.5 86.1 72.3 88.5
           C68 91 63 82.2 59 83.3 S54.8 97 50 97
           S45 84.4 41 83.3 S32 91 27.7 88.5
           C23.5 86.1 28.5 77.3 25.6 74.4 S13.9 76.5 11.5 72.3
           C9 68 17.8 63 16.7 59 S3 54.8 3 50
           S15.6 45 16.7 41 S9 32 11.5 27.7
           C13.9 23.5 22.7 28.5 25.6 25.6 S23.5 13.9 27.7 11.5
           C32 9 37 17.8 41 16.7 S45.2 3 50 3 Z"
        fill="#ff9c32"
        {...stroke}
      />
      <circle cx="50" cy="50" r="30.5" fill="#ffca35" />
      <ellipse cx="50" cy="47.5" rx="30.5" ry="28" fill="#ffe56a" />
      <path d="M31 35 Q35 29 43 27" fill="none" stroke="#fff8cd" strokeWidth="4.2" strokeLinecap="round" />
      <Face x={50} y={49} mood={mood} look={look} />
    </Svg>
  );
}
