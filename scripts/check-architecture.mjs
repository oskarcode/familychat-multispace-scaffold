import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(process.cwd(), "src");
const sourceFiles = (directory) =>
  readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : path.endsWith(".ts") ? [path] : [];
  });
const imports = (path) =>
  Array.from(readFileSync(path, "utf8").matchAll(/(?:from\s+|import\s*\()["']([^"']+)["']/gu), (match) => match[1]);

const violations = [];
for (const path of sourceFiles(join(root, "protocol"))) {
  for (const specifier of imports(path)) {
    if (specifier.includes("/worker/") || specifier.includes("/runtime/") || specifier.includes("cloudflare:")) {
      violations.push(`${relative(root, path)} -> ${specifier}`);
    }
  }
}

if (violations.length > 0) {
  console.error("Protocol boundary violations:\n" + violations.join("\n"));
  process.exit(1);
}
console.log("Architecture boundaries: OK");
