export default {
  base: "./",
  server: { proxy: { "/api": "http://localhost:8080" } },
  build: { assetsInlineLimit: 999999 },
};
