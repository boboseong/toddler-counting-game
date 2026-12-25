import { GAME_IDS, LEVELS_VERSION, MAX_LEVELS, isFollowGame, type GameId } from "../lib/data";
import type { FeedbackSnapshot } from "../lib/feedbackModel";
import { CELL, emptyCell, type Cell, type LevelMove, type PulseDay, type PulseEnv } from "../lib/pulseModel";
import { shiftDay, statsDay } from "../lib/days";
import type { Mode } from "../lib/stats";
import type { Backend, FeedbackDoc, PulseDoc } from "./types";

/**
 * 연습용 자료 (admin.html?demo): 서버에 닿지 않고, 지어낸 기기 40여 대의 두 달 치 요약과 의견으로 화면을 보여 준다.
 * 진짜 사용자의 기록이 아니다.
 */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NUMBER_GAMES: GameId[] = ["howmany", "dentist", "find", "hidden", "elevator", "share", "bus", "hideseek", "wake", "bath"];
const BASE_SEC: Partial<Record<GameId, number>> = {
  tap: 14, bubbles: 16, howmany: 13, stairs: 22, find: 9, elevator: 12, dial: 18, share: 24, bus: 26, fair: 28,
  croc: 11, dentist: 20, blocks: 30, bears: 21, photo: 27, dolls: 25, hidden: 24, race: 26, pattern: 22,
  squish: 17, seesaw: 11, hideseek: 14, compare: 12, wake: 18, scoop: 22, bath: 19, tower: 23, beans: 26,
};
/** 놀이마다의 쉬움 (높을수록 쉽다) · 일부러 어렵게 · 쉽게 만든 단계 */
const EASE: Partial<Record<GameId, number>> = {
  howmany: 0.9, stairs: 0.8, find: 0.86, elevator: 0.84, dial: 0.74, share: 0.78, bus: 0.72, fair: 0.7, croc: 0.88,
  dentist: 0.82, blocks: 0.76, bears: 0.8, photo: 0.74, dolls: 0.78, hidden: 0.85, race: 0.8, pattern: 0.8,
  squish: 0.82, seesaw: 0.84, hideseek: 0.84, compare: 0.86, wake: 0.85, scoop: 0.84, bath: 0.82, tower: 0.82, beans: 0.82,
};
const BUMPS: Record<string, number> = {
  "find:4": -0.34, "find:5": -0.2, "share:3": -0.3, "bus:2": -0.26, "fair:3": -0.22, "dial:4": -0.25,
  "howmany:1": 0.09, "howmany:2": 0.08, "croc:1": 0.11, "croc:2": 0.1, "elevator:1": 0.13, "dolls:1": 0.16,
};

function chance(game: GameId, level: number, skill: number): number {
  const base = (EASE[game] ?? 0.8) + (BUMPS[`${game}:${level}`] ?? 0);
  return Math.max(0.12, Math.min(0.995, base - (level - 1) * 0.035 + skill));
}

function makeId(r: () => number): string {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  let s = "";
  for (let i = 0; i < 22; i++) s += abc[Math.floor(r() * 64)];
  return s;
}

const DAYS = 63;

function versionOn(daysAgo: number, lag: number): string {
  const d = daysAgo + lag;
  return d > 34 ? "1.37.0" : d > 12 ? "1.37.1" : "1.38.0";
}

export function demoData(today = statsDay()): { pulse: PulseDoc[]; feedback: FeedbackDoc[] } {
  const r = rng(20261216);
  const pulse: PulseDoc[] = [];
  const leveled = GAME_IDS.filter((g) => !isFollowGame(g));
  const ids: string[] = [];

  for (let n = 0; n < 44; n++) {
    const id = makeId(r);
    ids.push(id);
    const startAgo = Math.floor(DAYS * Math.pow(r(), 0.7));
    const keen = 0.3 + r() * 0.6;
    // 셋에 하나는 며칠 하고 그만둔다
    const quitAfter = r() < 0.34 ? 2 + Math.floor(r() * 9) : Infinity;
    const skill = (r() - 0.5) * 0.22;
    const lag = Math.floor(r() * 6);
    const touchKind = r();
    const env: PulseEnv = {
      k: touchKind < 0.62 ? "phone" : touchKind < 0.93 ? "tablet" : "pc",
      os: touchKind >= 0.93 ? "etc" : r() < 0.55 ? "android" : "ios",
      pwa: r() < 0.45 ? 1 : 0,
      acct: r() < 0.25 ? 1 : 0,
    };
    const levels: Partial<Record<GameId, number>> = {};
    const recent: Partial<Record<GameId, boolean[]>> = {};
    const favorite = leveled[Math.floor(r() * leveled.length)];

    for (let ago = startAgo; ago >= 0; ago--) {
      const since = startAgo - ago;
      if (since > quitAfter) break;
      if (since > 0 && r() > keen) continue;
      const g: PulseDay["g"] = {};
      const m: PulseDay["m"] = {};
      const q: NonNullable<PulseDay["q"]> = {};
      const w: NonNullable<PulseDay["w"]> = {};
      const moves = new Map<string, number>();
      const c: NonNullable<PulseDay["c"]> = {};
      let sec = 0;
      let stars = 0;
      const plays = 2 + Math.floor(r() * 5);
      for (let k = 0; k < plays; k++) {
        const pick = r();
        const game: GameId = pick < 0.16 ? "tap" : pick < 0.27 ? "bubbles" : pick < 0.45 ? favorite : leveled[Math.floor(r() * leveled.length)];
        const mode: Mode = r() < 0.5 ? "f" : r() < 0.6 ? "c" : r() < 0.9 ? "a" : "r";
        const rounds = 2 + Math.floor(r() * 7);
        for (let i = 0; i < rounds; i++) {
          const follow = isFollowGame(game);
          const level = follow ? 0 : (levels[game] ?? 1);
          const cell: Cell = ((g[game] ??= {})[String(level)] ??= emptyCell());
          const p = follow ? 0.97 : chance(game, level, skill);
          const roll = r();
          const base = BASE_SEC[game] ?? 18;
          if (r() < (follow ? 0.02 : 0.03 + (1 - p) * 0.25)) {
            cell[CELL.x] += 1;
            cell[CELL.sec] += Math.round(base * 0.5);
            sec += base * 0.5;
            continue;
          }
          const clean = roll < p;
          const o: "c" | "h" | "s" = clean ? "c" : roll < p + (1 - p) * 0.4 ? "h" : "s";
          const took = Math.round(base * (0.75 + r() * 0.5) * (o === "c" ? 1 : o === "h" ? 1.6 : 2.1) * (1 + level * 0.04));
          cell[CELL[o]] += 1;
          cell[CELL.n] += 1;
          cell[CELL.sec] += took;
          sec += took;
          stars += 1;
          m[mode] = (m[mode] ?? 0) + 1;
          if (mode === "f") cell[CELL.f] += 1;
          if (follow) continue;
          cell[CELL.k] += 1;
          if (clean) cell[CELL.kc] += 1;
          if (NUMBER_GAMES.includes(game)) {
            const num = 1 + Math.floor(r() * Math.min(10, level + 2));
            const row = ((q[game] ??= []).find((x) => x[0] === num) ?? (q[game]!.push([num, 0, 0]), q[game]![q[game]!.length - 1]));
            row[1] += 1;
            if (clean) row[2] += 1;
            if (!clean) {
              const picked = num === 6 && r() < 0.5 ? 9 : num === 9 && r() < 0.5 ? 6 : Math.max(1, num + (r() < 0.6 ? 1 : -1));
              if (picked !== num) {
                const wr = ((w[game] ??= []).find((x) => x[0] === num && x[1] === picked) ?? (w[game]!.push([num, picked, 0]), w[game]![w[game]!.length - 1]));
                wr[2] += 1;
              }
            }
          }
          // 단계: 최근 네 판 가운데 세 판을 한 번에 맞히면 올라가고, 틀리면 내려간다
          const hist = (recent[game] ??= []);
          hist.push(clean);
          if (hist.length > 4) hist.shift();
          const max = MAX_LEVELS[game];
          let move: [LevelMove, number] | null = null;
          if (o === "s" && level > 1) move = ["d", level - 1];
          else if (hist.filter(Boolean).length >= 3 && level < max) move = ["u", level + 1];
          if (move) {
            const key = `${move[0]}:${game}:${level}:${move[1]}`;
            moves.set(key, (moves.get(key) ?? 0) + 1);
            levels[game] = move[1];
            recent[game] = [];
          }
        }
      }
      if (r() < 0.05) {
        const game = leveled[Math.floor(r() * leveled.length)];
        const from = levels[game] ?? 1;
        const to = Math.max(1, Math.min(MAX_LEVELS[game], from + (r() < 0.6 ? -1 : 1)));
        if (to !== from) {
          moves.set(`m:${game}:${from}:${to}`, 1);
          levels[game] = to;
        }
      }
      if (r() < 0.5) c.sticker = 1;
      if (r() < 0.3) c.adv = 1;
      if (r() < 0.22) c.bye = 1;
      if (c.bye && r() < 0.3) c.unlock = 1;
      const p: PulseDay = {
        s: 1,
        lvv: LEVELS_VERSION,
        ms: Math.round(sec * 1000 * (1.15 + r() * 0.4)),
        st: stars,
        L: { ...levels },
        g,
        m,
        env,
      };
      if (Object.keys(q).length) p.q = q;
      if (Object.keys(w).length) p.w = w;
      if (moves.size) {
        p.ev = [...moves].map(([key, cnt]) => {
          const [mv, game, a, b] = key.split(":");
          return [mv as LevelMove, game as GameId, Number(a), Number(b), cnt];
        });
      }
      if (Object.keys(c).length) p.c = c;
      pulse.push({ id, day: shiftDay(today, ago), v: versionOn(ago, lag), p });
    }
  }

  const snapshot = (id: string): string => {
    const mine = pulse.filter((d) => d.id === id).slice(-7);
    if (mine.length === 0) return "";
    const snap: FeedbackSnapshot = {
      L: mine[mine.length - 1].p.L ?? {},
      days: Object.fromEntries(mine.map((d) => [d.day, d.p])),
    };
    return JSON.stringify(snap);
  };
  const at = (ago: number, hour: number) => {
    const [y, mo, d] = shiftDay(today, ago).split("-").map(Number);
    return new Date(y, mo - 1, d, hour, 12).getTime();
  };
  type Note = Omit<FeedbackDoc, "id" | "d" | "t" | "s"> & { ago: number; hour: number; from?: number };
  const notes: Note[] = [
    { ago: 0, hour: 9, k: "hard", g: "find", m: "숫자 미끄럼틀 4단계부터 아이가 6이랑 9를 계속 헷갈려해요. 틀리면 바로 단계가 내려가서 3단계랑 4단계만 왔다 갔다 해요.", e: "parent.a@example.com", v: "1.38.0", ua: "phone/android", from: 3 },
    { ago: 1, hour: 20, k: "idea", g: "", m: "숫자를 손가락으로 따라 쓰는 놀이가 있으면 좋겠어요. 요즘 2를 그리고 싶어 해요.", e: "", v: "1.38.0", ua: "tablet/ios" },
    { ago: 2, hour: 13, k: "bug", g: "bus", m: "버스 놀이에서 손님을 태우다가 화면을 돌리면 손님이 버스 밖에 그대로 떠 있어요. 아이패드 미니입니다.", e: "parent.b@example.com", v: "1.38.0", ua: "tablet/ios", r: true, n: "가로세로 전환 때 위치 다시 계산해야 함" },
    { ago: 4, hour: 8, k: "easy", g: "howmany", m: "몇 개일까 1, 2단계는 너무 금방 끝나요. 처음부터 3단계쯤에서 시작해도 될 것 같아요.", e: "", v: "1.37.1", ua: "phone/ios", from: 7 },
    { ago: 6, hour: 22, k: "etc", g: "", m: "아이가 정말 좋아해요. 감사합니다! 오늘은 여기까지 화면에서 떼를 덜 쓰게 돼서 좋아요.", e: "", v: "1.37.1", ua: "phone/android", r: true },
    { ago: 9, hour: 18, k: "hard", g: "share", m: "나눠 주기 3단계가 어려운지 자꾸 다른 놀이로 나가요.", e: "", v: "1.37.1", ua: "phone/android", from: 12, r: true },
    { ago: 15, hour: 11, k: "bug", g: "", m: "가끔 목소리가 안 나오고 한참 있다가 한꺼번에 나와요. 갤럭시 A 시리즈예요.", e: "parent.c@example.com", v: "1.37.1", ua: "phone/android", r: true, n: "답장 보냄" },
    { ago: 23, hour: 15, k: "idea", g: "fair", m: "똑같이 나눠요에서 다 나누고 나면 동물들이 먹는 모습이 조금 더 길었으면 해요.", e: "", v: "1.37.0", ua: "tablet/android", r: true },
  ];
  const feedback: FeedbackDoc[] = notes.map((n, i) => {
    const { ago, hour, from, ...rest } = n;
    return {
      ...rest,
      id: `demo-${i}`,
      d: shiftDay(today, ago),
      t: at(ago, hour),
      s: from !== undefined ? snapshot(ids[from]) : "",
    };
  });
  return { pulse, feedback };
}

export function demoBackend(): Backend {
  const data = demoData();
  let feedback = data.feedback;
  let pulse = data.pulse;
  return {
    demo: true,
    async loadPulse(fromDay) {
      return pulse.filter((d) => d.day >= fromDay);
    },
    async loadFeedback() {
      return feedback.map((f) => ({ ...f }));
    },
    async markFeedback(id, patch) {
      feedback = feedback.map((f) => (f.id === id ? { ...f, ...patch } : f));
    },
    async removeFeedback(id) {
      feedback = feedback.filter((f) => f.id !== id);
    },
    async removeOld(beforeDay) {
      const counts = {
        pulse: pulse.filter((d) => d.day < beforeDay).length,
        feedback: feedback.filter((f) => f.d < beforeDay).length,
      };
      pulse = pulse.filter((d) => d.day >= beforeDay);
      feedback = feedback.filter((f) => f.d >= beforeDay);
      return counts;
    },
  };
}
