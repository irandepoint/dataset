import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
const localFontDirectory = join(process.cwd(), "public/fonts");

describe("locally bundled Vazirmatn font", () => {
  it("defines local regular and bold Arabic and Latin font faces", () => {
    expect(stylesheet).toContain('@font-face');
    expect(stylesheet).toContain('font-family: "Vazirmatn"');
    expect(stylesheet).toContain("font-display: swap");
    expect(stylesheet).toContain(
      'src: url("/fonts/vazirmatn-arabic-400-normal.woff2")',
    );
    expect(stylesheet).toContain(
      'src: url("/fonts/vazirmatn-arabic-700-normal.woff2")',
    );
    expect(stylesheet).not.toMatch(/https?:\/\//);

    for (const filename of [
      "vazirmatn-arabic-400-normal.woff2",
      "vazirmatn-arabic-700-normal.woff2",
      "vazirmatn-latin-400-normal.woff2",
      "vazirmatn-latin-700-normal.woff2",
      "vazirmatn-latin-ext-400-normal.woff2",
      "vazirmatn-latin-ext-700-normal.woff2",
    ]) {
      expect(existsSync(join(localFontDirectory, filename))).toBe(true);
    }
  });

  it("applies Vazirmatn to document text and form controls", () => {
    expect(stylesheet).toMatch(/body\s*\{[^}]*font-family:\s*"Vazirmatn"/s);
    expect(stylesheet).toMatch(
      /button,[\s\S]*?\.form-control\s*\{[^}]*font-family:\s*"Vazirmatn"/,
    );
  });
});
