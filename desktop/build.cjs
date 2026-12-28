require("esbuild").buildSync({
  entryPoints: ["server.ts"],
  outfile: "desktop/backend.cjs",
  platform: "node",
  target: "node24",
  format: "cjs",
  bundle: true,
});
