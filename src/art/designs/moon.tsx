import { Face } from "../Face";
import { Svg } from "../Svg";
import { stroke } from "../palette";
import type { ArtProps } from "../types";

const upperCurve = `M84.5 60.4
  C66 64.5 50 51.8 50 33.5
  C50 26.8 52.2 21 55.4 15.5
  C58 11.1 55.6 7 50 7
  C26.5 7 8.5 26.5 8.5 50`;

const crescent = `${upperCurve}
  C8.5 74 27.5 93 51.5 93
  C69 93 84 83 91.5 68
  C93.8 63 90 59.2 84.5 60.4Z`;

export default function Design({ mood, look }: ArtProps) {
  return (
    <Svg>
      <path d={crescent} fill="#ffcc5d" />
      <path
        d={`${upperCurve} C8.5 68 27 84 49 84 C65 84 81 76 89 61 Q87.5 59.8 84.5 60.4Z`}
        fill="#ffea92"
      />
      <path d={crescent} fill="none" {...stroke} />
      <path d="M19 36 Q24 22 39 17" fill="none" stroke="#fff9d7" strokeWidth={5} strokeLinecap="round" />
      <g fill="#ffcf63">
        <ellipse cx={62} cy={72} rx={5.3} ry={4} transform="rotate(-22 62 72)" />
        <circle cx={51} cy={76} r={2.4} />
      </g>
      <Face x={34} y={53} s={0.76} mood={mood ?? "sleepy"} look={look} />
    </Svg>
  );
}
