import {
  getApiProviderModelName, getLocalLlmConfig, isApiProviderModel, isImageGenerationModel,
  isLocalLlmModel, isLocalLlmToolsEnabled, type LlmHubSettings, type ModelType, type VaultToolMode,
} from "../types";

export function isGemma4(model: string): boolean {
  return (isApiProviderModel(model) ? getApiProviderModelName(model) : model).toLowerCase().includes("gemma-4");
}

/** Model restrictions take precedence over a single command and the saved preference. */
export function chatVaultAccess(
  model: ModelType, settings: LlmHubSettings, ragSetting: string | null,
  preferred: VaultToolMode, override?: VaultToolMode | null,
) {
  const localConfig = getLocalLlmConfig(model, settings);
  const restrictedCli = model === "antigravity-cli" || model === "claude-cli"
    || (isLocalLlmModel(model) && !(localConfig && isLocalLlmToolsEnabled(localConfig, localConfig.model)));
  const gemmaRag = isGemma4(model) && ragSetting !== null;
  const requested = override ?? preferred;
  // Unknown values from workspace JSON must never enable writes.
  const mode: VaultToolMode = restrictedCli || gemmaRag || isImageGenerationModel(model)
    || !["all", "noSearch", "readOnly", "none"].includes(requested) ? "none" : requested;
  return { mode, restrictedCli, gemmaRag, localConfig };
}
