import test from "node:test";
import assert from "node:assert/strict";
import { generate, move, sizes, timeLimit } from "./engine.js";
for (const n of sizes)
  test("Connected, bounded, reversible " + n + "×" + n, () => {
    for (let k = 0; k < 100; k++) {
      const cells = generate(n),
        visited = new Set([0]);
      assert(timeLimit(cells) >= 30);
      let edges = 0;
      for (const i of visited)
        for (let d = 0; d < 4; d++) {
          const j = move(cells, i, d);
          if (i === j) continue;
          assert(j >= 0 && j < n * n);
          assert.equal(
            Math.abs((i % n) - (j % n)) +
              Math.abs(Math.floor(i / n) - Math.floor(j / n)),
            1,
          );
          assert.equal(move(cells, j, (d + 2) % 4), i);
          visited.add(j);
          edges++;
        }
      assert.equal(visited.size, n * n);
      assert.equal(edges, 2 * (n * n - 1));
    }
  });
test("long winding routes get extra time", () => {
  assert.equal(timeLimit(generate(7, () => 0)), 30);
  assert.equal(timeLimit(generate(16, () => 0)), 36);
});
