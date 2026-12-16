// Pipeline Service API
// Re-exports all API functions and types

// Types
export * from "./types";

// API Client
export { api, apiRequest, ApiClientError } from "./client";

// Pipelines
export {
  listPipelines,
  createPipeline,
  getPipeline,
  getPipelineBySlug,
  updatePipeline,
  deletePipeline,
  archivePipeline,
  activatePipeline,
  listPipelineVersions,
  createPipelineVersion,
  getCurrentPipelineVersion,
  getPipelineVersion,
  setCurrentVersion,
  comparePipelineVersions,
  getPipelineSpec,
  updatePipelineSpec,
  estimateMemory,
} from "./pipelines";

// LoRA Adapters
export {
  listLoraAdapters,
  createLoraAdapter,
  getLoraAdapter,
  updateLoraAdapter,
  deleteLoraAdapter,
  getLoraUploadUrl,
  uploadLoraWeights,
  validateLoraAdapter,
  uploadFileToPresignedUrl,
  calculateSha256,
  uploadLoraAdapterWeights,
  checkAdapterCompatibility,
} from "./lora-adapters";

// Guardrails
export {
  listGuardrails,
  createGuardrail,
  getGuardrail,
  updateGuardrail,
  deleteGuardrail,
  enableGuardrail,
  disableGuardrail,
  testGuardrail,
  listPipelineGuardrails,
} from "./guardrails";

// Prompt Templates
export {
  listPromptTemplates,
  createPromptTemplate,
  getPromptTemplate,
  updatePromptTemplate,
  deletePromptTemplate,
  listPromptTemplateVersions,
  getPromptTemplateVersion,
  renderPromptTemplate,
  listPipelinePromptTemplates,
  extractVariables,
  previewRender,
} from "./prompts";

// Sweep Spaces
export {
  listPipelineSweepSpaces,
  createSweepSpace,
  getSweepSpace,
  updateSweepSpace,
  deleteSweepSpace,
  expandSweepSpace,
  estimateConfigCount,
  validateSweepSpace,
} from "./sweep-spaces";

// Weight Cache
export {
  getCacheStatus,
  listWeightCaches,
  warmCache,
  invalidateCache,
  formatCacheSize,
  getCacheStatusDisplay,
  getTimeSinceLastUsed,
} from "./cache";

// React Hooks
export {
  usePipelines,
  usePipeline,
  usePipelineBySlug,
  usePipelineVersions,
  useCurrentPipelineVersion,
  usePipelineSpec,
  useLoraAdapters,
  useLoraAdapter,
  useGuardrails,
  useGuardrail,
  usePipelineGuardrails,
  usePromptTemplates,
  usePromptTemplate,
  usePipelinePromptTemplates,
  useSweepSpaces,
  useSweepSpace,
  useWeightCaches,
  useCacheStatus,
  useMutation,
} from "./hooks";
