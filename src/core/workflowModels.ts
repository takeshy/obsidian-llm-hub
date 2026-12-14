import type { WorkflowModelOption } from "obsidian-llm-hub-common/workflow";
import type { LlmHubSettings } from "src/types";
import { getAvailableModels } from "./availableModels";

export function getWorkflowModelOptions(settings: LlmHubSettings): WorkflowModelOption[] {
  return getAvailableModels(settings)
    .filter(model => model.name !== "claude-cli")
    .map(model => ({ value: model.name, label: model.displayName }));
}
