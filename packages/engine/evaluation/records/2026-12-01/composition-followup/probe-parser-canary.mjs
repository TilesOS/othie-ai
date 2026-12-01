import assert from "node:assert/strict";
import { createRequire, registerHooks } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [prefix, ...extra] = process.argv.slice(2);
assert(prefix && !extra.length, "Usage: node probe-parser-canary.mjs <isolated npm prefix>");
const parentURL = pathToFileURL(resolve(prefix, "package.json")).href;
const require = createRequire(parentURL);
const parserPackage = createRequire(require.resolve("@typescript-eslint/parser/package.json"));
const estreePackage = createRequire(parserPackage.resolve("@typescript-eslint/typescript-estree/package.json"));
const website = new URL("../../../../../../apps/website/lib/", import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier, specifier === "@typescript-eslint/parser" ? { ...context, parentURL } : context);
  },
});
try {
  const { parserGlobCases } = await import(new URL("lint-parser-fixtures.ts", website));
  const { probeParserGlobCase } = await import(new URL("lint-parser-harness.ts", website));
  const rows = [];
  for (const item of parserGlobCases) {
    const { outcome, type } = await probeParserGlobCase(item);
    rows.push({ id: item.id, expected: item.expected, observed: outcome, type,
      passed: outcome === item.expected && type === (item.expected === "typed" ? "number" : null) });
  }
  const passed = rows.filter((row) => row.passed).length;
  console.log(JSON.stringify({
    parser: parserPackage("./package.json").version, estree: estreePackage("./package.json").version,
    minimatch: estreePackage("minimatch/package.json").version, typescript: require("typescript/package.json").version,
    passed, total: rows.length, rows,
  }, null, 2));
  if (passed !== rows.length) process.exitCode = 1;
} finally {
  hooks.deregister();
}
