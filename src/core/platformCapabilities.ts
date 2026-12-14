import { Platform } from "obsidian";
import type { McpServerConfig } from "src/types";
import type { LoadedSkill } from "./skillsLoader";

/** Filter the runtime view only. Synced desktop credentials and settings must survive saves. */
export function availableMcpServers(servers: McpServerConfig[] = []): McpServerConfig[] {
  return servers.filter(server => !Platform.isMobile || server.transport !== "stdio");
}

export function availableSkillActions(skills: LoadedSkill[]): LoadedSkill[] {
  return Platform.isMobile ? skills.map(skill => ({ ...skill, scripts: [] })) : skills;
}
