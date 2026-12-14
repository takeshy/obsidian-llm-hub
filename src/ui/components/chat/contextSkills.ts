import { availableSkillActions } from "src/core/platformCapabilities";
import type { App } from "obsidian";
import { buildChatSystemPromptSuffix, loadSkill, type SkillMetadata } from "src/core/skillsLoader";

export * from "obsidian-llm-hub-common/chat";

/** Routing selects task instructions. A skill explicitly enabled by the user
 * contributes its standing SYSTEM.md preferences on every turn. */
export async function loadChatSkillContext(app: App, enabled: SkillMetadata[], selected: SkillMetadata[]) {
  return {
    skills: availableSkillActions(selected.map(skill => loadSkill(app, skill))),
    promptSuffix: await buildChatSystemPromptSuffix(app, enabled),
  };
}
