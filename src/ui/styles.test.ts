import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildChatStyles } from "obsidian-llm-hub-common/styles";
import { expect, it } from "vitest";

it("ships the generated host and shared styles without Obsidian CSS warnings", async () => {
  const dir = await mkdtemp(join(tmpdir(), "llm-hub-styles-"));
  try {
    const output = join(dir, "styles.css");
    await buildChatStyles({ classPrefix: "llm-hub", output });
    const css = await readFile(output, "utf8");
    const normalize = (text: string) => text.replaceAll("\r\n", "\n");
    expect(normalize(await readFile("styles.css", "utf8"))).toBe(normalize(css));
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules.match(/!\s*important\b|:has\(|display\s*:\s*contents\b/gi)).toBeNull();
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
