import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HTML_ESCAPING_ENTITIES = ["&amp;", "&lt;", "&gt;", "&quot;"];

function listSrcJsFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      files.push(...listSrcJsFiles(path));
    } else if (entry.endsWith(".js")) {
      files.push(path);
    }
  }
  return files;
}

test("shared escapeHtml is the only HTML escaper", () => {
  const srcDir = fileURLToPath(new URL("../src", import.meta.url));
  const allowed = fileURLToPath(
    new URL("../src/services/escape.js", import.meta.url)
  );
  const containing = listSrcJsFiles(srcDir).filter((file) =>
    HTML_ESCAPING_ENTITIES.some((entity) =>
      readFileSync(file, "utf8").includes(entity)
    )
  );

  expect(containing).toEqual([allowed]);
});
