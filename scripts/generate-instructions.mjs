// Generates the workflow texts embedded in worker/index.js from core/SAFETY.md and skills/*/SKILL.md,
// and syncs the per-skill copies in skills/*/references/SAFETY.md.
// core/ and skills/ are the single source of truth; never edit the embedded texts by hand.
// Usage: node scripts/generate-instructions.mjs          (write)
//        node scripts/generate-instructions.mjs --check  (exit 1 if anything is out of date)
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const check = process.argv.includes("--check");
// Must match the Skill list in server/app.py.
const SKILLS = ["clinical", "cardiology", "neurorad", "pharmacology", "academy", "medbrief"];

const safety = await readFile(resolve(root, "core/SAFETY.md"), "utf8");
const instructions = {};
for (const skill of SKILLS) {
  // Same composition as get_skill_instructions in server/app.py.
  instructions[skill] = safety + "\n\n" + (await readFile(resolve(root, "skills", skill, "SKILL.md"), "utf8"));
}

const outdated = [];
const update = async (path, next) => {
  const current = await readFile(path, "utf8").catch(() => null);
  if (current === next) return;
  outdated.push(path.slice(root.length + 1));
  if (!check) await writeFile(path, next);
};

for (const skill of SKILLS) await update(resolve(root, "skills", skill, "references/SAFETY.md"), safety);

const workerPath = resolve(root, "worker/index.js");
const worker = await readFile(workerPath, "utf8");
const pattern = /^const instructions = .*;\n/m;
if (!pattern.test(worker)) throw new Error("worker/index.js: 'const instructions = ...;' line not found");
const line = `const instructions = ${JSON.stringify(instructions)};\n`;
await update(workerPath, worker.replace(pattern, () => line));

if (check && outdated.length) {
  console.error(`Out of date: ${outdated.join(", ")}\nRun: npm run generate`);
  process.exit(1);
}
console.log(outdated.length ? `Updated: ${outdated.join(", ")}` : "Instructions up to date");
