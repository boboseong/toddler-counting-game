import type { ComponentType } from "react";
import { AdventureIcon, Island, Planet, Tent } from "./adventure";
import { BlockStairsIcon } from "./blocks";
import { BearsIcon } from "./bears";
import { BABY } from "./babies";
import { GIANT } from "./giants";
import { ChickArt } from "./Chick";
import * as A from "./animals";
import { CrocIcon } from "./croc";
import { DentistIcon, ShinyTooth } from "./dentist";
import { PhotoIcon } from "./photo";
import { DollIcon } from "./dolls";
import { HiddenIcon } from "./hidden";
import { RaceIcon } from "./race";
import { PatternIcon } from "./laundry";
import { SquishIcon } from "./squish";
import { CompareIcon, HideIcon, HowManyIcon, ScoopIcon, SeesawIcon } from "./gameIcons";
import { SlideIcon } from "./slides";
import { WakeIcon } from "./wake";
import { BathIcon } from "./bath";
import { TowerIcon } from "./tower";
import { BeanIcon } from "./beans";
import * as F from "./food";
import * as FR from "./friends";
import * as IC from "./icons";
import * as I from "./items";
import * as SEA from "./sea";
import * as SP from "./space";
import { MeadowEgg, SeaEgg, SpaceEgg } from "./egg";
import * as V from "./vehicles";
import { PORORO_GUESTS } from "../lib/data";
import { PORORO_ART } from "./pororo";
import type { ArtProps, TapReaction } from "./types";

export interface ArtEntry {
  C: ComponentType<ArtProps>;
  /** 물건을 셀 때의 반응 */
  react?: TapReaction;
}

/**
 * 이모지 → 자체 제작 그림.
 * 여기에 등록만 하면 그 이모지를 쓰는 모든 화면(놀이·스티커북·손님·축하)에 그림이 나온다.
 */
export const ART: Record<string, ArtEntry> = {
  // 알에서 나오는 아기 친구 (ADVENTURE_BABIES 의 emoji 열쇠. 같은 동물의 평범한 그림과 따로 그린다)
  "baby-duck": { C: BABY.duck, react: "hop" },
  "baby-rabbit": { C: BABY.rabbit, react: "hop" },
  "baby-penguin": { C: BABY.penguin, react: "hop" },
  "baby-octopus": { C: BABY.octopus, react: "wiggle" },
  "baby-unicorn": { C: BABY.unicorn, react: "hop" },
  "baby-star": { C: BABY.star, react: "spin" },
  "baby-kitten": { C: BABY.kitten, react: "hop" },
  "baby-piglet": { C: BABY.piglet, react: "hop" },
  "baby-hedgehog": { C: BABY.hedgehog, react: "hop" },
  "baby-fox": { C: BABY.fox, react: "hop" },
  "baby-turtle": { C: BABY.turtle, react: "wiggle" },
  "baby-dolphin": { C: BABY.dolphin, react: "flip" },
  "baby-crab": { C: BABY.crab, react: "hop" },
  "baby-otter": { C: BABY.otter, react: "hop" },
  "baby-dragon": { C: BABY.dragon, react: "hop" },
  "baby-alien": { C: BABY.alien, react: "hop" },
  "baby-robot": { C: BABY.robot, react: "hop" },
  "baby-moonrabbit": { C: BABY.moonrabbit, react: "hop" },
  // 거인 친구 (ADVENTURE_BABIES 의 giant-<id> 열쇠)
  "giant-puppy": { C: GIANT.puppy, react: "hop" },
  "giant-whale": { C: GIANT.whale, react: "wiggle" },
  "giant-dino": { C: GIANT.dino, react: "hop" },
  "🐥": { C: ChickArt, react: "hop" },
  "🐤": { C: ChickArt, react: "hop" },
  // 계단을 오르고 버스를 타는 동물
  "🐰": { C: A.critter(A.RABBIT), react: "hop" },
  "🐵": { C: A.critter(A.MONKEY), react: "hop" },
  "🐒": { C: A.critter(A.MONKEY), react: "hop" },
  "🐶": { C: A.critter(A.DOG), react: "hop" },
  "🐼": { C: A.critter(A.PANDA), react: "hop" },
  "🐱": { C: A.critter(A.CAT), react: "hop" },
  "🐘": { C: A.critter(A.ELEPHANT), react: "hop" },
  "🐻": { C: A.critter(A.BEAR), react: "hop" },
  "🐿️": { C: A.critter(A.SQUIRREL), react: "hop" },
  "🐔": { C: A.critter(A.CHICKEN), react: "hop" },
  "🐭": { C: A.critter(A.MOUSE), react: "hop" },
  "🐨": { C: A.critter(A.KOALA), react: "hop" },
  "🐷": { C: A.critter(A.PIG), react: "hop" },
  // 스티커 친구
  "🦁": { C: A.critter(A.LION), react: "hop" },
  "🐯": { C: A.critter(A.TIGER), react: "hop" },
  "🦊": { C: A.critter(A.FOX), react: "hop" },
  "🐮": { C: A.critter(A.COW), react: "hop" },
  "🐹": { C: A.critter(A.HAMSTER), react: "hop" },
  "🐸": { C: A.critter(FR.FROG), react: "hop" },
  "🦄": { C: A.critter(FR.UNICORN), react: "hop" },
  "🐧": { C: A.critter(FR.PENGUIN), react: "hop" },
  "🦖": { C: A.critter(FR.DINO), react: "hop" },
  "🦉": { C: A.critter(FR.OWL), react: "hop" },
  "🦒": { C: A.critter(FR.GIRAFFE), react: "hop" },
  "🦓": { C: A.critter(FR.ZEBRA), react: "hop" },
  "🦩": { C: FR.Flamingo, react: "hop" },
  "🐴": { C: A.critter(FR.HORSE), react: "hop" },
  "🐑": { C: A.critter(FR.SHEEP), react: "hop" },
  "🐐": { C: A.critter(FR.GOAT), react: "hop" },
  "🦙": { C: A.critter(FR.LLAMA), react: "hop" },
  "🦔": { C: A.critter(FR.HEDGEHOG), react: "hop" },
  "🦝": { C: A.critter(FR.RACCOON), react: "hop" },
  "🦦": { C: A.critter(FR.OTTER), react: "hop" },
  "🦜": { C: A.critter(FR.PARROT), react: "hop" },
  "🦚": { C: A.critter(FR.PEACOCK), react: "hop" },
  "🦘": { C: A.critter(FR.KANGAROO), react: "hop" },
  "🦥": { C: A.critter(FR.SLOTH), react: "wiggle" },
  "🐊": { C: A.critter(FR.CROCODILE), react: "hop" },
  "🦛": { C: A.critter(FR.HIPPO), react: "hop" },
  "🦏": { C: A.critter(FR.RHINO), react: "hop" },
  "🦍": { C: A.critter(FR.GORILLA), react: "hop" },
  "🦌": { C: A.critter(FR.DEER), react: "hop" },
  // 바다 친구
  "🐙": { C: SEA.Octopus, react: "wiggle" },
  "🐬": { C: SEA.Dolphin, react: "flip" },
  "🐳": { C: SEA.Whale, react: "wiggle" },
  "🐠": { C: SEA.TropicalFish, react: "flip" },
  "🦀": { C: SEA.Crab, react: "hop" },
  // 먹을 것
  "🍎": { C: F.Apple, react: "bounce" },
  "🍊": { C: F.Orange, react: "bounce" },
  "🍑": { C: F.Peach, react: "bounce" },
  "🍓": { C: F.Strawberry, react: "bounce" },
  "🍌": { C: F.Banana, react: "wiggle" },
  "🍒": { C: F.Cherry, react: "bounce" },
  "🥕": { C: F.Carrot, react: "wiggle" },
  "🍪": { C: F.Cookie, react: "spin" },
  "🍩": { C: F.Donut, react: "spin" },
  "🧁": { C: F.Cupcake, react: "bounce" },
  "🍦": { C: F.IceCream, react: "wiggle" },
  "🍭": { C: F.Lollipop, react: "spin" },
  "🎋": { C: F.Bamboo, react: "wiggle" },
  "🌰": { C: F.Acorn, react: "bounce" },
  "🌽": { C: F.Corn, react: "wiggle" },
  "🧀": { C: F.Cheese, react: "bounce" },
  "🍃": { C: F.LeafArt, react: "spin" },
  "🍖": { C: F.Meat, react: "wiggle" },
  "🍇": { C: F.Grape, react: "bounce" },
  "🦐": { C: F.Shrimp, react: "flip" },
  "🌸": { C: F.Blossom, react: "bloom" },
  "🍉": { C: F.Watermelon, react: "bounce" },
  "🐛": { C: F.Caterpillar, react: "hop" },
  "🐟": { C: F.Fish, react: "flip" },
  // 장난감 · 탈것 · 작은 동물 · 꽃 · 하늘
  "⭐": { C: I.Star, react: "spin" },
  "🌟": { C: I.GoldStar, react: "spin" },
  "🎈": { C: I.Balloon, react: "wiggle" },
  "⚽": { C: I.Ball, react: "spin" },
  "🎁": { C: I.Gift, react: "wiggle" },
  "🧸": { C: I.Teddy, react: "hop" },
  "🍄": { C: I.Mushroom, react: "bounce" },
  "🚗": { C: I.Car, react: "drive" },
  "🚌": { C: I.Bus, react: "drive" },
  "🚀": { C: I.Rocket, react: "hop" },
  "✈️": { C: I.Plane, react: "drive" },
  "🚒": { C: V.FireTruck, react: "drive" },
  "🚓": { C: V.PoliceCar, react: "drive" },
  "🚑": { C: V.Ambulance, react: "drive" },
  "🚜": { C: V.Tractor, react: "drive" },
  "🚂": { C: V.Train, react: "drive" },
  "🚁": { C: V.Helicopter, react: "hop" },
  "⛵": { C: V.Sailboat, react: "wiggle" },
  "🚲": { C: V.Bicycle, react: "drive" },
  "🛵": { C: V.Scooter, react: "drive" },
  "🚕": { C: V.Taxi, react: "drive" },
  "🚚": { C: V.Truck, react: "drive" },
  "🏎️": { C: V.RaceCar, react: "drive" },
  "🛸": { C: V.Ufo, react: "spin" },
  "🚠": { C: V.CableCar, react: "wiggle" },
  "🚤": { C: V.Speedboat, react: "drive" },
  "🛴": { C: V.KickScooter, react: "drive" },
  "🚃": { C: V.Tram, react: "drive" },
  "🚢": { C: V.Ship, react: "wiggle" },
  "🛶": { C: V.Canoe, react: "wiggle" },
  "🚅": { C: V.BulletTrain, react: "drive" },
  "🐞": { C: I.Ladybug, react: "hop" },
  "🦋": { C: I.Butterfly, react: "hop" },
  "🐝": { C: I.Bee, react: "hop" },
  "🐌": { C: I.Snail, react: "wiggle" },
  "🦆": { C: I.Duck, react: "hop" },
  "🌼": { C: I.Daisy, react: "bloom" },
  "🌷": { C: I.Tulip, react: "bloom" },
  "🥚": { C: I.Egg, react: "wiggle" },
  "☁️": { C: I.Cloud, react: "bounce" },
  "☀️": { C: I.Sun, react: "spin" },
  "🌙": { C: I.Moon, react: "wiggle" },
  "💖": { C: I.Heart, react: "bounce" },
  "🐢": { C: I.Turtle, react: "wiggle" },
  "🌈": { C: I.Rainbow, react: "bounce" },
  // 놀이 아이콘 · 버튼 · 안내 표시
  "🫧": { C: IC.Bubbles },
  "🔢": { C: IC.Numbers },
  "🎠": { C: IC.Carousel },
  "🛗": { C: IC.Elevator },
  "🪜": { C: IC.Stairs },
  "📱": { C: IC.MobilePhone },
  "📞": { C: IC.Handset },
  "⌫": { C: IC.Backspace },
  "🤲": { C: IC.ShareHands },
  "⚖️": { C: IC.FairPlates },
  // 배고픈 악어 놀이 카드 (스티커 악어 "🐊" 와 따로)
  "🐊🍪": { C: CrocIcon },
  // 치과 놀이 카드 · 다 닦은 뒤 칭찬 그림
  "🦷🪥": { C: DentistIcon },
  "🦷": { C: ShinyTooth, react: "hop" },
  // 계단 만들기 놀이 카드 (숫자가 적힌 깡충깡충 계단 "🪜" 과 따로)
  "🧱⭐": { C: BlockStairsIcon },
  // 곰 세 마리 놀이 카드 (스티커 곰 "🐻" 와 따로)
  "🐻🥣": { C: BearsIcon },
  // 단체 사진 찰칵 놀이 카드 · 사진을 찍은 뒤 칭찬 그림
  "📸": { C: PhotoIcon, react: "hop" },
  // 인형 속 인형 놀이 카드 · 다 넣은 뒤 칭찬 그림
  "🪆": { C: DollIcon, react: "hop" },
  "🔎": { C: HiddenIcon },
  // 달리기 시합 놀이 카드
  "🏁": { C: RaceIcon },
  // 빨래 널기 놀이 카드
  "👚": { C: PatternIcon },
  // 말랑말랑 코끼리
  "🐘💧": { C: SquishIcon },
  // 숫자 미끄럼틀
  "🛝": { C: SlideIcon },
  // 기우뚱 시소
  "🛝🐻": { C: SeesawIcon },
  "🔢☂️": { C: HowManyIcon },
  // 몇 마리일까?
  "🌳🐰": { C: HideIcon },
  // 누가 도와줄까?
  "🐶🌉": { C: CompareIcon },
  // 잠꾸러기 숫자
  "🌙💤": { C: WakeIcon },
  // 아이스크림 하나 더
  "🍦➕": { C: ScoopIcon },
  "🛁": { C: BathIcon },
  // 와르르 친구 탑
  "🐻🐷🐸": { C: TowerIcon },
  // 쑥쑥 콩나무
  "🌱🫛": { C: BeanIcon },
  // 모험 떠나기 카드 · 정류장 사이의 자리(풀밭 천막 · 바다 섬) · 우주 꾸밈
  "🗺️": { C: AdventureIcon },
  "⛺": { C: Tent },
  "🏝️": { C: Island },
  "🪐": { C: Planet },
  // 모험의 알 (풀밭 · 바다 · 우주) · 우주 알에서 나오는 친구들 (다른 친구는 위의 동물 그림을 쓴다)
  "🥚🌼": { C: MeadowEgg },
  "🥚🐚": { C: SeaEgg },
  "🥚✨": { C: SpaceEgg },
  "🐉": { C: A.critter(SP.DRAGON), react: "hop" },
  "👽": { C: A.critter(SP.ALIEN), react: "hop" },
  "🤖": { C: A.critter(SP.ROBOT), react: "hop" },
  "🐰🌙": { C: A.critter(SP.MOON_RABBIT), react: "hop" },
  "👂": { C: IC.EarIcon },
  "👆": { C: IC.PointUp },
  "👋": { C: IC.WaveHand },
  "👏": { C: IC.Clap },
  "🐾": { C: IC.Paws },
  "🏠": { C: IC.House },
  "🏡": { C: IC.HouseGarden },
  "📒": { C: IC.StickerBookIcon },
  "🎉": { C: IC.Party },
  "✨": { C: IC.Sparkles },
  "⏰": { C: IC.AlarmClock },
  "📊": { C: IC.BarChart },
  "💡": { C: IC.Bulb },
  "⚙️": { C: IC.Gear },
  "❔": { C: IC.Question },
  "▶": { C: IC.Play },
  "✔": { C: IC.Check },
  // 뽀로로와 친구들: 이모지가 없어서 "pororo:이름" 열쇠로 찾는다 (lib/data.ts 의 PORORO_GUESTS)
  ...Object.fromEntries(PORORO_GUESTS.map((g) => [g.emoji, { C: PORORO_ART[g.name].C, react: "hop" as const }])),
};
