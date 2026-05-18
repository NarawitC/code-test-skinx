import { defineConfig } from "tsup";

/**
 * Build with esbuild (via tsup) instead of `tsc` emit: required because
 * `allowImportingTsExtensions` forbids `tsc` from emitting. esbuild
 * resolves the `@/*` alias and `.ts`-extension imports from tsconfig.json
 * and inlines them; `tsc --noEmit` (the `typecheck` script) still owns
 * type safety.
 *
 * Dependencies are kept external (tsup excludes package.json `dependencies`
 * by default) so TypeORM/pg/express load from node_modules at runtime.
 */
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node22",
  platform: "node",
  outDir: "dist",
  tsconfig: "tsconfig.json",
  clean: true,
  sourcemap: true,
  splitting: false,
  dts: false,
});
