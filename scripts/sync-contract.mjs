// Copia el contrato del back. Con --check solo avisa si quedó desactualizado.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const from = new URL("../../DiaEspecialBack2027/src/contract/", import.meta.url);
const to = new URL("../src/contract/", import.meta.url);
const read = (url) => {
  try {
    return readFileSync(url, "utf8").replaceAll("\r\n", "\n");
  } catch {
    return null;
  }
};

mkdirSync(to, { recursive: true });
let outdated = 0;
for (const file of readdirSync(from)) {
  const source = read(new URL(file, from));
  if (source === read(new URL(file, to))) continue;
  outdated++;
  if (!process.argv.includes("--check")) writeFileSync(new URL(file, to), source);
  console.log(`${file}: ${process.argv.includes("--check") ? "desactualizado" : "actualizado"}`);
}
if (!outdated) console.log("El contrato está al día.");
else if (process.argv.includes("--check")) process.exit(1);
