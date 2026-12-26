import { generate, move, sizes, timeLimit } from "./engine.js";
const el = (id) => document.getElementById(id);
let level,
  score,
  n,
  cells,
  trail,
  state,
  remaining,
  deadline,
  best = 0;
try {
  best = Number(localStorage.getItem("maze-best")) || 0;
} catch {}
const seconds = () => Math.ceil(remaining / 1000);
function point(i) {
  return [(i % n) + 0.5, Math.floor(i / n) + 0.5];
}
function draw() {
  let walls = "M0 0H" + n + "V" + n + "H0Z";
  cells.forEach((mask, i) => {
    const x = i % n,
      y = Math.floor(i / n);
    if (x && !(mask & 8)) walls += "M" + x + " " + y + "v1";
    if (y && !(mask & 1)) walls += "M" + x + " " + y + "h1";
  });
  el("maze").setAttribute("viewBox", [-0.1, -0.1, n + 0.2, n + 0.2].join(" "));
  el("maze").innerHTML =
    `<path d="${walls}" stroke="#173b32" stroke-width=".15" stroke-linecap="round" fill="none"/>
 <g transform="translate(${n - 1} ${n - 1})"><path d="M.29 .85V.16L.83 .37 .29 .57" stroke="#173b32" stroke-width=".065" fill="#ffd24b"/></g>
 <polyline id="trail" fill="none" stroke="#ffbb91" stroke-width=".1" stroke-linejoin="round"/>
 <g id="player"><circle r=".32" fill="#ff6429" stroke="#943412" stroke-width=".04"/><path d="M-.09 -.05v.09M.09 -.05v.09" stroke="#173b32" stroke-linecap="round" stroke-width=".06"/></g>`;
  position();
}
function position() {
  el("player").setAttribute(
    "transform",
    "translate(" + point(trail.at(-1)) + ")",
  );
  el("trail").setAttribute("points", trail.map(point).join(" "));
  el("maze").setAttribute(
    "aria-label",
    n +
      " by " +
      n +
      " maze. Player at column and row " +
      point(trail.at(-1))
        .map((v) => v + 0.5)
        .join(", ") +
      ". Flag at bottom right.",
  );
}
function update(next) {
  state = next;
  const dialog = {
    paused: ["Paused", "Resume"],
    lost: ["Time’s up", "Retry level"],
    won: ["Run complete!", "Play again"],
    clear: ["Level cleared", "Next level"],
  }[state];
  el("overlay").hidden = !dialog;
  el("pause").disabled = state !== "playing";
  el("status").textContent = dialog
    ? dialog[0] + " · " + score + " pts"
    : state === "ready"
      ? "Move to start the clock"
      : "Arrows / WASD / swipe";
  if (dialog) {
    el("message").textContent = dialog[0];
    el("action").textContent = dialog[1];
    el("action").focus({ preventScroll: true });
  }
  el("level").textContent = level + " / " + sizes.length;
  el("time").textContent = seconds() + "s";
  el("score").textContent = score;
  el("best").textContent = best || "—";
}
function start(first = true) {
  if (first) {
    score = 0;
    level = 1;
  } else level++;
  n = sizes[level - 1];
  cells = generate(n);
  restartLevel();
}
function restartLevel() {
  trail = [0];
  remaining = timeLimit(cells) * 1000;
  draw();
  update("ready");
}
function tick() {
  if (state !== "playing") return;
  remaining = Math.max(0, deadline - performance.now());
  el("time").textContent = seconds() + "s";
  if (!remaining) update("lost");
}
function resume() {
  deadline = performance.now() + remaining;
  update("playing");
}
function step(d) {
  tick();
  if (!["ready", "playing"].includes(state)) return;
  const i = trail.at(-1),
    j = move(cells, i, d);
  if (i === j) return;
  if (state === "ready") resume();
  if (j === trail.at(-2)) trail.pop();
  else trail.push(j);
  position();
  if (j === cells.length - 1) {
    score += seconds() * 10;
    best = Math.max(best, score);
    try {
      localStorage.setItem("maze-best", best);
    } catch {}
    update(level === sizes.length ? "won" : "clear");
  }
}
function pause() {
  tick();
  if (state === "playing") update("paused");
}
el("pause").onclick = pause;
el("reset").onclick = () => start();
el("action").onclick = () => {
  if (state === "paused") return resume();
  if (state === "lost") return restartLevel();
  start(state === "won");
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === "escape" && !e.repeat)
    return state === "paused" ? resume() : pause();
  const d = [
    "arrowup",
    "arrowright",
    "arrowdown",
    "arrowleft",
    "w",
    "d",
    "s",
    "a",
  ].indexOf(key);
  if (d >= 0) {
    e.preventDefault();
    step(d % 4);
  }
});
document
  .querySelectorAll("#pad button")
  .forEach((button, i) => (button.onclick = () => step([0, 3, 2, 1][i])));
let origin;
el("maze").onpointerdown = (e) => {
  origin = [e.clientX, e.clientY];
  e.currentTarget.setPointerCapture(e.pointerId);
};
el("maze").onpointerup = (e) => {
  if (!origin) return;
  const x = e.clientX - origin[0],
    y = e.clientY - origin[1];
  origin = null;
  if (Math.max(Math.abs(x), Math.abs(y)) > 12)
    step(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0);
};
start();
setInterval(tick, 100);
