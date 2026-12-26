// Each cell stores open passages in north, east, south, west order.
export function neighbor(i, d, n) {
  const x = i % n,
    y = Math.floor(i / n);
  if ([y === 0, x === n - 1, y === n - 1, x === 0][d]) return -1;
  return i + [-n, 1, n, -1][d];
}
export function generate(n, random = Math.random) {
  const cells = Array(n * n).fill(0),
    stack = [0];
  while (stack.length) {
    const i = stack.at(-1);
    const choices = [0, 1, 2, 3].filter((d) => cells[neighbor(i, d, n)] === 0);
    if (!choices.length) {
      stack.pop();
      continue;
    }
    const d = choices[Math.floor(random() * choices.length)],
      j = neighbor(i, d, n);
    cells[i] |= 1 << d;
    cells[j] |= 1 << ((d + 2) % 4);
    stack.push(j);
  }
  return cells;
}
export function move(cells, i, d) {
  return cells[i] & (1 << d) ? neighbor(i, d, Math.sqrt(cells.length)) : i;
}

export const sizes = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

// Budget time for the actual route, including a margin for wrong turns.
export function timeLimit(cells) {
  const distance = new Map([[0, 0]]);
  for (const [cell, steps] of distance) {
    if (cell === cells.length - 1)
      return Math.max(30, Math.ceil(15 + steps * 0.7));
    for (let direction = 0; direction < 4; direction++) {
      const next = move(cells, cell, direction);
      if (!distance.has(next)) distance.set(next, steps + 1);
    }
  }
  throw new Error("Unreachable flag");
}
