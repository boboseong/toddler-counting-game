import { type CritterSpec } from "../Critter";
import { stroke } from "../palette";
import { HARRY } from "../guestBase";

function Wing() {
  return (
    <>
      <path
        d="M35 81 C25 84 14 81 9 75 C6 71 8 68 12 68
           C5 64 2 58 3.5 55 C4.5 52.5 7 52 10 54
           C6 46 7.5 40 11 40.5 C16 41 17 51 26 57 L37 69 Z"
        fill="#d41f7c"
        {...stroke}
      />
      <path
        d="M10 44 C12 41 14 51 23 57 L29 68
           C22 67 14 62 11 58 C14 59 16 59 17 59 Q9 50 10 44"
        fill="#fa609e"
      />
    </>
  );
}

export const spec: CritterSpec = {
  ...HARRY,
  back: (
    <>
      <g className="flap" style={{ transformOrigin: "100% 80%" }}>
        <Wing />
      </g>
      <g className="flap-r" style={{ transformOrigin: "0% 80%" }}>
        <g transform="translate(100 0) scale(-1 1)">
          <Wing />
        </g>
      </g>
    </>
  ),
  crown: null,
  head: (
    <g>
      <path
        d="M43 16 C41 9 45 2.5 50 3 C54 3.5 50 9 52 13
           C55 7 63 5.5 64 9 C65 11.5 60 13 59 17
           C72 20 80 32 80 48 C80 64 66.5 72 50 72
           C33.5 72 20 64 20 48 C20 31 29 19 43 16 Z"
        fill={HARRY.fur}
        {...stroke}
      />
      <path
        d="M24 43 C24 30 34 19 49 19 C61 19 69 25 73 33
           C61 25 38 25 24 43"
        fill="#fb579e"
      />
      <path d="M31.5 30 Q35 25 41.5 23" fill="none" stroke="#ffb3d5" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  marks: (
    <>
      <path
        d="M22 51 C27 43 42 43 50 51 C58 43 73 43 78 51
           C76.5 63 65 70.4 50 70.4 C35 70.4 23.5 63 22 51"
        fill={HARRY.light}
      />
      {[39.2, 60.8].map((x) => (
        <ellipse key={x} cx={x} cy="42" rx="9.2" ry="10" fill="#fff" />
      ))}
      <ellipse cx="32" cy="55" rx="4.5" ry="2.8" fill="#ffa396" />
      <ellipse cx="68" cy="55" rx="4.5" ry="2.8" fill="#ffa396" />
    </>
  ),
  belly: (
    <>
      <path d="M33 71 Q50 66 67 71 Q65 79 54 81 L53 93 H47 L46 81 Q35 79 33 71" fill="#fff" />
      <path
        d="M50 78 C38 70 37 76 38.5 83.5 C39.5 87 43 86 50 82
           C57 86 60.5 87 61.5 83.5 C63 76 62 70 50 78 Z"
        fill="#ae6ee3"
        {...stroke}
        strokeWidth="2"
      />
      <circle cx="50" cy="80" r="3.6" fill="#8944b9" {...stroke} strokeWidth="1.6" />
    </>
  ),
};
