// node --import tsx --test scripts/stairs.test.ts
import assert from "node:assert/strict";
import test from "node:test";
import { stairLayout } from "../src/art/stairs";
import { STAIR_LEVELS, stairChoices, stairPath } from "../src/lib/data";

for (const [level, lv] of STAIR_LEVELS.entries()) {
  for (const dir of ["up", "down"] as const) {
    if (lv.dir !== "both" && lv.dir !== dir) continue;
    const delta = dir === "up" ? 1 : -1;
    test(`${level + 1}단계 ${dir} · 이웃한 한 층의 편지만 정답이고 모든 보기가 단계 안에 있다`, () => {
      // 무작위 출발층과 관계없이 범위 양 끝을 포함한 모든 문제를 검사한다.
      for (let floor = lv.min; floor <= lv.max; floor++) {
        const answer = floor + delta;
        if (answer < lv.min || answer > lv.max) continue;
        const choices = stairChoices(floor, answer, lv);
        assert.equal(choices.length, lv.choices);
        assert.equal(new Set(choices).size, lv.choices);
        assert.ok(choices.includes(answer));
        assert.ok(!choices.includes(floor));
        assert.ok(choices.every((n) => n >= lv.min && n <= lv.max));
      }
    });

    test(`${level + 1}단계 ${dir} · 말하는 순서와 그림의 높이가 일치한다`, () => {
      const path = stairPath(lv, dir);
      assert.equal(path.length, lv.hops + 1);
      assert.ok(path.every((n, i) => n === path[0] + i * delta && n >= lv.min && n <= lv.max));
      if (lv.fromEnd) assert.equal(path[0], dir === "up" ? lv.min : lv.max);
      else if (lv.max - lv.min > lv.hops) assert.notEqual(stairPath(lv, dir, path[0])[0], path[0]);

      for (const [w, h] of [[304, 323], [286, 230], [630, 702]]) {
        const board = stairLayout(w, h, path.length, dir);
        assert.ok(board.width * board.scale <= w + .01 && board.height * board.scale <= h + .01);
        board.floors.forEach(({ x, y, left }, i) => {
          assert.ok(x > 0 && x < board.width && y > board.size && y < board.height);
          if (i > 0) {
            const prev = board.floors[i - 1];
            assert.notEqual(left, prev.left);
            assert.equal(Math.sign(prev.y - y), path[i] - path[i - 1]);
          }
        });
      }
    });
  }
}
