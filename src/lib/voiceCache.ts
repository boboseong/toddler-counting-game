import { isLowSpec } from "./lowSpec";

interface Clip {
  data: Promise<AudioBuffer | null>;
  bytes: number;
}

const MAX_CLIPS = 120;
const LIGHT_BYTES = 16 * 1024 * 1024;
const LIGHT_PREFETCH = 3;

/** MP3의 디스크 캐시와는 별개다. 재생을 위해 풀어 놓은 음성만 오래된 것부터 비운다. */
export class VoiceCache {
  private clips = new Map<string, Clip>();
  private bytes = 0;
  private pending = new Set<string>();
  private loading = 0;

  constructor(private read: (file: string) => Promise<AudioBuffer | null>) {}

  private trim() {
    const limit = isLowSpec() ? LIGHT_BYTES : Infinity;
    while (this.clips.size > MAX_CLIPS || this.bytes > limit) {
      const oldest = this.clips.entries().next().value;
      if (!oldest) break;
      this.bytes -= oldest[1].bytes;
      this.clips.delete(oldest[0]);
    }
  }

  /** 지금 말할 문장은 미리 받는 줄을 기다리지 않는다. 이미 받는 중이면 같은 요청을 쓴다. */
  get(file: string) {
    this.pending.delete(file);
    let clip = this.clips.get(file);
    if (clip) {
      this.clips.delete(file);
    } else {
      clip = { data: this.read(file).catch(() => null), bytes: 0 };
      clip.data.then((buffer) => {
        const current = this.clips.get(file);
        if (!current || current !== clip) return;
        if (!buffer) {
          this.clips.delete(file);
          return;
        }
        current.bytes = buffer.length * buffer.numberOfChannels * Float32Array.BYTES_PER_ELEMENT;
        this.bytes += current.bytes;
        this.trim();
      });
    }
    this.clips.set(file, clip);
    this.trim();
    return clip.data;
  }

  prefetch(file: string) {
    if (!isLowSpec() || this.clips.has(file)) {
      void this.get(file);
      return;
    }
    this.pending.add(file);
    this.drain();
  }

  private drain() {
    while (this.loading < LIGHT_PREFETCH && this.pending.size) {
      const file = this.pending.values().next().value!;
      this.loading++;
      void this.get(file).then(() => {
        this.loading--;
        this.drain();
      });
    }
  }

  /** 놀이를 떠나면 아직 시작하지 않은 미리 받기만 취소한다. */
  clearPending() {
    this.pending.clear();
    this.trim();
  }
}
