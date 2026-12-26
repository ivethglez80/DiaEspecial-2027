// Compara cada idioma con es.json: avisa si faltan o sobran textos.
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../src/messages/", import.meta.url);
const BASE = "es.json";

const flatten = (value, path = "") =>
  typeof value === "string"
    ? [[path, value]]
    : Object.entries(value).flatMap(([key, child]) =>
        flatten(child, path ? `${path}.${key}` : key),
      );

const load = (file) =>
  new Map(flatten(JSON.parse(readFileSync(new URL(file, dir), "utf8"))));

const base = load(BASE);
const problems = [];
const files = readdirSync(dir).filter((file) => file.endsWith(".json"));

for (const file of files) {
  const messages = load(file);
  for (const key of base.keys())
    if (!messages.get(key)?.trim()) problems.push(`${file}: falta "${key}"`);
  for (const key of messages.keys())
    if (!base.has(key)) problems.push(`${file}: sobra "${key}"`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${files.length} idiomas completos, ${base.size} textos cada uno.`);
