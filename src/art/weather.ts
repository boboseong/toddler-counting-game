import type { Giving } from "../lib/howmany";
import { canvasScale, isLowSpec } from "../lib/lowSpec";

/*
 * 몇 개 줄까?의 비와 눈 (캔버스 한 장).
 * 빗방울은 펴진 우산에 닿으면 톡 튀고, 우산이 없는 친구의 머리에도 튄다. 눈은 살랑살랑 내려 바닥에서 사라진다.
 * 내리는 양은 sim.storm 을 따른다 (다 받으면 한바탕 쏟아졌다가 그친다).
 */

interface Drop {
  x: number;
  y: number;
  v: number;
  /** 이 높이에서 땅에 닿는다 */
  end: number;
  /** 눈송이의 크기 · 흔들리는 박자 */
  r: number;
  p: number;
}

interface Splash {
  x: number;
  y: number;
  t: number;
  big: boolean;
}

interface Spray {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class Weather {
  private drops: Drop[] = [];
  private splashes: Splash[] = [];
  private sprays: Spray[] = [];
  private theme = "";
  private storm = 1;

  frame(el: HTMLCanvasElement, sim: Giving, dt: number) {
    const l = sim.layout;
    if (!l) return;
    if (sim.theme !== this.theme) {
      this.theme = sim.theme;
      this.drops = [];
      this.splashes = [];
      this.sprays = [];
      this.storm = 0.2;
    }
    if (sim.theme === "balloon") {
      // 하늘 여행에는 비와 눈이 없다. 이전 판의 화면 크기만 한 버퍼도 비운다.
      if (el.width) el.width = 0;
      return;
    }
    const c = el.getContext("2d");
    if (!c) return;
    const ratio = canvasScale();
    const W = Math.round(l.w * ratio);
    const H = Math.round(l.h * ratio);
    if (el.width !== W || el.height !== H) {
      el.width = W;
      el.height = H;
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, l.w, l.h);
    this.storm += (sim.storm - this.storm) * Math.min(1, dt * 3);
    if (sim.theme === "rain") this.rain(c, sim, dt);
    else this.snow(c, sim, dt);
  }

  private rain(c: CanvasRenderingContext2D, sim: Giving, dt: number) {
    const l = sim.layout!;
    const want = Math.round(((l.w * l.h) / 7400) * this.storm * (sim.still ? 0.3 : isLowSpec() ? 0.6 : 1));
    const fall = Math.max(520, l.h * 0.95);
    const spawn = (first: boolean): Drop => ({
      x: rand(-20, l.w + 40),
      y: first ? rand(-l.h, 0) : rand(-80, -10),
      v: rand(0.85, 1.2) * fall,
      end: rand(l.ground + 6, l.h),
      r: rand(10, 19),
      p: 0,
    });
    while (this.drops.length < want) this.drops.push(spawn(true));
    const s = l.s;
    const roofs = sim.canopies();
    const heads = sim.sheltered ? [] : sim.without().filter((b) => b.show >= 1);
    const tent = sim.sheltered ? l.tent : null;
    // 흠뻑 젖는 친구: 그 친구 머리 위에만 쏴아
    for (const b of sim.bodies)
      if (b.soak > 0 && !sim.still)
        for (let i = 0; i < 4; i++)
          this.drops.push({ x: b.x + rand(-0.36, 0.36) * s, y: b.y - rand(1.7, 2.4) * s, v: fall * 1.2, end: b.y - rand(0, 0.9) * s, r: 18, p: 1 });
    c.lineCap = "round";
    c.strokeStyle = "rgba(240,249,255,.85)";
    c.lineWidth = 2.5;
    c.beginPath();
    const keep: Drop[] = [];
    for (const d of this.drops) {
      const before = d.y;
      d.y += d.v * dt;
      d.x -= d.v * dt * 0.07;
      let hit = d.y >= d.end;
      let y = d.end;
      if (!hit || before < d.end) {
        for (const r of roofs) {
          const k = (d.x - r.x) / r.rx;
          if (k <= -1 || k >= 1) continue;
          const top = r.y - r.ry * Math.sqrt(1 - k * k);
          if (before <= top + 8 && d.y >= top) {
            hit = true;
            y = top;
            break;
          }
        }
        if (!hit && tent && d.x > tent.x + 8 && d.x < tent.x + tent.w - 8 && d.y >= tent.y - 0.3 * s) {
          hit = true;
          y = tent.y - 0.3 * s;
        }
        if (!hit)
          for (const b of heads) {
            const k = (d.x - b.x) / (0.29 * s);
            if (k <= -1 || k >= 1) continue;
            const top = b.y - b.lift - 0.56 * s - 0.28 * s * Math.sqrt(1 - k * k);
            if (before <= top + 8 && d.y >= top) {
              hit = true;
              y = top;
              break;
            }
          }
      }
      if (hit) {
        if (this.splashes.length < 160) this.splashes.push({ x: d.x, y, t: 0, big: y !== d.end });
        if (d.p === 0 && keep.length < want) keep.push(spawn(false));
        continue;
      }
      c.moveTo(d.x, d.y);
      c.lineTo(d.x + d.r * 0.07, d.y - d.r);
      keep.push(d);
    }
    c.stroke();
    this.drops = keep;

    // 톡 튀는 물방울
    c.lineWidth = 1.8;
    c.beginPath();
    this.splashes = this.splashes.filter((p) => {
      p.t += dt;
      const k = p.t / 0.2;
      if (k >= 1) return false;
      const a = (p.big ? 9 : 6) * k;
      const up = (p.big ? 8 : 4) * Math.sin(k * Math.PI);
      for (const side of [-1, 1]) {
        c.moveTo(p.x + side * a, p.y - up);
        c.lineTo(p.x + side * (a + 2.4), p.y - up - 1.6);
      }
      return true;
    });
    c.stroke();

    // 부르르 떨면 물방울이 사방으로
    for (const b of sim.bodies)
      if (b.shake > 0)
        for (let i = 0; i < 3; i++) {
          const a = rand(0, Math.PI * 2);
          this.sprays.push({ x: b.x + Math.cos(a) * 0.3 * s, y: b.y - b.lift - 0.5 * s + Math.sin(a) * 0.3 * s, vx: Math.cos(a) * rand(1.6, 3.4) * s, vy: Math.sin(a) * 2.6 * s - 1.2 * s, t: 0 });
        }
    c.fillStyle = "#d8f0ff";
    c.strokeStyle = "rgba(70,140,190,.8)";
    c.lineWidth = 1.2;
    this.sprays = this.sprays.filter((p) => {
      p.t += dt;
      if (p.t > 0.5) return false;
      p.vy += 9 * s * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.beginPath();
      c.arc(p.x, p.y, Math.max(2, s * 0.034) * (1 - p.t), 0, 7);
      c.fill();
      c.stroke();
      return true;
    });
  }

  private snow(c: CanvasRenderingContext2D, sim: Giving, dt: number) {
    const l = sim.layout!;
    const want = Math.round(((l.w * l.h) / 6800) * this.storm * (sim.still ? 0.3 : isLowSpec() ? 0.6 : 1));
    const spawn = (first: boolean): Drop => ({
      x: rand(-10, l.w + 10),
      y: first ? rand(-l.h * 0.3, l.h * 0.9) : rand(-40, -6),
      v: rand(36, 84) * (l.h / 800 + 0.3),
      end: rand(l.ground, l.h),
      r: rand(1.8, 4.6),
      p: rand(0, 7),
    });
    while (this.drops.length < want) this.drops.push(spawn(true));
    c.fillStyle = "#fff";
    c.strokeStyle = "rgba(140,165,210,.55)";
    c.lineWidth = 1;
    const keep: Drop[] = [];
    for (const d of this.drops) {
      d.p += dt;
      d.y += d.v * dt * (0.7 + this.storm * 0.4);
      d.x += Math.sin(d.p * 1.7) * 18 * dt;
      if (d.y > d.end) {
        if (keep.length < want) keep.push(spawn(false));
        continue;
      }
      c.beginPath();
      c.arc(d.x, d.y, d.r * Math.min(1, (d.end - d.y) / 26), 0, 7);
      c.fill();
      c.stroke();
      keep.push(d);
    }
    this.drops = keep;
  }
}
