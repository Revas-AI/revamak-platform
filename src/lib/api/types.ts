// Pipeline Service API Types

// =====================
// Common Types
// =====================

export type PipelineStatus = "draft" | "active" | "archived";
export type TaskType = "generation" | "classification" | "embedding";
export type Quantization = "fp16" | "int8" | "int4" | "awq" | "gptq";
export type LoraStatus = "uploading" | "validating" | "ready" | "failed";
export type GuardrailKind = "input_filter" | "output_filter" | "pii_redaction" | "content_moderation";
export type GuardrailAction = "block" | "warn" | "redact" | "log";
export type SweepStrategy = "grid" | "random" | "bayesian";
export type CacheStatus = "pending" | "downloading" | "cached" | "evicted";

// =====================
// Pipeline
// =====================

export interface Pipeline {
  id: string;
  workspace_id: string;
  name: string;
  slug: string;
  description: string;
  current_version: number;
  base_model: string;
  quantization: Quantization;
  context_length: number;
  task_type: TaskType;
  status: PipelineStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePipelineRequest {
  name: string;
  slug?: string;
  description?: string;
  base_model: string;
  quantization?: Quantization;
  context_length?: number;
  task_type: TaskType;
}

export interface UpdatePipelineRequest {
  name?: string;
  description?: string;
  base_model?: string;
  quantization?: Quantization;
  context_length?: number;
  task_type?: TaskType;
}

export interface ListPipelinesParams {
  status?: PipelineStatus;
  task_type?: TaskType;
  limit?: number;
  offset?: number;
}

// =====================
// Pipeline Version
// =====================

export interface PipelineVersion {
  id: string;
  pipeline_id: string;
  workspace_id: string;
  version: number;
  spec: Record<string, unknown>;
  base_model?: string;
  quantization?: Quantization;
  lora_adapter_id?: string;
  commit_msg: string;
  created_by: string;
  created_at: string;
}

export interface CreatePipelineVersionRequest {
  spec: Record<string, unknown>;
  base_model?: string;
  quantization?: Quantization;
  lora_adapter_id?: string;
  commit_msg: string;
}

export interface VersionComparison {
  version_a: number;
  version_b: number;
  diff: string;
}

// =====================
// Pipeline Spec
// =====================

export interface EngineConfig {
  engine?: "vllm" | "tgi";
  max_batch_size?: number;
  max_num_seqs?: number;
  tensor_parallel_size?: number;
  speculative_decoding?: boolean;
  speculative_model?: string;
  [key: string]: unknown;
}

export interface SamplingParams {
  temperature?: number;
  top_p?: number;
  top_k?: number;
  max_tokens?: number;
  stop_sequences?: string[];
  presence_penalty?: number;
  frequency_penalty?: number;
  [key: string]: unknown;
}

export interface TokenizerConfig {
  add_special_tokens?: boolean;
  truncation?: boolean;
  max_length?: number;
  padding?: string;
  [key: string]: unknown;
}

export interface Transform {
  type: string;
  config: Record<string, unknown>;
}

export interface GPURequirements {
  min_memory_gb: number;
  recommended_gpu: string;
  tensor_parallel?: number;
}

export interface PipelineSpec {
  id: string;
  pipeline_version_id: string;
  workspace_id: string;
  engine_config: EngineConfig;
  sampling_params: SamplingParams;
  tokenizer_config: TokenizerConfig;
  preprocessing: Transform[];
  postprocessing: Transform[];
  memory_estimate_bytes: number;
  gpu_requirements: GPURequirements;
}

export interface UpdatePipelineSpecRequest {
  engine_config?: EngineConfig;
  sampling_params?: SamplingParams;
  tokenizer_config?: TokenizerConfig;
  preprocessing?: Transform[];
  postprocessing?: Transform[];
  gpu_requirements?: GPURequirements;
}

export interface MemoryEstimate {
  memory_bytes: number;
  memory_gb: number;
  recommended_gpu: string;
  quantization_multiplier: number;
}

// =====================
// LoRA Adapter
// =====================

export interface LoraAdapter {
  id: string;
  workspace_id: string;
  client_workspace_id?: string;
  name: string;
  description: string;
  base_model: string;
  rank: number;
  alpha: number;
  target_modules: string[];
  weights_url?: string;
  weights_sha256?: string;
  size_bytes?: number;
  status: LoraStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateLoraAdapterRequest {
  name: string;
  description?: string;
  base_model: string;
  rank: number;
  alpha: number;
  target_modules: string[];
  client_workspace_id?: string;
}

export interface UpdateLoraAdapterRequest {
  name?: string;
  description?: string;
  rank?: number;
  alpha?: number;
  target_modules?: string[];
}

export interface LoraUploadUrlResponse {
  upload_url: string;
  expires_at: string;
}

export interface UploadLoraWeightsRequest {
  weights_url: string;
  weights_sha256: string;
  size_bytes: number;
}

export interface AdapterCompatibility {
  compatible: boolean;
  pipeline_base_model: string;
  adapter_base_model: string;
  message?: string;
}

// =====================
// Prompt Template
// =====================

export interface PromptTemplate {
  id: string;
  workspace_id: string;
  pipeline_id?: string;
  name: string;
  description: string;
  template: string;
  variables: string[];
  version: number;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PromptTemplateVersion {
  version: number;
  template: string;
  variables: string[];
  created_at: string;
  created_by: string;
}

export interface CreatePromptTemplateRequest {
  name: string;
  description?: string;
  template: string;
  pipeline_id?: string;
}

export interface UpdatePromptTemplateRequest {
  name?: string;
  description?: string;
  template?: string;
}

export interface RenderPromptRequest {
  variables: Record<string, string>;
}

export interface RenderPromptResponse {
  rendered: string;
}

// =====================
// Guardrail
// =====================

export interface Guardrail {
  id: string;
  workspace_id: string;
  pipeline_id?: string;
  name: string;
  kind: GuardrailKind;
  config: Record<string, unknown>;
  action: GuardrailAction;
  priority: number;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateGuardrailRequest {
  name: string;
  kind: GuardrailKind;
  config: Record<string, unknown>;
  action: GuardrailAction;
  priority?: number;
  pipeline_id?: string;
}

export interface UpdateGuardrailRequest {
  name?: string;
  config?: Record<string, unknown>;
  action?: GuardrailAction;
  priority?: number;
}

export interface TestGuardrailRequest {
  input: string;
}

export interface TestGuardrailResponse {
  triggered: boolean;
  action_taken: GuardrailAction;
  details?: Record<string, unknown>;
}

export interface ListGuardrailsParams {
  kind?: GuardrailKind;
  enabled?: boolean;
}

// =====================
// Sweep Space
// =====================

export interface SweepSpace {
  id: string;
  pipeline_id: string;
  workspace_id: string;
  name: string;
  parameters: Record<string, ParameterRange>;
  constraints: Record<string, unknown>;
  strategy: SweepStrategy;
  created_at: string;
}

export interface ParameterRange {
  type: "range" | "choice" | "uniform" | "log_uniform";
  min?: number;
  max?: number;
  choices?: (string | number | boolean)[];
  step?: number;
}

export interface CreateSweepSpaceRequest {
  name: string;
  parameters: Record<string, ParameterRange>;
  constraints?: Record<string, unknown>;
  strategy: SweepStrategy;
}

export interface UpdateSweepSpaceRequest {
  name?: string;
  parameters?: Record<string, ParameterRange>;
  constraints?: Record<string, unknown>;
  strategy?: SweepStrategy;
}

export interface ExpandSweepSpaceParams {
  max_configs?: number;
}

export interface ExpandedConfig {
  config_id: string;
  parameters: Record<string, unknown>;
}

// =====================
// Weight Cache
// =====================

export interface WeightCache {
  id: string;
  workspace_id: string;
  pipeline_id: string;
  target_id: string;
  model_hash: string;
  size_bytes: number;
  status: CacheStatus;
  cached_at?: string;
  last_used_at?: string;
  expires_at?: string;
  created_at: string;
}

export interface CacheStatusResponse {
  pipeline_id: string;
  target_id: string;
  status: CacheStatus;
  size_bytes?: number;
  cached_at?: string;
  last_used_at?: string;
}

export interface WarmCacheRequest {
  target_id: string;
}

export interface ListCachesParams {
  status?: CacheStatus;
}

// =====================
// API Response Types
// =====================

export interface ApiError {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}
