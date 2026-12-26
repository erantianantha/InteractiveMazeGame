export default {
  testMatch: "game.spec.js",
  webServer: {
    command: "python3 -m http.server 8080 --directory dist --bind 127.0.0.1",
    url: "http://127.0.0.1:8080",
  },
};
