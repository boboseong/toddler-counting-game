/* 효과음 + 한국어 음성 안내 */

import { cleanForSpeech } from "./phrases";
import { VoiceCache } from "./voiceCache";
import { isOptionalLine, parseSaid, voiceKey, type Voice } from "./voices";

let ctx: AudioContext | null = null;
let soundOn = true;
let voiceOn = true;

export function setSoundOn(v: boolean) {
  soundOn = v;
}
export function setVoiceOn(v: boolean) {
  voiceOn = v;
  if (!v) {
    clearVoicePrefetch();
    stopSpeaking();
  }
}

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

let speechUnlocked = false;

/** 첫 터치 시 오디오 컨텍스트/음성 합성을 깨우기 위해 호출 (사용자 제스처 안에서) */
export function unlockAudio() {
  getCtx();
  if (speechUnlocked) return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      // iOS/Safari: 제스처 안에서 한 번 speak 해야 이후 비동기 speak 가 허용됨
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.lang = "ko-KR";
      window.speechSynthesis.speak(u);
      speechUnlocked = true;
    }
  } catch {
    /* ignore */
  }
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "sine",
  gain = 0.25,
  slideTo?: number,
) {
  if (!soundOn) return;
  const c = getCtx();
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    const t0 = c.currentTime + start;
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch {
    /* ignore */
  }
}

/** 톡! (셀 때마다 조금씩 높아지는 소리) */
export function playPop(index = 1) {
  const base = 520 * Math.pow(1.12, Math.max(0, index - 1));
  tone(base, 0, 0.18, "sine", 0.3, base * 1.6);
}

/** 이미 센 것을 또 눌렀을 때 — 부드러운 톡 */
export function playTap() {
  tone(700, 0, 0.08, "triangle", 0.12, 900);
}

/** 정답 딩동 */
export function playDing() {
  tone(880, 0, 0.3, "sine", 0.25);
  tone(1320, 0.12, 0.45, "sine", 0.2);
}

/** 큰 축하 팡파레 */
export function playFanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, i * 0.11, 0.32, "triangle", 0.2));
  tone(1047, 0.5, 0.7, "sine", 0.18);
  tone(1319, 0.62, 0.7, "sine", 0.14);
}

/** 오답 — 무섭지 않은 부드러운 소리 */
export function playSoft() {
  tone(330, 0, 0.22, "sine", 0.14, 280);
}

/** 접시에 딸깍 (담길 때마다 조금씩 높아진다) */
export function playPlate(index = 1) {
  const base = 1250 * Math.pow(1.06, Math.max(0, index - 1));
  tone(base, 0, 0.16, "sine", 0.22);
  tone(base * 2.4, 0, 0.07, "triangle", 0.1);
}

/** 똑같아요: 접시마다 같은 음이 차례로 딩, 딩 울리고 마지막에 함께 울린다 */
export function playSame(plates = 2) {
  const gap = 0.24;
  for (let i = 0; i < plates; i++) {
    tone(988, i * gap, 0.36, "sine", 0.24);
    tone(1976, i * gap, 0.2, "sine", 0.07);
  }
  tone(988, plates * gap, 0.6, "sine", 0.2);
  tone(1319, plates * gap, 0.6, "sine", 0.16);
}

/** 똑같지 않을 때 — 시무룩하게 내려가는 소리 (무섭지 않게) */
export function playSad() {
  tone(392, 0, 0.24, "triangle", 0.15, 340);
  tone(311, 0.22, 0.42, "triangle", 0.15, 250);
}

/** 냠! */
export function playChomp() {
  tone(220, 0, 0.09, "square", 0.08, 130);
  tone(180, 0.1, 0.08, "square", 0.06, 110);
}

let noiseBuf: AudioBuffer | null = null;

/** 흰 소리 0.2초 (이어 붙여 쓴다) */
function noise(c: AudioContext): AudioBuffer {
  if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
    const len = Math.floor(c.sampleRate * 0.2);
    noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

/**
 * 물 · 바람 소리: 흰 소리를 띠 필터로 걸러 from Hz 에서 to Hz 로 옮겨 간다.
 * bubble 을 주면 1초에 그만큼 보글보글 끊긴다
 */
function hiss(start: number, dur: number, from: number, to: number, gain: number, q = 1.4, bubble = 0) {
  if (!soundOn) return;
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime + start;
    const src = c.createBufferSource();
    src.buffer = noise(c);
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t0);
    f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.05, dur * 0.25));
    g.gain.setValueAtTime(gain, t0 + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    if (bubble > 0) {
      const lfo = c.createOscillator();
      const depth = c.createGain();
      const chop = c.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(bubble, t0);
      lfo.frequency.linearRampToValueAtTime(bubble * 1.35, t0 + dur);
      depth.gain.value = 0.48;
      chop.gain.value = 0.52;
      lfo.connect(depth);
      depth.connect(chop.gain);
      g.connect(chop);
      chop.connect(c.destination);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.05);
    } else g.connect(c.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  } catch {
    /* ignore */
  }
}

/** 쓱싹! (칫솔질: 쉭 소리 두 번. 흰 소리를 띠 필터로 걸러 만든다) */
export function playBrush() {
  if (!soundOn) return;
  const c = getCtx();
  if (!c) return;
  try {
    const buf = noise(c);
    [0, 0.15].forEach((t, k) => {
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = k ? 3400 : 2500;
      f.Q.value = 1.1;
      const g = c.createGain();
      const t0 = c.currentTime + t;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.22, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      src.connect(f);
      f.connect(g);
      g.connect(c.destination);
      src.start(t0);
      src.stop(t0 + 0.14);
    });
  } catch {
    /* ignore */
  }
}

/** 치료: 띠리링 (치료 도구의 빛. 드릴 소리는 무서우니 맑은 소리로) */
export function playTreat() {
  tone(1047, 0, 0.12, "sine", 0.12);
  tone(1319, 0.08, 0.12, "sine", 0.12);
  tone(1568, 0.16, 0.22, "sine", 0.12);
  tone(2093, 0.16, 0.16, "sine", 0.04);
}

/** 찰칵! (사진기 셔터: 짧은 딸깍 두 번에 반짝 하는 소리) */
export function playShutter() {
  tone(1900, 0, 0.035, "square", 0.09, 900);
  tone(1250, 0.09, 0.05, "square", 0.11, 520);
  tone(2637, 0.11, 0.28, "sine", 0.07);
}

/** 쏙! (인형이 딱 맞게 들어갈 때: 쑥 내려갔다가 톡) */
export function playSnug() {
  tone(760, 0, 0.11, "sine", 0.22, 380);
  tone(980, 0.1, 0.1, "sine", 0.16, 1250);
}

/** 딸깍! (인형 뚜껑이 닫힐 때: 나무가 맞물리는 짧은 두 소리) */
export function playClack() {
  tone(1500, 0, 0.035, "square", 0.07);
  tone(980, 0.05, 0.06, "triangle", 0.16, 760);
}

/** 달그락 (인형이 헐렁하게 들어갈 때: 낮은 나무 소리 두 번) */
export function playRattle() {
  [0, 0.13].forEach((t, i) => tone(i % 2 ? 300 : 360, t, 0.07, "triangle", 0.14, i % 2 ? 240 : 290));
}

/** 통! (큰 인형이 작은 인형 위에 얹혔다가 튕겨 나올 때: 낮게 쿵, 그리고 통 튀는 소리) */
export function playBonk() {
  tone(210, 0, 0.09, "triangle", 0.2, 150);
  tone(300, 0.07, 0.2, "sine", 0.15, 560);
}

/** 슝~ */
export function playWhoosh() {
  tone(380, 0, 0.28, "sine", 0.1, 1400);
}

/** 거품 팡 */
export function playBubble(index = 1) {
  const base = 600 * Math.pow(1.09, Math.max(0, index - 1));
  tone(base, 0, 0.12, "sine", 0.28, base * 2.2);
  tone(base * 0.5, 0.02, 0.1, "triangle", 0.08);
}

/** 빈 곳을 톡 — 작은 반짝 소리 (5음계에서 아무 음이나) */
const TWINKLE = [1047, 1175, 1319, 1568, 1760];
export function playTwinkle() {
  const f = TWINKLE[Math.floor(Math.random() * TWINKLE.length)];
  tone(f, 0, 0.16, "sine", 0.07, f * 1.05);
}

/** 전화기 버튼 소리 (진짜 전화기처럼 두 음을 겹친 DTMF) */
const DTMF: Record<string, [number, number]> = {
  "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
  "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
  "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
  "*": [941, 1209], "0": [941, 1336], "#": [941, 1477],
};
export function playDial(key: string) {
  const f = DTMF[key];
  if (!f) return;
  tone(f[0], 0, 0.16, "sine", 0.11);
  tone(f[1], 0, 0.16, "sine", 0.09);
}

/** 지우기 — 뿅 */
export function playErase() {
  tone(620, 0, 0.13, "sine", 0.16, 330);
}

/** 따르릉 따르릉 (1.5초쯤) */
export function playRing() {
  for (let burst = 0; burst < 2; burst++) {
    for (let i = 0; i < 12; i++) {
      tone(i % 2 ? 1400 : 1150, burst * 0.85 + i * 0.05, 0.055, "triangle", 0.09);
    }
  }
}

/** 빵빵! (버스 경적: 두 음을 겹쳐서 두 번) */
export function playHorn() {
  [0, 0.22].forEach((t) => {
    tone(392, t, 0.15, "square", 0.05);
    tone(494, t, 0.15, "square", 0.04);
  });
}

/** 뿌우~ (기차 기적) */
export function playWhistle() {
  tone(587, 0, 0.55, "triangle", 0.13, 560);
  tone(740, 0, 0.55, "triangle", 0.1, 700);
}

/** 더 어려운 것도 해냈어! — 올라가는 소리 */
export function playLevelUp() {
  [523, 659, 784, 1047, 1319].forEach((n, i) => tone(n, i * 0.08, 0.22, "triangle", 0.16));
}

/** 도전 판 시작 — 두구두구 둥! (짧은 북소리. 큰 북을 낮은 음이 빠르게 떨어지는 소리로 흉내 낸다) */
export function playDrumRoll() {
  for (let i = 0; i < 7; i++) tone(170, i * 0.065, 0.08, "triangle", 0.1 + i * 0.02, 105);
  tone(120, 0.5, 0.34, "sine", 0.42, 52);
  tone(240, 0.5, 0.1, "triangle", 0.14, 150);
  tone(1568, 0.54, 0.4, "sine", 0.05);
}

/** 가 본 단계로 다시 올랐다 — 짧게 반짝 (도전 판처럼 크게 축하하지 않는다) */
export function playSparkle() {
  [1319, 1568, 2093].forEach((n, i) => tone(n, i * 0.06, 0.2, "sine", 0.09));
}

/** 뽀로로 친구가 놀러 옴 — 뿅뿅 띠리링 */
export function playHello() {
  tone(520, 0, 0.12, "sine", 0.13, 980);
  tone(620, 0.15, 0.12, "sine", 0.13, 1180);
  [1047, 1319, 1568, 2093].forEach((n, i) => tone(n, 0.34 + i * 0.07, 0.24, "triangle", 0.09));
}

/** 보너스 별 — 반짝반짝 */
export function playBonus() {
  [1568, 1319, 1760, 1568, 2093].forEach((n, i) => tone(n, 0.9 + i * 0.07, 0.25, "sine", 0.12));
}

/** 알을 톡 (둥지에서 알을 두드릴 때. 두드릴수록 조금씩 높아진다) */
export function playEggTap(index = 1) {
  const base = 880 * Math.pow(1.12, Math.max(0, index - 1));
  tone(base, 0, 0.06, "triangle", 0.22, base * 0.8);
  tone(base * 2, 0.01, 0.05, "sine", 0.08);
}

/** 쩍! 알에 금이 가는 소리 (짧게 갈라지는 소리 몇 번) */
export function playCrack() {
  [0, 0.05, 0.09, 0.16].forEach((t, i) => tone(1500 - i * 260, t, 0.045, "square", 0.07, 420));
  tone(190, 0.02, 0.12, "triangle", 0.16, 110);
}

/** 삐약? 알 속에서 나는 작은 소리 (끝이 올라간다) */
export function playPeep() {
  tone(1900, 0, 0.1, "sine", 0.1, 2500);
  tone(2100, 0.16, 0.16, "sine", 0.11, 3100);
}

/** 알이 팡! 깨지는 소리 (뒤에 팡파레가 이어진다) */
export function playHatch() {
  playCrack();
  tone(300, 0.1, 0.22, "sine", 0.28, 900);
  [1047, 1319, 1568, 2093].forEach((n, i) => tone(n, 0.22 + i * 0.05, 0.22, "sine", 0.1));
}

/** 친구가 줄에 폴짝 들어오는 소리 */
export function playJoin() {
  tone(660, 0, 0.1, "sine", 0.16, 990);
  tone(990, 0.1, 0.16, "sine", 0.14, 1320);
}

/** 실로폰 음: 도 솔 미 라 레 높은 도 (빨래 널기는 옷마다 제 음이 있어서 규칙이 가락으로 들린다) */
const XYLO = [523, 784, 659, 880, 587, 1047];
export function playNote(index = 0) {
  const f = XYLO[((index % XYLO.length) + XYLO.length) % XYLO.length];
  tone(f, 0, 0.5, "sine", 0.22);
  // 채로 딱 치는 맑은 소리
  tone(f * 4, 0, 0.09, "sine", 0.05);
  tone(f * 2, 0, 0.16, "triangle", 0.035);
}

/* 몇 개 줄까 */

/** 쏴아 (비가 쏟아진다. power 0~1: 보슬비에서 소나기까지) */
export function playRain(power = 0.5, ms = 900) {
  const t = ms / 1000;
  hiss(0, t, 2600, 1900, 0.035 + power * 0.075, 0.5);
  hiss(0.03, t * 0.9, 5200, 3800, 0.02 + power * 0.035, 0.6);
}

/** 펑! (우산이 펴진다: 천이 확 펼쳐지는 짧은 바람과 톡) */
export function playUmbrella(index = 1) {
  hiss(0, 0.1, 700, 2400, 0.16, 0.8);
  const f = 440 * Math.pow(1.122, Math.min(12, index - 1));
  tone(f, 0.03, 0.2, "triangle", 0.2, f * 1.5);
}

/** 폭 (모자를 쓴다: 폭신한 소리) */
export function playHat(index = 1) {
  const f = 392 * Math.pow(1.122, Math.min(12, index - 1));
  tone(f * 1.3, 0, 0.09, "sine", 0.24, f * 0.9);
  tone(f, 0.05, 0.18, "sine", 0.18, f * 1.12);
}

/** 털썩 (머리 위로 눈이 떨어진다) */
export function playSnowFall() {
  hiss(0, 0.2, 900, 300, 0.2, 0.7);
  tone(190, 0.02, 0.16, "sine", 0.18, 90);
}

/** 두둥실 (풍선을 쥐고 떠오른다) */
export function playFloat(index = 1) {
  const f = 523 * Math.pow(1.122, Math.min(10, index - 1));
  tone(f, 0, 0.24, "sine", 0.2, f * 1.26);
  tone(f * 2, 0.06, 0.16, "sine", 0.05, f * 2.5);
}

/* 말랑말랑 코끼리 */

/** 쪼오옥! (코로 물 한 컵을 마신다: 보글보글 올라가다가 끝에 뽁) */
export function playSlurp(ms = 400) {
  const s = ms / 1000;
  hiss(0, s, 480, 1500, 0.36, 2.2, 21);
  tone(250, 0, s, "sine", 0.1, 620);
  tone(700, s * 0.94, 0.1, "sine", 0.24, 1500);
}

/** 쪼르르 (컵에 물을 따른다: 컵이 찰수록 소리가 높아진다. k 번째 컵일수록 조금씩 높게) */
export function playPour(k = 1, ms = 330) {
  const s = ms / 1000;
  const up = Math.pow(1.07, Math.max(0, k - 1));
  hiss(0.1, s, 900 * up, 1900 * up, 0.16, 1.8, 26);
  for (let i = 0; i < 6; i++) {
    const f = (430 + i * 75) * up * (0.94 + Math.random() * 0.12);
    tone(f, 0.12 + (i * s) / 6, 0.07, "sine", 0.1, f * 1.5);
  }
  tone(880 * up, 0.12 + s, 0.22, "sine", 0.16, 920 * up);
}

/** 쭈욱! (길쭉해질 때: 올라간다) · 꾸욱! (납작해질 때: 내려간다). 끝에 젤리처럼 떨린다 */
export function playSquish(up: boolean) {
  const [a, b] = up ? [210, 640] : [430, 130];
  tone(a, 0, 0.2, "sine", 0.26, b);
  tone(a * 1.5, 0, 0.16, "triangle", 0.06, b * 1.5);
  const f = up ? 560 : 165;
  [0, 1, 2].forEach((i) => tone(f * (i % 2 ? 0.86 : 1.12), 0.19 + i * 0.085, 0.1, "sine", 0.14 - i * 0.04, f * (i % 2 ? 1.1 : 0.9)));
}

/** 출렁 (배 속의 물이 흔들린다) */
export function playSlosh() {
  hiss(0, 0.2, 420, 900, 0.26, 1.2);
  hiss(0.2, 0.24, 800, 380, 0.22, 1.2);
  tone(170, 0.02, 0.36, "sine", 0.12, 250);
}

/** 똑 (빈 코에서 물방울 하나) */
export function playDrip() {
  tone(1150, 0, 0.09, "sine", 0.2, 2100);
  tone(620, 0.1, 0.1, "sine", 0.07, 900);
}

/** 뿌우~! (코를 번쩍 들고. 나팔처럼 두 음을 겹쳐 떨림을 준다) */
export function playTrumpet() {
  if (!soundOn) return;
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(700, t0);
    f.frequency.linearRampToValueAtTime(2300, t0 + 0.16);
    f.frequency.linearRampToValueAtTime(1100, t0 + 0.62);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.11, t0 + 0.05);
    g.gain.setValueAtTime(0.11, t0 + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.66);
    f.connect(g);
    g.connect(c.destination);
    const wob = c.createOscillator();
    const depth = c.createGain();
    wob.frequency.value = 17;
    depth.gain.value = 9;
    wob.connect(depth);
    [1, 1.5].forEach((k, i) => {
      const o = c.createOscillator();
      const lv = c.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(250 * k, t0);
      o.frequency.exponentialRampToValueAtTime(392 * k, t0 + 0.13);
      o.frequency.setValueAtTime(392 * k, t0 + 0.4);
      o.frequency.exponentialRampToValueAtTime(330 * k, t0 + 0.64);
      depth.connect(o.frequency);
      lv.gain.value = i ? 0.45 : 1;
      o.connect(lv);
      lv.connect(f);
      o.start(t0);
      o.stop(t0 + 0.7);
    });
    wob.start(t0);
    wob.stop(t0 + 0.7);
  } catch {
    /* ignore */
  }
}

/** 에… 취! (숨을 들이마셨다가 푸) */
export function playSneeze() {
  hiss(0, 0.26, 700, 1500, 0.08, 1.2);
  tone(300, 0, 0.26, "sine", 0.06, 520);
  hiss(0.32, 0.24, 2600, 600, 0.34, 0.8);
  tone(620, 0.32, 0.16, "triangle", 0.18, 190);
}

/** 딸꾹! */
export function playHiccup() {
  tone(340, 0, 0.07, "sine", 0.24, 860);
  tone(520, 0.08, 0.06, "triangle", 0.12, 300);
}

/* 기우뚱 시소 */

/** 폴짝! (시소로 뛰어간다) */
export function playJump() {
  tone(420, 0, 0.16, "sine", 0.16, 860);
}

/** 쿵! (무거운 쪽이 바닥에 닿는다. power 0~1: 세게 닿을수록 묵직하게) */
export function playThud(power = 1) {
  const p = Math.max(0, Math.min(1, power));
  tone(150, 0, 0.2, "triangle", 0.14 + p * 0.18, 58);
  tone(90, 0, 0.26, "sine", 0.14 + p * 0.16, 44);
}

/* 몇 마리일까? (숨바꼭질) */

/** 부스럭 (덤불이 흔들린다) */
export function playRustle() {
  hiss(0, 0.1, 2300, 3900, 0.12, 0.8);
  hiss(0.09, 0.13, 3500, 2000, 0.1, 0.8);
}

/** 히히히 (숨어 있다가 들킨 친구. 누를 때마다 한 음씩 올라간다) */
export function playGiggle(index = 0) {
  const f = 560 * Math.pow(2, (LADDER[index % LADDER.length] ?? 0) / 12);
  [0, 0.085, 0.17].forEach((t, i) => tone(f * (1 + i * 0.09), t, 0.075, "triangle", 0.16, f * (1.28 + i * 0.09)));
}

/** 도레미파솔라시도 (반음 수) */
const LADDER = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];

/** 통! (버섯에 폴짝 내려앉는다. 하나 많아질 때마다 한 음씩 올라간다) */
export function playLand(index = 0) {
  const f = 392 * Math.pow(2, (LADDER[Math.max(0, index) % LADDER.length] ?? 0) / 12);
  tone(f, 0, 0.34, "sine", 0.2);
  tone(f * 2, 0, 0.14, "triangle", 0.05);
  tone(170, 0, 0.13, "sine", 0.18, 74);
}

/** 휘이잉… (아무도 오지 않은 버섯) */
export function playNobody() {
  hiss(0, 0.95, 420, 760, 0.16, 5);
  tone(466, 0.12, 0.26, "triangle", 0.1, 440);
  tone(370, 0.42, 0.46, "triangle", 0.1, 294);
}

/* 숫자 미끄럼틀 */

/** 슈우욱~ (숫자를 타고 미끄러져 내려간다. sec: 타는 시간) */
export function playSlide(sec: number) {
  hiss(0, sec, 1500, 520, 0.12, 1.1);
  tone(980, 0, sec * 0.92, "sine", 0.075, 300);
}

/** 풍덩! (power 0~1: 클수록 크게 튄다) */
export function playSplash(power = 1) {
  const p = Math.max(0, Math.min(1, power));
  hiss(0, 0.16, 500, 1900, 0.18 + p * 0.2, 0.8);
  hiss(0.09, 0.26 + p * 0.22, 2200, 700, 0.1 + p * 0.12, 0.8);
  tone(210, 0, 0.16, "sine", 0.12 + p * 0.14, 80);
  [0, 1, 2].slice(0, 1 + Math.round(p * 2)).forEach((i) => tone(520 + i * 170, 0.16 + i * 0.075, 0.09, "sine", 0.11, (520 + i * 170) * 1.8));
}

/** 푸슈욱! (물기둥이 솟아 친구를 도로 올려 보낸다) */
export function playSpout() {
  hiss(0, 0.42, 480, 2400, 0.2, 0.9);
  tone(260, 0, 0.36, "sine", 0.13, 900);
}

/* 누가 도와줄까? */

/** 첨벙! (물에 들어간다. power 0~1: 살짝 띄우기에서 풍덩까지) */
export function playDip(power = 1) {
  const p = Math.max(0, Math.min(1, power));
  hiss(0, 0.14 + p * 0.1, 700, 2700, 0.12 + p * 0.16, 0.8);
  hiss(0.09, 0.3 + p * 0.2, 2300, 700, 0.08 + p * 0.12, 0.7, 17);
  tone(250, 0, 0.17, "sine", 0.1 + p * 0.12, 88);
  // 튄 물방울이 다시 떨어진다
  const drops = p > 0.7 ? 3 : 1;
  for (let i = 0; i < drops; i++) tone(880 + i * 240, 0.32 + i * 0.09, 0.07, "sine", 0.07, 1650 + i * 280);
}

/** 쭈우욱 (강아지가 앞발을 건너편으로 뻗는다) */
export function playStretch() {
  tone(230, 0, 0.5, "sine", 0.13, 560);
  // 폰 스피커는 낮은 소리를 거의 못 내서 한 옥타브 위를 겹친다 (끄응, 데굴데굴도)
  tone(460, 0.02, 0.5, "triangle", 0.09, 1120);
}

/** 허둥지둥 (앞발이 허공을 젓는다) */
export function playFlail() {
  for (let i = 0; i < 6; i++) tone(i % 2 ? 540 : 660, i * 0.1, 0.075, "triangle", 0.1, i % 2 ? 660 : 540);
}

/** 끄응 (힘을 줘 봐도 꼼짝하지 않는다. k 번째일수록 조금씩 높게) */
export function playStrain(k = 0) {
  const f = 165 * Math.pow(1.09, k);
  tone(f, 0, 0.2, "triangle", 0.13, f * 1.4);
  tone(f * 4.04, 0.02, 0.2, "triangle", 0.075, f * 5.4);
}

/** 슈우웅 (미끄럼틀이나 기린의 목을 타고 내려온다) */
export function playGlide() {
  hiss(0, 0.42, 2200, 700, 0.07, 0.8);
  tone(880, 0, 0.42, "sine", 0.1, 330);
}

/** 데굴데굴 (공이 굴러간다) */
export function playRoll() {
  [0, 0.1, 0.2, 0.3].forEach((t, i) => {
    tone(214 - i * 13, t, 0.085, "sine", 0.17 - i * 0.03, 150);
    tone(700 - i * 45, t, 0.07, "triangle", 0.1 - i * 0.017, 480);
  });
}

/* 와르르 친구 탑 */

/** 뿅! (발판을 구르고 탑 위로 솟는다) */
export function playSpring() {
  tone(330, 0, 0.09, "triangle", 0.18, 240);
  tone(300, 0.08, 0.26, "sine", 0.24, 1180);
}

/** 콩! (맨 위 친구의 얼굴이 대들보에 부딪힌다. power 0~1) */
export function playBeam(power = 1) {
  const p = Math.max(0, Math.min(1, power));
  tone(620, 0, 0.1, "triangle", 0.16 + p * 0.14, 360);
  tone(1240, 0, 0.05, "triangle", 0.06 + p * 0.06, 900);
  tone(230, 0, 0.16, "sine", 0.12 + p * 0.12, 120);
}

/** 폭신 (방석에 내려앉는다) */
export function playCushion() {
  hiss(0, 0.2, 1000, 420, 0.22, 0.8);
  tone(440, 0, 0.18, "sine", 0.14, 250);
}

/** 짜잔! (문을 덮은 천이 양옆으로 걷힌다) */
export function playReveal() {
  hiss(0, 0.26, 1500, 3600, 0.08, 0.8);
  [523, 659].forEach((f) => tone(f, 0.05, 0.13, "triangle", 0.1));
  [784, 1047, 1319].forEach((f) => tone(f, 0.2, 0.42, "triangle", 0.09));
}

/** 와르르 (탑이 무너져 더미로 쏟아진다. n 명) */
export function playTumble(n = 3) {
  const many = Math.max(3, Math.min(10, n));
  hiss(0.05, 0.3 + many * 0.05, 1300, 620, 0.16, 0.8, 15);
  for (let i = 0; i < many + 2; i++) {
    const f = 760 * Math.pow(0.9, i) * (i % 2 ? 1.16 : 1);
    tone(f, 0.04 + i * 0.075, 0.1, "triangle", 0.2, f * 0.72);
  }
}

/* 잠꾸러기 숫자 */

/** 콧소리: 톱니파를 띠 필터로 걸러 꽥꽥 · 뿌우 하는 소리를 낸다 (center 는 울리는 높이) */
function reed(start: number, dur: number, from: number, to: number, gain: number, center: number, q = 2.2) {
  if (!soundOn) return;
  const c = getCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime + start;
    const o = c.createOscillator();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(from, t0);
    o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    f.type = "bandpass";
    f.frequency.value = center;
    f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.018);
    g.gain.setValueAtTime(gain, t0 + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(f);
    f.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch {
    /* ignore */
  }
}

/** 드르렁… 쿨 (자는 숫자를 콕 눌렀을 때) */
export function playSnore() {
  hiss(0, 0.4, 240, 420, 0.5, 1.6, 26);
  tone(740, 0.46, 0.3, "sine", 0.08, 560);
}

/** 하아암 (기지개를 켜며 하품) */
export function playYawn() {
  hiss(0, 0.55, 480, 950, 0.07, 1.1);
  tone(250, 0, 0.46, "triangle", 0.12, 460);
  tone(460, 0.43, 0.62, "triangle", 0.12, 205);
  tone(750, 0, 0.46, "sine", 0.03, 1380);
  tone(1380, 0.43, 0.5, "sine", 0.03, 615);
}

/** 번쩍! (이불을 박차고 튀어 오른다. 숫자가 제 이름을 말하는 것과 겹치므로 작게) */
export function playWake() {
  tone(300, 0.1, 0.2, "sine", 0.12, 940);
  tone(1568, 0.3, 0.26, "sine", 0.05);
}

/** 음냐 (잠꼬대를 하고 더 깊이 잠든다. 폰 스피커에서도 들리게 한 옥타브 위를 얹는다) */
export function playDoze() {
  for (const [k, gain] of [[1, 0.08], [2, 0.06]]) {
    tone(370 * k, 0, 0.16, "sine", gain, 320 * k);
    tone(277 * k, 0.15, 0.3, "sine", gain, 208 * k);
  }
}

/* 쑥쑥 콩나무 */

/** 팡! (꽃봉오리가 활짝 피며 콩들을 둘로 가른다) */
export function playBloom() {
  tone(420, 0, 0.12, "triangle", 0.24, 1250);
  hiss(0.02, 0.14, 1600, 4800, 0.16, 0.8);
  [1047, 1319, 1568].forEach((f, i) => tone(f, 0.1 + i * 0.05, 0.24, "sine", 0.09));
}

/** 쑥 (콩나무가 한 마디 자란다. i 가 커질수록 높아진다) */
export function playGrow(i = 0) {
  const f = 330 * Math.pow(2, ([0, 4, 7][i % 3] ?? 0) / 12);
  tone(f, 0, 0.24, "triangle", 0.22, f * 1.9);
  tone(f * 2, 0.03, 0.2, "sine", 0.1, f * 3.6);
}

/** 또옹 (튕겨 나온 콩이 병아리 머리에 내려앉는다) */
export function playBoing(i = 0) {
  const f = 520 * Math.pow(1.12, i);
  tone(f, 0, 0.1, "triangle", 0.2, f * 1.7);
  tone(f * 1.7, 0.09, 0.12, "sine", 0.17, f * 0.95);
  tone(f, 0.2, 0.18, "sine", 0.12, f * 1.35);
}

/** 폭 (이불을 덮는다) */
export function playTuck() {
  hiss(0, 0.24, 1300, 520, 0.16, 0.8);
  [784, 659, 523].forEach((f, i) => tone(f, 0.04 + i * 0.1, 0.24, "sine", 0.09));
}

/** 오르골처럼 내려오는 소리 (밤이 된다) */
export function playNightfall() {
  [1319, 1047, 880, 784, 659].forEach((f, i) => tone(f, i * 0.12, 0.42, "sine", 0.07));
}

/** 아침이 밝는 노래 (그리그의 "아침의 기분" 첫머리. 한 박 0.46초에 맞춰 숫자들이 춤춘다) */
export function playMorning() {
  const [C, D, E, G] = [523, 587, 659, 784];
  const step = 0.46 / 3;
  const song: [number, number][] = [
    [G, 1], [E, 1], [D, 1], [C, 1], [D, 1], [E, 1],
    [G, 1], [E, 1], [D, 1], [C, 1], [D, 0.5], [E, 0.5], [D, 0.5], [E, 0.5],
    [G, 1], [E, 1], [D, 1], [C, 3],
  ];
  let t = 0;
  for (const [f, len] of song) {
    tone(f, t, Math.max(0.24, len * step * 1.7), "sine", 0.13);
    tone(f * 2, t, 0.12, "triangle", 0.03);
    t += len * step;
  }
  [131, 196, 165, 196, 131, 262].forEach((f, i) => tone(f, i * 0.46, 0.36, "triangle", 0.09));
}

const quack = (t: number, k = 1) => reed(t, 0.13, 290 * k, 205 * k, 0.5, 1150, 2.6);
const bounce = (t: number, k = 1) => {
  tone(230 * k, t, 0.17, "sine", 0.2, 560 * k);
  tone(690 * k, t, 0.15, "sine", 0.06, 1680 * k);
};

/** 숫자마다의 재주 소리 (lib/wake 의 재주와 때를 맞춘다. 두 자리 수는 일의 자리 숫자의 재주) */
export function playNumTrick(n: number) {
  if (n === 10) {
    // 뻥! 차서 휘유우 날아갔다가 통, 통
    tone(170, 0.31, 0.16, "triangle", 0.3, 60);
    hiss(0.31, 0.07, 1800, 700, 0.2, 0.8);
    tone(500, 0.38, 0.36, "sine", 0.1, 1250);
    tone(1250, 0.74, 0.38, "sine", 0.1, 480);
    bounce(1.14, 0.9);
    bounce(1.42, 1.15);
    return;
  }
  if (n === 11) {
    // 척, 척, 척, 척, 짝짝
    [0, 0.26, 0.52, 0.78].forEach((t, i) => tone(i % 2 ? 330 : 262, t, 0.1, "triangle", 0.18, i % 2 ? 300 : 236));
    [1.26, 1.54].forEach((t) => hiss(t, 0.09, 1500, 2300, 0.42, 0.7));
    return;
  }
  if (n === 20) {
    // 꽥 꽥, 알이 뽁
    [0.08, 0.58, 1.08].forEach((t, i) => quack(t, 1 + (i % 2) * 0.12));
    tone(420, 0.3, 0.1, "sine", 0.2, 980);
    tone(560, 0.84, 0.1, "sine", 0.14, 1180);
    return;
  }
  switch (n % 10) {
    case 1: // 로켓: 슈우웅, 쿵
      hiss(0.12, 0.62, 420, 2100, 0.26, 0.9);
      tone(190, 0.14, 0.52, "sawtooth", 0.05, 900);
      tone(900, 0.88, 0.44, "sine", 0.07, 330);
      tone(150, 1.36, 0.18, "triangle", 0.22, 62);
      break;
    case 2: // 오리: 꽥꽥, 꽥꽥
      [0.06, 0.24, 0.62, 0.8, 1.2].forEach((t, i) => quack(t, i === 4 ? 1.18 : 1));
      break;
    case 3: // 엉덩이춤: 뿡빵 뿡빵
      Array.from({ length: 8 }, (_, i) => 0.04 + i * 0.19).forEach((t, i) => {
        tone(i % 2 ? 392 : 294, t, 0.13, "triangle", 0.16, i % 2 ? 330 : 370);
        tone(i % 2 ? 784 : 588, t, 0.12, "triangle", 0.07, i % 2 ? 660 : 740);
      });
      break;
    case 4: // 돛단배: 뿌우, 찰랑찰랑
      reed(0.06, 0.42, 196, 196, 0.22, 520, 1.2);
      reed(0.06, 0.42, 247, 247, 0.16, 620, 1.2);
      hiss(0.4, 0.5, 700, 1300, 0.11, 1.2, 5);
      hiss(0.95, 0.55, 1300, 640, 0.11, 1.2, 5);
      break;
    case 5: // 모자 인사: 쏘옥, 짠, 한 번 더
      [0.1, 0.86].forEach((t, i) => {
        tone(470, t, 0.26, "sine", 0.15, 1050);
        tone(i ? 1319 : 1047, t + 0.3, 0.24, "sine", 0.11);
        tone(900, t + 0.5, 0.18, "sine", 0.1, 480);
      });
      break;
    case 6: // 비눗방울: 흐읍, 뽀글뽀글
      hiss(0, 0.32, 500, 1500, 0.1, 1.1);
      [0.38, 0.52, 0.66, 0.82, 0.96, 1.1, 1.22].forEach((t, i) => tone(520 * Math.pow(1.1, i), t, 0.11, "sine", 0.16, 1050 * Math.pow(1.1, i)));
      break;
    case 7: // 부메랑: 휘리리릭, 어질어질
      hiss(0.1, 1.08, 520, 1500, 0.24, 1.5, 9);
      tone(330, 0.1, 0.55, "sine", 0.06, 760);
      tone(760, 0.65, 0.55, "sine", 0.06, 330);
      [1.26, 1.4, 1.54].forEach((t, i) => tone(740 - i * 110, t, 0.14, "sine", 0.12, 560 - i * 90));
      break;
    case 8: // 눈사람: 머리가 뿅, 통, 뿅, 통
      bounce(0.16);
      tone(196, 0.71, 0.12, "triangle", 0.26, 110);
      tone(880, 0.71, 0.09, "sine", 0.08, 620);
      bounce(0.82, 1.2);
      tone(247, 1.27, 0.12, "triangle", 0.2, 140);
      tone(1047, 1.27, 0.09, "sine", 0.07, 740);
      break;
    case 9: // 풍선: 두두둥실, 스르르
      tone(262, 0.06, 0.86, "sine", 0.13, 880);
      tone(880, 1.0, 0.6, "sine", 0.1, 294);
      tone(1760, 0.86, 0.22, "sine", 0.03);
      break;
    default:
      bounce(0.1);
  }
}

/* 아이스크림 하나 더 */

/** 스윽, 뽁 (통에서 한 덩이를 뜬다) */
export function playScoop() {
  hiss(0, 0.13, 1500, 3400, 0.15, 0.9);
  tone(430, 0.09, 0.11, "sine", 0.18, 880);
}

/** 똑, 똑, 똑 (옆 친구와 똑같이 담긴다. 하나 많아질 때마다 한 음씩 올라간다) */
export function playDab(index = 0) {
  const f = 392 * Math.pow(2, (LADDER[Math.max(0, index) % LADDER.length] ?? 0) / 12);
  tone(f, 0, 0.13, "sine", 0.13);
  tone(f * 2, 0, 0.06, "triangle", 0.05);
}

/** 철퍽! 뿌잉 (넘친 덩이가 친구 머리 위에 떨어진다) */
export function playSplat() {
  hiss(0, 0.17, 1100, 380, 0.34, 0.7);
  tone(330, 0, 0.13, "triangle", 0.24, 130);
  tone(300, 0.13, 0.2, "sine", 0.15, 720);
  tone(720, 0.33, 0.14, "sine", 0.09, 420);
}

/* 첨벙첨벙 목욕탕 */

/** n 번 눈금의 음 (한 칸 오르면 한 음 오른다) */
const rung = (n: number) => 392 * Math.pow(2, (LADDER[Math.max(0, n - 1) % LADDER.length] ?? 0) / 12);

/** 물이 from 칸에서 to 칸으로: 꼴꼴꼴 하고 한 음 올라가거나 내려간다 */
export function playWaterStep(from: number, to: number) {
  const up = to > from;
  for (let i = 0; i < 4; i++) {
    const f = (up ? 420 + i * 95 : 760 - i * 95) * 1;
    tone(f, i * 0.07, 0.075, "sine", 0.12, f * (up ? 1.7 : 0.62));
  }
  [from, to].forEach((n, i) => {
    tone(rung(n), 0.1 + i * 0.2, i ? 0.42 : 0.2, "sine", i ? 0.2 : 0.13);
    tone(rung(n) * 2, 0.1 + i * 0.2, i ? 0.3 : 0.14, "triangle", i ? 0.07 : 0.045);
  });
}

/** 꽥! (숫자 오리. 큰 수일수록 조금씩 높다) */
export function playQuack(n = 1, start = 0) {
  quack(start, 0.92 + Math.max(0, n - 1) * 0.055);
}

/** 꼬르륵 (물속에 잠긴 오리) */
export function playGurgle() {
  [0, 0.09, 0.17, 0.28].forEach((t, i) => tone(330 + (i % 2) * 120, t, 0.08, "sine", 0.17, 620 + (i % 2) * 260));
}

/** 뽀글뽀글 거품이 차오른다 · 톡톡 터진다 */
export function playFoam(up: boolean) {
  const steps = [0, 3, 1, 5, 4, 7, 6, 9];
  (up ? steps : [...steps].reverse()).forEach((k, i) => {
    const f = 520 * Math.pow(1.075, k);
    tone(f, i * 0.055, 0.06, "sine", 0.11, f * (up ? 1.9 : 2.6));
  });
  hiss(0, 0.5, up ? 1500 : 3600, up ? 3400 : 1700, 0.05, 0.7);
}

/* ---------------- 음성 ----------------
 * 1순위: Gemini TTS 로 미리 만든 음성 파일 (public/voice, 목록은 voice-manifest.json)
 * 2순위: 파일이 없거나 늦게 오면 브라우저 TTS (기기마다 목소리가 다르다)
 */

/** 문장 → [파일 이름, 길이(ms)] */
type Manifest = Record<string, [string, number]>;

let manifest: Manifest = {};
if (typeof window !== "undefined") {
  // 목록이 커서 첫 화면 번들과 따로 받는다. 받기 전에 말하면 브라우저 TTS 로
  void import("./voice-manifest.json")
    .then((m) => {
      manifest = m.default as unknown as Manifest;
    })
    .catch(() => {
      /* ignore */
    });
}

const VOICE_BASE = `${import.meta.env.BASE_URL}voice/`;
/** 음성 파일을 이만큼까지 기다리고, 넘으면 브라우저 TTS 로 */
const LOAD_WAIT_MS = 700;
const clips = new VoiceCache(loadClip);

function decode(c: AudioContext, data: ArrayBuffer): Promise<AudioBuffer | null> {
  return new Promise((resolve) => {
    try {
      // 옛 Safari 는 콜백 방식만 된다
      const p = c.decodeAudioData(data, resolve, () => resolve(null));
      if (p && typeof p.then === "function") p.then(resolve, () => resolve(null));
    } catch {
      resolve(null);
    }
  });
}

async function loadClip(file: string): Promise<AudioBuffer | null> {
  const c = getCtx();
  if (!c) return null;
  const response = await fetch(VOICE_BASE + file);
  return response.ok ? decode(c, await response.arrayBuffer()) : null;
}

export function clearVoicePrefetch() {
  clips.clearPending();
}

/**
 * 이 문장의 음성 파일. said() 로 목소리를 붙인 문장은 그 목소리 파일을 찾고,
 * 아직 없으면 예전 동물 목소리(장난꾸러기) → 병아리 순으로 대신 쓴다.
 */
function findClip(text: string): [string, number] | undefined {
  const { voice, text: plain } = parseSaid(text);
  const t = cleanForSpeech(plain);
  if (voice === "chick") return manifest[t];
  return manifest[voiceKey(voice, t)] ?? manifest[voiceKey("playful", t)] ?? manifest[t];
}

function clipOf(text: string): [string, number] | undefined {
  const clip = findClip(text);
  if (!clip && import.meta.env.DEV && Object.keys(manifest).length > 0) {
    const { voice, text: plain } = parseSaid(text);
    console.warn(`[voice] 음성 파일 없음 (npm run voice:gen): ${voiceKey(voice, cleanForSpeech(plain))}`);
  }
  return clip;
}

/** 곧 말할 문장들의 음성 파일을 미리 받아 둔다 */
export function prefetchSpeech(texts: string | string[]) {
  if (!voiceOn) return;
  for (const t of Array.isArray(texts) ? texts : [texts]) {
    const clip = findClip(t);
    if (clip) clips.prefetch(clip[0]);
  }
}

/* ----- 브라우저 TTS (파일이 없을 때) ----- */

let voices: SpeechSynthesisVoice[] = [];

function loadVoices() {
  try {
    voices = window.speechSynthesis.getVoices();
  } catch {
    voices = [];
  }
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  try {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  } catch {
    /* ignore */
  }
}

function pickKoreanVoice(): SpeechSynthesisVoice | null {
  if (voices.length === 0) loadVoices();
  const ko = voices.filter((v) =>
    v.lang.replace("_", "-").toLowerCase().startsWith("ko"),
  );
  if (ko.length === 0) return null;
  return (
    ko.find((v) => /google/i.test(v.name)) ||
    ko.find((v) => /yuna|유나|sora|소라/i.test(v.name)) ||
    ko.find((v) => /female|여성/i.test(v.name)) ||
    ko[0]
  );
}

export interface SpeakOptions {
  interrupt?: boolean;
  /** 브라우저 TTS 일 때만 쓰인다 (음성 파일은 말투가 이미 정해져 있다) */
  rate?: number;
  pitch?: number;
  /**
   * 음성 파일을 이 빠르기로 튼다 (기본 1). 빠르면 작은 친구처럼 높고, 느리면 졸린 것처럼 낮아져서
   * 같은 녹음으로 다른 친구가 말하는 것처럼 들린다
   */
  speed?: number;
}

/** 이 문장을 말하는 데 걸리는 대략의 시간(ms) (음성 파일이 없을 때) */
function estimateMs(text: string): number {
  const syllables = (cleanForSpeech(parseSaid(text).text).match(/[\uac00-\ud7a3]/g) ?? []).length;
  return Math.min(4000, Math.max(1500, 300 + syllables * 190));
}

/** 이 문장(들)을 말하는 데 걸리는 시간(ms). 안내 잠금 길이에 쓴다 */
export function speakDuration(text: string | string[]): number {
  if (!voiceOn) return 1200;
  const parts = Array.isArray(text) ? text : [text];
  const total = parts.reduce((sum, t) => {
    const clip = findClip(t);
    if (!clip && isOptionalLine(t)) return sum;
    return sum + (clip ? clip[1] + 120 : estimateMs(t));
  }, 0);
  return Math.min(9000, Math.max(900, total));
}

/**
 * 음성 파일 한 개의 길이(ms). 파일이 없으면(브라우저 TTS 로 말하면) null, 음성을 껐으면 0.
 * 말에 맞춰 화면을 한 칸씩 움직일 때 쓴다 (엘리베이터가 층을 셀 때)
 */
export function clipMs(text: string): number | null {
  if (!voiceOn) return 0;
  const clip = findClip(text);
  return clip ? clip[1] : null;
}

/* ----- 차례로 말하기 ----- */

interface QueueItem {
  text: string;
  rate: number;
  pitch: number;
  speed: number;
}

let queue: QueueItem[] = [];
/** 지금 돌고 있는 말하기의 번호 (-1: 없음) */
let pumpGen = -1;
/** 끊을 때마다 올라간다. 진행 중이던 말하기는 자기 번호가 아니면 멈춘다 */
let generation = 0;
let currentSource: AudioBufferSourceNode | null = null;
/** 지금 기다리는 중인 말하기를 바로 끝낸다 */
let abortCurrent: (() => void) | null = null;
let lastCancel = 0;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function playBuffer(buf: AudioBuffer, speed = 1): Promise<void> {
  const c = getCtx();
  if (!c) return Promise.resolve();
  return new Promise((resolve) => {
    try {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = speed;
      src.connect(c.destination);
      currentSource = src;
      const done = () => {
        if (currentSource === src) currentSource = null;
        abortCurrent = null;
        resolve();
      };
      src.onended = done;
      abortCurrent = () => {
        try {
          src.stop();
        } catch {
          /* ignore */
        }
        done();
      };
      src.start();
    } catch {
      resolve();
    }
  });
}

/** 브라우저 TTS 로 읽을 때 목소리마다 조금씩 다르게 (음성 파일이 없을 때만) */
const TTS_TUNE: Partial<Record<Voice, { rate?: number; pitch: number }>> = {
  small: { rate: 1.05, pitch: 1.6 },
  big: { rate: 0.9, pitch: 0.75 },
  playful: { pitch: 1.35 },
  gentle: { rate: 0.95, pitch: 1.15 },
  vehicle: { pitch: 0.7 },
};

async function speakTTS(item: QueueItem, gen: number): Promise<void> {
  if (!("speechSynthesis" in window)) return;
  // Chrome 은 cancel() 직후 speak() 를 종종 무시한다
  const since = performance.now() - lastCancel;
  if (since < 80) await wait(80 - since);
  if (gen !== generation) return; // 기다리는 사이에 끊겼으면 옛 말은 하지 않는다
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      abortCurrent = null;
      window.clearTimeout(guard);
      resolve();
    };
    // onend 가 안 오는 브라우저가 있어서 예상 시간이 지나면 넘어간다
    const guard = window.setTimeout(done, estimateMs(item.text) + 1500);
    abortCurrent = done;
    try {
      const { voice, text } = parseSaid(item.text);
      const tune = TTS_TUNE[voice];
      const u = new SpeechSynthesisUtterance(cleanForSpeech(text));
      u.lang = "ko-KR";
      u.rate = item.rate * (tune?.rate ?? 1);
      u.pitch = tune?.pitch ?? item.pitch;
      u.volume = 1;
      const v = pickKoreanVoice();
      if (v) u.voice = v;
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
    } catch {
      done();
    }
  });
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const t = window.setTimeout(() => resolve(null), ms);
    p.then(
      (v) => {
        window.clearTimeout(t);
        resolve(v);
      },
      () => {
        window.clearTimeout(t);
        resolve(null);
      },
    );
  });
}

async function sayOne(item: QueueItem, gen: number) {
  const clip = clipOf(item.text);
  if (clip) {
    const buf = await withTimeout(clips.get(clip[0]), LOAD_WAIT_MS);
    if (gen !== generation) return;
    if (buf) return playBuffer(buf, item.speed);
  }
  // 울음소리는 음성 파일이 없으면 기계 목소리로 읽지 않는다 (어색하게 섞이지 않게)
  if (isOptionalLine(item.text)) return;
  return speakTTS(item, gen);
}

async function pump() {
  // 끊긴 옛 말하기가 음성 파일을 기다리는 중이어도 새 말은 바로 시작한다 (옛 것은 알아서 멈춘다)
  const gen = generation;
  if (pumpGen === gen) return;
  pumpGen = gen;
  while (queue.length > 0 && gen === generation) {
    const item = queue.shift()!;
    await sayOne(item, gen);
  }
  if (pumpGen === gen) pumpGen = -1;
}

/** 지금 말하고 있거나 말할 차례가 남아 있으면 true */
export function isSpeaking(): boolean {
  return pumpGen !== -1 || queue.length > 0;
}

/**
 * 말이 끝날 때까지 기다렸다가 fn 을 부른다 (적어도 minMs, 길어도 minMs + maxWaitMs 뒤).
 * 화면을 바꾸는 일(스티커 공개·놀이 전환·안내 잠금 풀기)을 실제 소리에 맞추는 데 쓴다.
 * 타이머 id 는 track 으로 넘겨 주므로 부르는 쪽에서 취소할 수 있다.
 */
export function afterSpeech(
  minMs: number,
  maxWaitMs: number,
  fn: () => void,
  track: (id: number) => void,
) {
  const deadline = performance.now() + minMs + maxWaitMs;
  const tick = (ms: number) =>
    track(
      window.setTimeout(() => {
        if (isSpeaking() && performance.now() < deadline) tick(100);
        else fn();
      }, ms),
    );
  tick(minMs);
}

/**
 * 한국어로 말하기. 여러 문장을 주면 차례로 이어서 말한다.
 * interrupt(기본): 지금 하던 말을 끊고 바로 / interrupt:false: 하던 말 뒤에 이어서
 */
export function speak(text: string | string[], opts: SpeakOptions = {}) {
  if (!voiceOn) return;
  if (typeof window === "undefined") return;
  const { interrupt = true, rate = 0.9, pitch = 1.15, speed = 1 } = opts;
  if (interrupt) stopSpeaking();
  for (const t of Array.isArray(text) ? text : [text]) {
    if (cleanForSpeech(parseSaid(t).text)) queue.push({ text: t, rate, pitch, speed });
  }
  void pump();
}

export function stopSpeaking() {
  generation += 1;
  queue = [];
  const abort = abortCurrent;
  abortCurrent = null;
  abort?.();
  if (currentSource) {
    try {
      currentSource.stop();
    } catch {
      /* ignore */
    }
    currentSource = null;
  }
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      lastCancel = performance.now();
    }
  } catch {
    /* ignore */
  }
}
