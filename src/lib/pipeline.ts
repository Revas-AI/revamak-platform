// Mock data for the Canvas + code pipeline editor.
export type Tone = "healthy" | "alert" | "neutral" | "promoted";
export type Status = { tone: Tone; label: string };

// ---------- Canvas + code ----------
export const pipeline = {
  name: "support-classifier", branch: "ama/fp8-sweep", base: "main",
  yaml: `# revamak.yaml · support-classifier
# one spec: the canvas and this file edit the same thing
pipeline: support-classifier
model:
  source: hf://northwind/llama-3.1-8b-ft
  eval_set: support-v4
profile:
  targets: [l40s, a100]
sweep:
  quant: [fp16, fp8, awq]
  spec_decode: [off, on]
  batch: [32, 64]
  gpu: [l40s, a100]
gate:
  max_quality_drop: 1%
  p95_ttft_ms: 500
  on_fail: notify("#ml-alerts")
deploy:
  target: cloud/eu-west
  rollout: [10%, 50%, 100%]
  auto_rollback: true
monitor:
  drift: [quality, latency, cost]
`,
  nodes: [
    { id: "model", type: "Model", title: "llama-3.1-8b-ft", meta: "hf://northwind · eval support-v4", lines: [4, 6] },
    { id: "profile", type: "Profile", title: "Memory + roofline", meta: "L40S, A100", lines: [7, 8] },
    { id: "sweep", type: "Sweep", title: "24 configs", meta: "quant × spec decode × batch × GPU", lines: [9, 13] },
    { id: "gate", type: "Gate", title: "Quality ≤ 1% · p95 ≤ 500 ms", meta: "eval support-v4 on replayed traffic", lines: [14, 17] },
    { id: "deploy", type: "Deploy", title: "cloud/eu-west", meta: "canary 10% → 50% → 100% · auto-rollback", lines: [18, 21] },
    { id: "notify", type: "Notify", title: "#ml-alerts", meta: "when the gate fails", lines: [17, 17] },
    { id: "monitor", type: "Monitor", title: "Drift watch", meta: "quality, latency, cost vs benchmark", lines: [22, 23] },
  ],
  edges: [
    { from: "model", to: "profile" }, { from: "profile", to: "sweep" }, { from: "sweep", to: "gate" },
    { from: "gate", to: "deploy", label: "pass" }, { from: "gate", to: "notify", label: "fail" }, { from: "deploy", to: "monitor" },
  ],
  layout: { model: [40, 40], profile: [330, 40], sweep: [40, 205], gate: [330, 205], deploy: [40, 380], notify: [330, 380], monitor: [40, 545] } as Record<string, [number, number]>,
  pendingChange: { path: "sweep.quant", line: 10, before: "  quant: [fp16, fp8, awq]", after: "  quant: [fp16, fp8, awq, int4]", by: "Ama Owusu", estimate: "32 configs · about $24 · 55 min", costDelta: "$18 → $24 per run" },
};

export const pipelineChecks: { title: string; meta: string; status: Status }[] = [
  { title: "Schema valid", meta: "revamak.yaml v1", status: { tone: "healthy", label: "Pass" } },
  { title: "Comments and formatting kept", meta: "Only line 10 changed", status: { tone: "healthy", label: "Pass" } },
  { title: "Quality gate still enforced", meta: "int4 configs must pass ≤ 1% drop to ship", status: { tone: "healthy", label: "Pass" } },
  { title: "Estimated sweep cost", meta: "$18 → $24 per run", status: { tone: "neutral", label: "+$6" } },
];

export const phoneSteps: { title: string; meta: string; status?: Status }[] = [
  { title: "1 · Model", meta: "llama-3.1-8b-ft · eval support-v4" },
  { title: "2 · Profile", meta: "L40S, A100" },
  { title: "3 · Sweep", meta: "24 configs · last run 2 h ago", status: { tone: "promoted", label: "Winner" } },
  { title: "4 · Gate", meta: "Quality ≤ 1% · p95 ≤ 500 ms", status: { tone: "healthy", label: "Pass" } },
  { title: "5 · Deploy", meta: "cloud/eu-west · canary 50%", status: { tone: "neutral", label: "Rolling" } },
  { title: "6 · Notify", meta: "#ml-alerts when the gate fails" },
  { title: "7 · Monitor", meta: "quality, latency, cost", status: { tone: "healthy", label: "OK" } },
];

// Inspector field options per node type, as the JSON Schema would provide them
export const sweepOptions = {
  quant: ["fp16", "fp8", "awq", "int4"],
  batch: [16, 32, 64, 128],
  gpu: ["l40s", "a100", "h100"],
  spec_decode: ["off", "on"],
};

export type PipelineNode = typeof pipeline.nodes[number];
export type PipelineEdge = typeof pipeline.edges[number];
