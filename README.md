# Maze Run

Race through ten randomly generated mazes in a browser. The clock starts on your first successful move. You get at least 30 seconds, with extra time for longer routes. If time runs out, retry the same maze with your previous points intact. Reach the flag to bank 10 points per remaining second.

![Maze Run showing the opening level and movement controls](preview.png)

Use the arrow keys, WASD, on-screen buttons or swipe one cell at a time. Escape pauses and resumes play. Switching tabs pauses the clock. Your best score stays in this browser when local storage is available.

## Run locally

Serve the repository with `python3 -m http.server 8000` and open [localhost](http://localhost:8000). The game uses native JavaScript modules and SVG with no runtime dependencies.

## How it works

An iterative depth-first search carves passages through grids that grow from 7×7 to 16×16, one row and column per level. Each new passage connects one unvisited cell, giving every pair of cells exactly one simple path. Rendering and movement read the same four direction bits per cell, so resizing the board cannot change collision detection.

## Test and deploy

With Node.js 24, Python 3 and Google Chrome installed, run these commands in a POSIX shell.

```sh
npm ci
npm test
npm run build
npm run e2e
```

The unit suite checks 1,000 random boards. Playwright runs a predictable route through the built game at two viewport widths and checks timeout, pause, retry and score persistence.

Publish the contents of `dist/` on a static host. The GitHub Actions workflow also packages this directory as the **maze-run** artifact after tests pass. Relative asset paths support hosting under a project subdirectory. No server configuration or secrets are required.
