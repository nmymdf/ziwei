// 把看盤引擎打包後載入（和電腦版會用的是同一份），給考試和測試共用
import { build } from "esbuild"; import { pathToFileURL, fileURLToPath } from "node:url"; import path from "node:path"; import os from "node:os";
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src");
export async function load() {
  const out = path.join(os.tmpdir(), `zw-${process.pid}.mjs`);
  await build({ stdin: { contents: `import "./butler.js"; export * from "./flow.js"; export * from "./check.js"; export * from "./model.js"; export * from "./scene.js"; export * from "./demo.js";`, resolveDir: src }, bundle: true, platform: "node", format: "esm", mainFields: ["module", "main"], outfile: out, logLevel: "error" });
  const m = await import(pathToFileURL(out)), J = JSON.stringify;
  return { ...m, open: b => JSON.parse(globalThis.zwOpen(J(b))), view: (b, v) => JSON.parse(globalThis.zwView(J({ ...b, ...v }))) };
}
// 虛構命盤：生日隨意挑的，不是任何真人
export const WHEN = "2026-12-30", PEOPLE = { p72: ["1972-8-19", 2, "男"], p49: ["1949-11-8", 7, "女"], p17: ["2017-6-21", 0, "男"], p91: ["1991-4-5", 5, "男"], p08: ["2008-12-12", 9, "女"], p83: ["1983-9-20", 10, "女"] };
export const birth = k => { const [date, hour, gender] = PEOPLE[k] || k.split("_").map((x, i) => i === 1 ? +x : x); return { date, hour, gender, when: WHEN }; };
