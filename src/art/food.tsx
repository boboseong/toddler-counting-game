import Fish from "./designs/fish";
import Shrimp from "./designs/shrimp";
import Apple from "./designs/apple";
import Orange from "./designs/orange";
import Peach from "./designs/peach";
import Strawberry from "./designs/strawberry";
import Banana from "./designs/banana";
import Cherry from "./designs/cherry";
import Carrot from "./designs/carrot";
import Cookie from "./designs/cookie";
import Donut from "./designs/donut";
import Cupcake from "./designs/cupcake";
import IceCream from "./designs/ice-cream";
import Lollipop from "./designs/lollipop";
import Bamboo from "./designs/bamboo";
import Acorn from "./designs/acorn";
import Corn from "./designs/corn";
import Cheese from "./designs/cheese";
import LeafArt from "./designs/leaf-art";
import Meat from "./designs/meat";
import Grape from "./designs/grape";
import Blossom from "./designs/blossom";
import Watermelon from "./designs/watermelon";
import { Face } from "./Face";
import { Svg } from "./Svg";
import { INK, LINE, stroke } from "./palette";
import type { ArtProps } from "./types";

/*
 * 먹이·셀 물건 중 먹을 것. 대부분 작은 얼굴이 있어서 세면 웃는다.
 * (셀 때 "happy", 기본은 "idle")
 */

const thin = { ...stroke, strokeWidth: LINE * 0.8 };

export { Apple };

export { Orange };

export { Peach };

export { Strawberry };

export { Banana };

export { Cherry };

export { Carrot };

export { Cookie };

export { Donut };

export { Cupcake };

export { IceCream };

export { Lollipop };

export { Bamboo };

export { Acorn };

export { Corn };

export { Cheese };

export { LeafArt };

export { Meat };

export { Grape };

export { Shrimp };

export { Blossom };

export { Watermelon };

export function Caterpillar({ mood, look }: ArtProps) {
  return (
    <Svg>
      {[18, 32, 46, 60].map((x, i) => (
        <circle key={x} cx={x} cy={64 - (i % 2) * 6} r="12" fill={i % 2 ? "#9be15d" : "#7bd148"} {...thin} />
      ))}
      <circle cx="76" cy="50" r="17" fill="#8fe05a" {...stroke} />
      <path d="M70 34 C 66 24 64 20 60 20 M82 34 C 86 24 88 20 92 20" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <circle cx="60" cy="20" r="3" fill="#ff7b93" />
      <circle cx="92" cy="20" r="3" fill="#ff7b93" />
      <Face x={76} y={50} s={0.55} mood={mood} look={look} />
    </Svg>
  );
}

export { Fish };
