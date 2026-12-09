// Mock data for every Revamak screen. Copy to src/lib/mock.ts.
export type Tone = "healthy" | "alert" | "neutral" | "promoted";
export type Status = { tone: Tone; label: string };
export type Stat = { label: string; value: string; note: string; short?: string };

export const nav = [
  { group: "Optimize", items: [
    { label: "Overview", href: "/", icon: "LayoutGrid" },
    { label: "Pipelines", href: "/pipelines/support-classifier", icon: "GitBranch" },
    { label: "Sweeps", href: "/sweeps", icon: "SlidersHorizontal" },
    { label: "Benchmarks", href: "/benchmarks", icon: "BarChart3" },
    { label: "Evals", href: "/evals", icon: "Database" },
    { label: "Recipes", href: "/recipes", icon: "BookOpen" } ] },
  { group: "Operate", items: [
    { label: "Deployments", href: "/deployments", icon: "Server" },
    { label: "Monitoring", href: "/monitoring", icon: "Activity" } ] },
  { group: "FDE", items: [
    { label: "Clients", href: "/clients", icon: "Users" },
    { label: "Engagements", href: "/engagements", icon: "Briefcase" },
    { label: "Environments", href: "/environments", icon: "Server" },
    { label: "Portfolio", href: "/portfolio", icon: "PieChart" },
    { label: "Playbooks", href: "/playbooks", icon: "BookOpen" },
    { label: "Staffing", href: "/staffing", icon: "UserCheck" } ] },
  { group: "Learn", items: [
    { label: "Guides", href: "/guides", icon: "FileText" } ] },
  { group: "Client portal", items: [
    { label: "Client home", href: "/client", icon: "LayoutGrid" },
    { label: "Approvals", href: "/client/approvals", icon: "Check" },
    { label: "Reports", href: "/client/reports", icon: "FileText" } ] },
] as const;
export const phoneTabs = ["Overview", "Sweeps", "Clients", "Monitor", "More"] as const;

// ---------- Workspaces ----------
export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";
export type Workspace = {
  id: string;
  name: string;
  slug: string;
  role: WorkspaceRole;
};

export const workspaces: Workspace[] = [
  { id: "ws_northwind", name: "Northwind ML", slug: "northwind-ml", role: "owner" },
  { id: "ws_acme", name: "Acme Corp", slug: "acme-corp", role: "admin" },
  { id: "ws_sandbox", name: "Sandbox", slug: "sandbox", role: "member" },
];

export const currentWorkspace = workspaces[0];

export const workspaceModes = [
  { id: "optimize", name: "Optimize", description: "Run sweeps to find the best config for cost and latency" },
  { id: "forward-deployed", name: "Forward deployed", description: "Deploy proven pipelines to client workspaces" },
  { id: "operate", name: "Operate", description: "Monitor and manage production endpoints" },
];

// ---------- Overview ----------
export const overviewStats: Stat[] = [
  { label: "Inference spend · 30 days", short: "Spend · 30d", value: "$12,480", note: "−34% since sweeps began" },
  { label: "p95 time to first token", short: "p95 TTFT", value: "361 ms", note: "Within the 500 ms SLO" },
  { label: "Tokens served · 30 days", short: "Tokens · 30d", value: "2.1B", note: "+18% vs prior 30 days" },
  { label: "Live endpoints", value: "7", note: "1 drifting · see Monitoring" },
];
export const costSeries = [ // $ per 1M tokens, daily, Oct 19 → Nov 16
  0.90,0.89,0.91,0.90,0.90,0.90,0.89,0.90,0.61,0.60,0.61,0.60,0.61,0.60,0.61,0.60,0.61,0.60,
  0.34,0.33,0.34,0.33,0.33,0.34,0.33,0.33,0.33,0.33,0.33 ];
export const costPromotions = [8, 18]; // indexes of promotion steps (ember dots)
export const promotedConfigs = [
  { title: "fp8 + spec decode · L40S", meta: "support-classifier", value: "−63%", hot: true },
  { title: "awq → fp8 rollback", meta: "doc-extractor", value: "quality held", hot: false },
  { title: "batch 32 → 64", meta: "clinic-triage", value: "−21%", hot: true },
];
export const recentSweeps: { name: string; best: string; saving: string; when: string; status: Status }[] = [
  { name: "support-classifier", best: "fp8 + spec · L40S", saving: "−63%", when: "2h ago", status: { tone: "promoted", label: "Promoted" } },
  { name: "clinic-triage", best: "batch 64 · A100", saving: "−21%", when: "Yesterday", status: { tone: "healthy", label: "Passed" } },
  { name: "doc-extractor", best: "awq · L40S", saving: "—", when: "Nov 15", status: { tone: "alert", label: "Gate failed" } },
  { name: "retail-support", best: "—", saving: "—", when: "now", status: { tone: "neutral", label: "Running 4/6" } },
];

// ---------- Sweeps ----------
export const sweep = {
  model: "support-classifier", base: "llama-3.1-8b-ft", evalSet: "eval set v4 (2,400 prompts)",
  winner: { config: "fp8 + spec decode · L40S", costPer1M: "$0.33", p95: "361 ms", quality: "99.2% of baseline" },
  axes: ["quant: fp16 · awq · fp8 · int4", "batch: 32 · 64", "spec decode: on/off", "GPU: L40S · A100"],
  gateCostPer1M: 0.50, progress: "6 configs · 5 done",
};
export const sweepResults: { config: string; short: string; cost: number; p95: string; status: Status; failed?: boolean; winner?: boolean }[] = [
  { config: "fp16 · A100", short: "fp16", cost: 0.90, p95: "512 ms", status: { tone: "neutral", label: "Baseline" } },
  { config: "awq · L40S", short: "awq", cost: 0.61, p95: "388 ms", status: { tone: "healthy", label: "Passed" } },
  { config: "fp8 · L40S", short: "fp8", cost: 0.48, p95: "402 ms", status: { tone: "healthy", label: "Passed" } },
  { config: "fp8 + spec · L40S", short: "spec", cost: 0.33, p95: "361 ms", status: { tone: "promoted", label: "Winner" }, winner: true },
  { config: "int4 · L40S", short: "int4", cost: 0.29, p95: "340 ms", status: { tone: "alert", label: "Quality −3.1%" }, failed: true },
  { config: "batch 64 · A100", short: "b64", cost: 0.41, p95: "455 ms", status: { tone: "healthy", label: "Passed" } },
];

// ---------- Benchmarks ----------
export const benchmarkStats: Stat[] = [
  { label: "Benchmark runs · 30 days", value: "148", note: "+36 vs prior 30 days" },
  { label: "Best cost per 1M tokens", value: "$0.29", note: "int4 · L40S · failed quality" },
  { label: "Best passing p95 TTFT", value: "340 ms", note: "fp8 + spec · L40S" },
  { label: "Regressions caught", value: "3", note: "Before reaching production" },
];
// x = throughput (k tok/s, 0–4.5), y = p95 TTFT ms (lower is better; chart plots up = better)
export const scatterPoints: { x: number; y: number; kind: "ok" | "failed" | "winner"; frontier?: boolean }[] = [
  { x: 0.8, y: 640, kind: "failed", frontier: true }, { x: 1.1, y: 590, kind: "ok", frontier: true },
  { x: 1.5, y: 560, kind: "ok" }, { x: 1.7, y: 610, kind: "ok" }, { x: 1.9, y: 500, kind: "ok", frontier: true },
  { x: 2.25, y: 525, kind: "ok" }, { x: 2.5, y: 450, kind: "ok", frontier: true }, { x: 2.8, y: 470, kind: "ok" },
  { x: 3.15, y: 420, kind: "ok", frontier: true }, { x: 3.42, y: 361, kind: "winner", frontier: true },
  { x: 3.85, y: 395, kind: "ok" }, { x: 4.05, y: 340, kind: "failed", frontier: true },
];
export const sloMs = 500;
export const loadProfile = [
  { title: "Concurrency", meta: "Ramp 1 → 256 users over 10 min", value: "1–256" },
  { title: "Prompt mix", meta: "Replayed from 7 days of live traffic", value: "Live" },
  { title: "Eval set", meta: "retail-support v2 · 1,800 prompts", value: "v2" },
  { title: "Hardware", meta: "L40S · A100 · H100 spot", value: "3" },
  { title: "Est. cost of run", meta: "Billed to the shared pool", value: "$14", hot: true },
];
export const benchmarkRuns: { model: string; hw: string; users: string; p95: string; tps: string; cost: string; status: Status }[] = [
  { model: "support-classifier · fp8 + spec", hw: "L40S", users: "64", p95: "361 ms", tps: "3,420", cost: "$0.33", status: { tone: "promoted", label: "Winner" } },
  { model: "support-classifier · int4", hw: "L40S", users: "64", p95: "340 ms", tps: "3,610", cost: "$0.29", status: { tone: "alert", label: "Quality −3.1%" } },
  { model: "clinic-triage · batch 64", hw: "A100", users: "128", p95: "455 ms", tps: "5,140", cost: "$0.41", status: { tone: "healthy", label: "Passed" } },
  { model: "doc-extractor · awq", hw: "L40S", users: "32", p95: "388 ms", tps: "1,980", cost: "$0.61", status: { tone: "alert", label: "Regression" } },
  { model: "retail-support · fp16", hw: "H100", users: "1–256", p95: "—", tps: "—", cost: "—", status: { tone: "neutral", label: "Running 62%" } },
  { model: "edge-ocr · int8", hw: "Jetson Orin", users: "8", p95: "92 ms", tps: "410", cost: "$0.04", status: { tone: "healthy", label: "Passed" } },
];

// ---------- Deployments ----------
export const deploymentStats: Stat[] = [
  { label: "Live deployments", value: "7", note: "5 cloud · 2 edge" },
  { label: "Rollouts this week", value: "5", note: "1 rolled back automatically" },
  { label: "Edge nodes online", value: "4 / 4", note: "Accra · Lagos" },
  { label: "Median rollout time", value: "6 min", note: "Gate → 100% traffic" },
];
export const activeRollout = {
  endpoint: "support-classifier", change: "fp8 + spec decode · L40S replacing fp16 · A100",
  steps: ["Gate passed", "Canary 10%", "Canary 50%", "100% traffic"], current: 2,
  metrics: [
    { label: "p95 TTFT", value: "361 ms", compare: "was 512 ms", hot: true },
    { label: "Cost per 1M tokens", value: "$0.33", compare: "was $0.90", hot: true },
    { label: "Quality on live sample", value: "98.9%", compare: "gate 97.5%" },
    { label: "Error rate", value: "0.02%", compare: "was 0.03%" },
  ],
  note: "Auto-rollback armed: reverts if quality drops below gate for 10 min.",
};
export const targets: { title: string; meta: string; status: Status }[] = [
  { title: "Cloud · eu-west", meta: "8× L40S · 4× A100 shared pool", status: { tone: "healthy", label: "Online" } },
  { title: "Edge · Accra", meta: "2× Jetson Orin · clinic sites", status: { tone: "healthy", label: "Online" } },
  { title: "Edge · Lagos", meta: "2× Jetson Orin · retail stores", status: { tone: "healthy", label: "Online" } },
  { title: "On-prem · Sahel Bank", meta: "Client VPC · air-gapped", status: { tone: "neutral", label: "Pending" } },
];
export const deployments: { endpoint: string; config: string; target: string; traffic: string; updated: string; status: Status }[] = [
  { endpoint: "support-classifier", config: "fp8 + spec · v14", target: "Cloud · L40S", traffic: "50%", updated: "12 min ago", status: { tone: "promoted", label: "Rolling out" } },
  { endpoint: "doc-extractor", config: "fp8 · v9 (rolled back)", target: "Cloud · L40S", traffic: "100%", updated: "2 h ago", status: { tone: "alert", label: "Rolled back" } },
  { endpoint: "clinic-triage", config: "batch 64 · v6", target: "Cloud · A100", traffic: "100%", updated: "Yesterday", status: { tone: "healthy", label: "Live" } },
  { endpoint: "retail-support", config: "fp16 · v3", target: "Cloud · H100", traffic: "100%", updated: "Nov 12", status: { tone: "healthy", label: "Live" } },
  { endpoint: "edge-ocr", config: "int8 · v4", target: "Edge · Accra", traffic: "100%", updated: "Nov 10", status: { tone: "healthy", label: "Live" } },
  { endpoint: "edge-ocr", config: "int8 · v4", target: "Edge · Lagos", traffic: "100%", updated: "Nov 10", status: { tone: "healthy", label: "Live" } },
];

// ---------- Client workspaces ----------
export const clientStats: Stat[] = [
  { label: "Active clients", short: "Clients", value: "4", note: "1 onboarding this week" },
  { label: "Shared GPU pool", value: "12× L40S", note: "90% allocated" },
  { label: "Billable · Nov", value: "$48,200", note: "Rebilled at cost + 40%" },
  { label: "Avg saving per client", value: "−38%", note: "After first sweep" },
];
export const gpuPool = [
  { name: "Northwind Clinics", share: 34, color: "ink" }, { name: "Kente Retail", share: 26, color: "ember" },
  { name: "Harbor Logistics", share: 18, color: "muted" }, { name: "Sahel Bank", share: 12, color: "neutral-dot" },
  { name: "Free", share: 10, color: "panel" },
];
export const clients: { name: string; endpoints: number; spend: string; status: Status; workload: string; regions: string;
  rebill: { gpuHours: string; tokens: string; cost: string; rebill: string } }[] = [
  { name: "Northwind Clinics", endpoints: 3, spend: "$5,180", status: { tone: "healthy", label: "Healthy" }, workload: "clinic-triage", regions: "Accra + Lagos edge",
    rebill: { gpuHours: "412 h", tokens: "640M", cost: "$5,180", rebill: "$7,252" } },
  { name: "Kente Retail", endpoints: 2, spend: "$3,960", status: { tone: "healthy", label: "Healthy" }, workload: "retail-support", regions: "Lagos edge",
    rebill: { gpuHours: "318 h", tokens: "505M", cost: "$3,960", rebill: "$5,544" } },
  { name: "Harbor Logistics", endpoints: 1, spend: "$2,740", status: { tone: "alert", label: "Drifting" }, workload: "doc-extractor", regions: "Cloud · eu-west",
    rebill: { gpuHours: "221 h", tokens: "290M", cost: "$2,740", rebill: "$3,836" } },
  { name: "Sahel Bank", endpoints: 1, spend: "$1,820", status: { tone: "neutral", label: "Onboarding" }, workload: "support-classifier", regions: "On-prem VPC",
    rebill: { gpuHours: "147 h", tokens: "180M", cost: "$1,820", rebill: "$2,548" } },
];

// ---------- Monitoring ----------
export const driftAlert = {
  endpoint: "doc-extractor", title: "doc-extractor is drifting",
  body: "Quality 94.6% vs 95.5% gate for 6 h since the awq promotion. Last good config: fp8 · L40S.",
};
export const qualityGate = 95.5;
export const qualitySeries = [96.0, 97.0, 96.5, 97.2, 96.8, 97.0, 96.9, 96.4, 95.6, 95.1, 94.7, 94.6]; // every 2h, last 24h
export const capacityPlan = [
  { title: "Peak load forecast", meta: "+22% by Dec 15 · retail season", value: "3.1k rps" },
  { title: "GPUs needed at peak", meta: "Current pool 12× L40S", value: "14×", hot: true },
  { title: "Edge nodes", meta: "Accra + Lagos · Jetson Orin", value: "4 / 4" },
];
export const endpoints: { name: string; p95: string; quality: string; status: Status }[] = [
  { name: "doc-extractor", p95: "388 ms", quality: "94.6%", status: { tone: "alert", label: "Drifting" } },
  { name: "support-classifier", p95: "361 ms", quality: "98.9%", status: { tone: "healthy", label: "Healthy" } },
  { name: "clinic-triage", p95: "455 ms", quality: "97.4%", status: { tone: "healthy", label: "Healthy" } },
  { name: "retail-support", p95: "420 ms", quality: "96.8%", status: { tone: "healthy", label: "Healthy" } },
  { name: "edge-ocr · Accra", p95: "92 ms", quality: "95.9%", status: { tone: "healthy", label: "Healthy" } },
];

// ---------- Recipes ----------
export const recipeStats: Stat[] = [
  { label: "Recipes", value: "14", note: "3 added this month" },
  { label: "Applied this month", value: "9", note: "Across 6 models" },
  { label: "Avg saving when applied", short: "Avg saving", value: "−41%", note: "Cost per 1M tokens" },
  { label: "Shared to marketplace", value: "2", note: "1 under review" },
];
export const recipeFilters = ["All", "vLLM", "SGLang", "LoRAX", "L40S", "A100", "H100", "Jetson Orin", "≤ 8B"] as const;
export const recipes: { id: string; name: string; from: string; tags: string[]; evidence: string; usage: string; version: string; marketplace?: boolean }[] = [
  { id: "fp8-spec-l40s", name: "fp8 + spec decode · L40S", from: "support-classifier", tags: ["vLLM", "fp8", "spec decode", "L40S"], evidence: "$0.90 → $0.33 per 1M · quality 99.2%", usage: "Used by 4 endpoints", version: "v3" },
  { id: "batch64-a100", name: "batch 64 · A100", from: "clinic-triage", tags: ["SGLang", "fp16", "batch 64", "A100"], evidence: "$0.52 → $0.41 per 1M · quality 100%", usage: "Used by 2 endpoints", version: "v2" },
  { id: "fp8-prefix-h100", name: "fp8 + prefix cache · H100", from: "retail-support", tags: ["SGLang", "fp8", "prefix cache", "H100"], evidence: "$0.70 → $0.29 per 1M · quality 99.4%", usage: "On the marketplace", version: "v1", marketplace: true },
  { id: "lora-hotswap-8b", name: "LoRA hot-swap · 8B base", from: "retail-support", tags: ["LoRAX", "12 adapters", "A100"], evidence: "$1.10 → $0.44 per client · quality 99.5%", usage: "Used by 3 workspaces", version: "v4" },
  { id: "awq-l40s", name: "awq int4 · L40S", from: "doc-extractor", tags: ["vLLM", "awq", "batch 32", "L40S"], evidence: "$0.61 → $0.38 per 1M · quality 98.6%", usage: "Used by 1 endpoint", version: "v1" },
  { id: "int8-orin", name: "int8 edge · Jetson Orin", from: "edge-ocr", tags: ["TensorRT-LLM", "int8", "Jetson Orin"], evidence: "$0.09 → $0.04 per 1M · quality 99.0%", usage: "Used by 4 edge nodes", version: "v2" },
];
export const recipeDetail = {
  id: "fp8-spec-l40s", promoted: "Nov 16",
  spec: `recipe: fp8-spec-l40s
version: 3
engine: vllm 0.8
quant: fp8
spec_decode:
  draft: llama-3.2-1b
  tokens: 4
batch:
  max: 64
gpu: l40s
gate:
  eval: support-v4
  max_quality_drop: 1%`,
  history: [
    { version: "v3", change: "spec decode tokens 4", by: "Ama O.", date: "Nov 16", current: true },
    { version: "v2", change: "batch 32 → 64", by: "Kofi M.", date: "Nov 2", saving: "−12%" },
    { version: "v1", change: "fp8 on L40S", by: "Ama O.", date: "Oct 20", saving: "−48%" },
  ],
  appliedTo: ["support-classifier", "retail-support", "Kente Retail · faq", "Sahel Bank · triage"],
  applyTarget: "clinic-triage · llama-3.1-8b",
  phoneStats: [{ label: "Cost per 1M", value: "$0.33", note: "was $0.90" }, { label: "Quality", value: "99.2%", note: "gate ≥ 99%" }],
};

// ---------- Auth + onboarding ----------
export const authProviders = ["GitHub", "Google", "Microsoft"] as const; // + credentials and Enterprise SSO
export const authCopy = {
  signIn: { title: "Sign in to Revamak", sub: "Welcome back. Pick up where your last sweep left off.", divider: "or use your username", footer: ["New to Revamak?", "Create an account"] },
  signUp: { title: "Create your account", sub: "Free for one engineer on your own GPUs. No card needed.", passwordHint: "12+ characters, with a number or symbol", terms: "I agree to the Terms of Service and Privacy Policy" },
  verify: { title: "Check your inbox", sub: (email: string) => `We sent a 6-digit code to ${email}. It expires in 10 minutes.` },
  forgot: { title: "Reset your password", sub: "Enter your username or email and we'll send a reset link.", done: "If an account matches, a reset link is on its way." },
  reset: { title: "Choose a new password", sub: (user: string) => `For ${user}. You'll be signed out on other devices.` },
  sso: { title: "Sign in with SSO", sub: "Use your work email and we'll send you to your company's identity provider.", detected: { company: "Sahel Bank", protocol: "SAML · enforced for this domain" } },
  invite: { inviter: "Ama Owusu", initials: "AO", workspace: "Northwind Clinics", meta: "Client workspace · role: Engineer · 3 endpoints, Accra + Lagos edge" },
  brand: { line: "Make every token cheaper.", proof: "$0.90 → $0.33", proofNote: "per 1M tokens · support-classifier, after one sweep", footer: "Built in Accra, for teams everywhere" },
  onboarding: {
    modes: [
      { id: "optimize", title: "Optimize", body: "Find the cheapest config that meets your latency and quality targets." },
      { id: "forward-deployed", title: "Forward deployed", body: "Run one proven pipeline across many client workspaces, with one bill each." },
      { id: "operate", title: "Operate", body: "Watch live models against their benchmarks, roll back and plan capacity." },
    ],
    compute: [
      { id: "own", title: "Your own GPUs", body: "Install the Revamak agent on a server or cluster. Free plan.", command: "curl -fsSL get.revamak.app | sh -s -- --token <token>" },
      { id: "cloud", title: "Cloud account", body: "Connect AWS, Google Cloud or Azure with a scoped role." },
      { id: "pool", title: "Revamak shared pool", body: "Pay per GPU-hour on L40S, A100 and H100. No setup." },
    ],
    roles: ["Engineer", "Admin", "Viewer"],
  },
};

// ---------- Settings ----------
export const settingsSections = ["Workspace", "Members & roles", "Security & SSO", "Compute", "API keys", "Billing & usage", "Notifications", "Integrations"] as const;
export const settings = {
  workspace: { name: "Northwind ML", url: "revamak.app/northwind-ml", region: "Cloud · eu-west", engine: "vLLM 0.8",
    gate: { maxQualityDrop: "1%", sloP95: "500 ms", autoRollback: true, requireApproval: false } },
  members: [
    { name: "Ama Owusu", email: "ama@northwind.health", role: "Owner", signIn: "GitHub", lastActive: "Now" },
    { name: "Kofi Mensah", email: "kofi@northwind.health", role: "Admin", signIn: "Google", lastActive: "12 min ago" },
    { name: "Efua Asante", email: "efua@northwind.health", role: "Engineer", signIn: "Password", lastActive: "Yesterday" },
    { name: "Yaw Boateng", email: "yaw@northwind.health", role: "Engineer", signIn: "Microsoft", lastActive: "Nov 15" },
    { name: "Kwame Darko", email: "kwame@sahelbank.com", role: "Client", signIn: "SSO · SAML", lastActive: "Nov 14" },
    { name: "Abena Ofori", email: "abena@northwind.health", role: "Viewer", signIn: "Google", lastActive: "Nov 2" },
  ],
  invites: [
    { email: "yaa@northwind.health", meta: "Engineer · sent Nov 17 by Ama" },
    { email: "ops@kenteretail.com", meta: "Client · Kente Retail · sent Nov 16" },
  ],
  roles: [
    { role: "Owner", can: "Everything, including billing and deleting the workspace" },
    { role: "Admin", can: "Members, SSO, compute, API keys; approves promotions" },
    { role: "Engineer", can: "Run profiles, sweeps and benchmarks; promote within gates" },
    { role: "Viewer", can: "Read-only access to results and dashboards" },
    { role: "Client", can: "Forward deployed only: sees their own workspace and usage" },
  ],
  security: {
    methods: [ { name: "Username and password", on: true }, { name: "GitHub", on: true }, { name: "Google", on: true }, { name: "Microsoft", on: true } ],
    sso: { protocol: "SAML 2.0", connected: "Oct 30", domains: ["northwind.health", "sahelbank.com"], enforce: true, scim: false },
    require2fa: true, sessionLength: "12 hours",
  },
  compute: {
    targets: [
      { name: "Cloud · eu-west", hw: "8× L40S · 4× A100", agent: "v1.4", status: { tone: "healthy", label: "Online" } as Status },
      { name: "Edge · Accra", hw: "2× Jetson Orin", agent: "v1.4", status: { tone: "healthy", label: "Online" } as Status },
      { name: "Edge · Lagos", hw: "2× Jetson Orin", agent: "v1.3", status: { tone: "alert", label: "Update agent" } as Status },
      { name: "On-prem · Sahel Bank", hw: "Client VPC · air-gapped", agent: "—", status: { tone: "neutral", label: "Pending" } as Status },
    ],
    budget: { used: 9310, limit: 15000 }, perSweepCap: 140,
  },
  apiKeys: [
    { name: "ci-github-actions", key: "rvk_live_••••3f9a", scope: "Sweeps · write", lastUsed: "2 min ago" },
    { name: "ama-laptop", key: "rvk_live_••••81c2", scope: "Full access", lastUsed: "Today" },
    { name: "grafana-export", key: "rvk_live_••••0d77", scope: "Metrics · read", lastUsed: "Nov 16" },
    { name: "old-staging", key: "rvk_test_••••a410", scope: "Full access", lastUsed: "Sep 2" },
  ],
  billing: {
    plan: "Forward deployed", base: 299, perWorkspace: 49, workspaces: 4, total: 495, nextInvoice: "Dec 1",
    usage: [ { label: "Seats", value: "6 of 10", pct: 60 }, { label: "Client workspaces", value: "4 of 5 included", pct: 80 }, { label: "Shared-pool GPU hours", value: "1,098 h · $9,310", pct: 62 } ],
    invoices: [
      { period: "Nov 2026", detail: "Forward deployed + 4 workspaces", amount: "$495", status: { tone: "neutral", label: "Due Dec 1" } as Status },
      { period: "Oct 2026", detail: "Forward deployed + 3 workspaces", amount: "$446", status: { tone: "healthy", label: "Paid" } as Status },
      { period: "Sep 2026", detail: "Forward deployed + 2 workspaces", amount: "$397", status: { tone: "healthy", label: "Paid" } as Status },
    ],
  },
};

// ---------- Settings: notifications + integrations ----------
export const notifications = {
  channels: ["Email", "Slack", "In-app"] as const,
  groups: [
    { group: "Sweeps", events: [ { name: "Sweep finished", on: [true, false, true] }, { name: "New winner found", on: [true, true, true] }, { name: "Sweep failed", on: [true, true, true], critical: true } ] },
    { group: "Quality gates", events: [ { name: "Config failed the gate", on: [false, true, true] }, { name: "Promotion needs my approval", on: [true, true, true], critical: true } ] },
    { group: "Deployments", events: [ { name: "Rollout completed", on: [false, true, true] }, { name: "Auto-rollback triggered", on: [true, true, true], critical: true } ] },
    { group: "Monitoring", events: [ { name: "Drift alert", on: [true, true, true], critical: true }, { name: "p95 SLO breached", on: [true, true, true], critical: true }, { name: "Edge node offline", on: [true, false, true] } ] },
    { group: "Billing", events: [ { name: "GPU budget at 80% and 100%", on: [true, false, true] }, { name: "Invoice ready", on: [true, false, false] } ] },
  ],
  delivery: { email: "ama@northwind.health", emailMode: "Daily digest", slackChannel: "#ml-alerts", quietHours: { on: true, from: "22:00", to: "07:00", tz: "Africa/Accra" } },
};
export const integrations: { name: string; description: string; connected: boolean; detail?: string }[] = [
  { name: "GitHub", description: "Keep sweep specs and recipes in your repo; post sweep results on pull requests.", connected: true, detail: "northwind/ml-infra" },
  { name: "Slack", description: "Alerts, approvals and one-click rollbacks in your channels.", connected: true, detail: "#ml-alerts, #deploys" },
  { name: "Hugging Face", description: "Pull checkpoints and adapters straight into Profile and Sweep.", connected: true, detail: "org: northwind" },
  { name: "Object storage", description: "Store model weights in S3, Google Cloud Storage or Azure Blob.", connected: true, detail: "s3://northwind-models" },
  { name: "Grafana", description: "Export latency, cost and quality metrics to your dashboards.", connected: false },
  { name: "PagerDuty", description: "Page the on-call engineer for drift, SLO breaches and failed rollouts.", connected: false },
  { name: "Datadog", description: "Send traces and metrics from every endpoint.", connected: false },
  { name: "Weights & Biases", description: "Link training runs to the sweeps that served them.", connected: false },
];
export const webhooks: { url: string; events: string; lastDelivery: string; status: Status }[] = [
  { url: "https://hooks.northwind.health/revamak", events: "promotion, rollback", lastDelivery: "200 OK · 4 min ago", status: { tone: "healthy", label: "Active" } },
  { url: "https://ci.northwind.health/sweeps", events: "sweep.finished", lastDelivery: "503 · retrying", status: { tone: "alert", label: "Failing" } },
];

// ---------- Guides & Documentation ----------
export type GuideCategory = "getting-started" | "concepts" | "tutorials" | "guides" | "reference" | "academy";

export const guideCategories: { id: GuideCategory; label: string; description: string }[] = [
  { id: "getting-started", label: "Getting Started", description: "Install and run your first sweep" },
  { id: "concepts", label: "Concepts", description: "Understand how Revamak works" },
  { id: "tutorials", label: "Tutorials", description: "Step-by-step projects" },
  { id: "guides", label: "Guides", description: "How-to guides for common tasks" },
  { id: "reference", label: "Reference", description: "CLI, API, and spec documentation" },
  { id: "academy", label: "FDE Academy", description: "Forward deployed engineer training" },
];

export const guides: { id: string; title: string; description: string; category: GuideCategory; time?: string; level?: "beginner" | "intermediate" | "advanced"; href: string }[] = [
  // Getting Started
  { id: "introduction", title: "Introduction", description: "What Revamak is and what it does for your inference costs", category: "getting-started", time: "5 min", href: "/guides/introduction" },
  { id: "quickstart", title: "Quickstart", description: "Install the CLI, connect a simulated GPU, run a sweep and promote the winner", category: "getting-started", time: "15 min", level: "beginner", href: "/guides/quickstart" },

  // Concepts
  { id: "how-revamak-works", title: "How Revamak works", description: "Profile, sweep, gate, deploy, monitor – the lifecycle of a model config", category: "concepts", time: "10 min", href: "/guides/concepts/how-revamak-works" },
  { id: "the-spec", title: "The spec: canvas + code", description: "Define your pipeline once in revamak.yaml, edit on canvas or as code", category: "concepts", time: "8 min", href: "/guides/concepts/the-spec" },
  { id: "sweeps-and-benchmarks", title: "Sweeps and benchmarks", description: "How sweeps explore configurations and benchmarks measure performance", category: "concepts", time: "12 min", href: "/guides/concepts/sweeps-and-benchmarks" },
  { id: "quality-gates", title: "Quality gates", description: "Ensure faster configs don't ship if they get worse at the job", category: "concepts", time: "8 min", href: "/guides/concepts/quality-gates" },
  { id: "recipes", title: "Recipes", description: "Versioned, proven configs you can apply to any endpoint", category: "concepts", time: "6 min", href: "/guides/concepts/recipes" },
  { id: "rollouts-and-drift", title: "Rollouts and drift", description: "Canary deployments, automatic rollback, and drift detection", category: "concepts", time: "10 min", href: "/guides/concepts/rollouts-and-drift" },
  { id: "forward-deployed", title: "Forward deployed mode", description: "Run one pipeline across many client workspaces with isolated billing", category: "concepts", time: "8 min", href: "/guides/concepts/forward-deployed" },

  // Tutorials
  { id: "first-sweep", title: "Your first sweep", description: "Run a sweep on a sample model, read the results and find the cheapest config", category: "tutorials", time: "30 min", level: "beginner", href: "/guides/tutorials/first-sweep" },
  { id: "canvas-and-code", title: "Edit on canvas and in code", description: "Edit a pipeline visually and sync changes to YAML", category: "tutorials", time: "20 min", level: "beginner", href: "/guides/tutorials/canvas-and-code" },
  { id: "promote-and-rollback", title: "Ship safely: promote, watch, roll back", description: "Deploy with canary rollouts and auto-rollback", category: "tutorials", time: "30 min", level: "intermediate", href: "/guides/tutorials/promote-and-rollback" },
  { id: "serve-many-clients", title: "Serve many clients from one pipeline", description: "Forward deployed mode with client workspaces and rebilling", category: "tutorials", time: "45 min", level: "intermediate", href: "/guides/tutorials/serve-many-clients" },
  { id: "deploy-to-edge", title: "Deploy to an edge device", description: "Run models on NVIDIA Jetson at the edge", category: "tutorials", time: "45 min", level: "advanced", href: "/guides/tutorials/deploy-to-edge" },

  // Guides
  { id: "connect-compute", title: "Connect compute", description: "Add your own GPUs, cloud accounts, or use the shared pool", category: "guides", time: "10 min", href: "/guides/connect-compute" },
  { id: "ci-github", title: "CI with GitHub", description: "Run sweeps on pull requests and post results as comments", category: "guides", time: "15 min", href: "/guides/ci-github" },
  { id: "notifications-webhooks", title: "Notifications and webhooks", description: "Set up alerts for sweeps, gates, deployments and drift", category: "guides", time: "10 min", href: "/guides/notifications-webhooks" },
  { id: "enterprise-sso", title: "Enterprise SSO", description: "Configure SAML 2.0 for your organization", category: "guides", time: "15 min", href: "/guides/enterprise-sso" },

  // Reference
  { id: "spec-reference", title: "revamak.yaml", description: "Complete reference for the spec file format", category: "reference", href: "/guides/reference/spec" },
  { id: "cli-reference", title: "CLI", description: "All CLI commands, flags, and examples", category: "reference", href: "/guides/reference/cli" },
  { id: "api-reference", title: "API", description: "REST and gRPC API reference", category: "reference", href: "/guides/reference/api" },
  { id: "events", title: "Events", description: "All events emitted by Revamak", category: "reference", href: "/guides/reference/events" },
  { id: "glossary", title: "Glossary", description: "Terms and definitions used in Revamak", category: "reference", href: "/guides/reference/glossary" },

  // Academy
  { id: "academy-home", title: "FDE Academy", description: "Train as a forward deployed engineer with Revas Tech", category: "academy", href: "/guides/academy" },
  { id: "academy-path", title: "Learning path", description: "6 modules across 4 tracks: Frontend, Backend, Cloud, AI", category: "academy", href: "/guides/academy/path" },
  { id: "academy-labs", title: "Labs", description: "Hands-on exercises with self-checks", category: "academy", href: "/guides/academy/labs" },
  { id: "academy-certification", title: "Certification", description: "Requirements and what you get when certified", category: "academy", href: "/guides/academy/certification" },
];

export const featuredGuides = ["quickstart", "first-sweep", "how-revamak-works", "academy-home"];

// ---------- FDE Academy Tracks ----------
export type AcademyTrack = "ai" | "backend" | "cloud" | "frontend";

export const academyTracks: { id: AcademyTrack; label: string; description: string; color: Tone; weeks: string }[] = [
  { id: "ai", label: "AI", description: "Machine learning, neural networks, LLMs, fine-tuning, and evaluation", color: "promoted", weeks: "7–13" },
  { id: "backend", label: "Backend", description: "Go, REST APIs, PostgreSQL, gRPC, and concurrency patterns", color: "healthy", weeks: "7–13" },
  { id: "cloud", label: "Cloud", description: "Linux, Docker, Kubernetes, Terraform, CI/CD, and monitoring", color: "neutral", weeks: "7–12" },
  { id: "frontend", label: "Frontend", description: "CSS, TypeScript, React, accessibility, and testing", color: "alert", weeks: "7–13" },
];

export type AcademyResource = {
  track: AcademyTrack;
  week: string;
  title: string;
  channel: string;
  type: "Video" | "Playlist" | "Full course";
  link: string;
  notes?: string;
};

export const academyResources: AcademyResource[] = [
  // AI Track
  { track: "ai", week: "7", title: "Essence of linear algebra", channel: "3Blue1Brown", type: "Playlist", link: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", notes: "Maths foundation" },
  { track: "ai", week: "7", title: "Python Full Course for Beginners", channel: "Programming with Mosh", type: "Video", link: "https://www.youtube.com/watch?v=_uQrJ0TkZlc", notes: "Maths foundation" },
  { track: "ai", week: "7", title: "Complete Python Pandas Data Science Tutorial", channel: "Keith Galli", type: "Video", link: "https://www.youtube.com/watch?v=vmEHCJofslg" },
  { track: "ai", week: "8", title: "Machine Learning", channel: "StatQuest with Josh Starmer", type: "Playlist", link: "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF" },
  { track: "ai", week: "8–9", title: "Neural networks (gradient descent, backprop)", channel: "3Blue1Brown", type: "Playlist", link: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", notes: "Maths foundation" },
  { track: "ai", week: "9", title: "PyTorch for Deep Learning & Machine Learning – Full Course", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=V_xro1bcAuA" },
  { track: "ai", week: "9", title: "Neural Networks: Zero to Hero", channel: "Andrej Karpathy", type: "Playlist", link: "https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ" },
  { track: "ai", week: "10", title: "Intro to Large Language Models (1 hr)", channel: "Andrej Karpathy", type: "Video", link: "https://www.youtube.com/watch?v=zjkBMFhNj_g" },
  { track: "ai", week: "10", title: "Learn RAG From Scratch", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=sVcwVQRHIc8" },
  { track: "ai", week: "11", title: "Statistics Fundamentals", channel: "StatQuest with Josh Starmer", type: "Playlist", link: "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9", notes: "Maths foundation" },
  { track: "ai", week: "11", title: "AI Evaluations Crash Course in 50 Minutes", channel: "Peter Yang (Hamel Husain)", type: "Video", link: "https://www.youtube.com/watch?v=g2R0lM2wIhA" },
  { track: "ai", week: "12", title: "Deep Dive into LLMs like ChatGPT (RLHF and post-training)", channel: "Andrej Karpathy", type: "Video", link: "https://www.youtube.com/watch?v=7xTGNNLPyMI" },
  { track: "ai", week: "13", title: "What is Low-Rank Adaptation (LoRA), explained by the inventor", channel: "Edward Hu", type: "Video", link: "https://www.youtube.com/watch?v=DhRoTONcyZE" },
  { track: "ai", week: "13", title: "LoRA explained (and a bit about precision and quantization)", channel: "DeepFindr", type: "Video", link: "https://www.youtube.com/watch?v=t509sv5MT0w" },

  // Backend Track
  { track: "backend", week: "7", title: "Back End Developer Roadmap", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=tN6oJu2DqCM" },
  { track: "backend", week: "7", title: "Go Programming – Golang Course with Bonus Projects", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=un6ZyFkqFKo" },
  { track: "backend", week: "8", title: "What Is REST API? Crash Course System Design #3", channel: "ByteByteGo", type: "Video", link: "https://www.youtube.com/watch?v=-mN3VyJuCjM" },
  { track: "backend", week: "9", title: "Learn PostgreSQL Tutorial – Full Course for Beginners", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=qw--VYLpxG4" },
  { track: "backend", week: "9", title: "Database Indexing Explained (with PostgreSQL)", channel: "Hussein Nasser", type: "Video", link: "https://www.youtube.com/watch?v=-qNSXK7s7_w" },
  { track: "backend", week: "9, 12", title: "Relational Database ACID Transactions (Explained by Example)", channel: "Hussein Nasser", type: "Video", link: "https://www.youtube.com/watch?v=pomxJOFVcQs" },
  { track: "backend", week: "11", title: "What is RPC? gRPC Introduction", channel: "ByteByteGo", type: "Video", link: "https://www.youtube.com/watch?v=gnchfOojMk4" },
  { track: "backend", week: "13", title: "Go Concurrency Patterns (Rob Pike, Google I/O 2012)", channel: "Google for Developers", type: "Video", link: "https://www.youtube.com/watch?v=f6kdp27TYZs" },

  // Cloud Track
  { track: "cloud", week: "7", title: "Introduction to Linux – Full Course for Beginners", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=sWbUDq4S6Y8" },
  { track: "cloud", week: "7", title: "Computer Networking Course (CompTIA Network+ Exam Prep)", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=qiQR5rTSshw" },
  { track: "cloud", week: "8", title: "Docker Tutorial for Beginners (3 hrs)", channel: "TechWorld with Nana", type: "Full course", link: "https://www.youtube.com/watch?v=3c-iBn73dDE" },
  { track: "cloud", week: "9", title: "Kubernetes Tutorial for Beginners (4 hrs)", channel: "TechWorld with Nana", type: "Full course", link: "https://www.youtube.com/watch?v=X48VuDVv0do" },
  { track: "cloud", week: "10", title: "Terraform explained in 15 mins", channel: "TechWorld with Nana", type: "Video", link: "https://www.youtube.com/watch?v=tomUWcQ0P3k" },
  { track: "cloud", week: "11", title: "GitHub Actions Tutorial – Basic Concepts and CI/CD Pipeline with Docker", channel: "TechWorld with Nana", type: "Video", link: "https://www.youtube.com/watch?v=R8_veQiYBjI" },
  { track: "cloud", week: "12", title: "How Prometheus Monitoring works", channel: "TechWorld with Nana", type: "Video", link: "https://www.youtube.com/watch?v=h4Sl21AKiDg" },
  { track: "cloud", week: "12", title: "SLIs, SLOs, SLAs, oh my!", channel: "Google Cloud Tech", type: "Video", link: "https://www.youtube.com/watch?v=tEylFyxbDLE" },

  // Frontend Track
  { track: "frontend", week: "7", title: "Introduction to CSS", channel: "Bro Code", type: "Video", link: "https://www.youtube.com/watch?v=wRNinF7YQqQ" },
  { track: "frontend", week: "7", title: "Learn CSS Grid the easy way", channel: "Kevin Powell", type: "Video", link: "https://www.youtube.com/watch?v=rg7Fvvl3taU" },
  { track: "frontend", week: "7", title: "Learn Accessibility – Full a11y Tutorial", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=e2nkq3h1P68" },
  { track: "frontend", week: "8", title: "TypeScript in 100 Seconds (watch first)", channel: "Fireship", type: "Video", link: "https://www.youtube.com/watch?v=zQnBQ4tB3ZA" },
  { track: "frontend", week: "8", title: "Learn TypeScript – Full Tutorial", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=30LWjhZzg50" },
  { track: "frontend", week: "9", title: "React Course – Beginner's Tutorial for React JavaScript Library", channel: "freeCodeCamp.org", type: "Full course", link: "https://www.youtube.com/watch?v=bMknfKXIFA8" },
  { track: "frontend", week: "10", title: "Learn React Query In 50 Minutes", channel: "Web Dev Simplified", type: "Video", link: "https://www.youtube.com/watch?v=r8Dg0KVnfMA" },
  { track: "frontend", week: "12", title: "Playwright Tutorial Crash Course using TypeScript", channel: "SDET Unicorns", type: "Video", link: "https://www.youtube.com/watch?v=wawbt1cATsk" },
  { track: "frontend", week: "13", title: "Svelte in 100 Seconds", channel: "Fireship", type: "Video", link: "https://www.youtube.com/watch?v=rv3Yq-B8qp4" },
];

export const academyModules = [
  { number: 1, title: "Inference Fundamentals", weeks: "7", description: "Understand how models run, what costs what, and why inference engineering matters", hours: 6 },
  { number: 2, title: "Profile and Sweep", weeks: "8", description: "Profile a model's memory and compute needs, then sweep configurations to find the cheapest one", hours: 8 },
  { number: 3, title: "Quality Gates and Evals", weeks: "9–10", description: "Build evaluation sets, set quality gates, and ensure faster configs don't regress", hours: 8 },
  { number: 4, title: "Deploy and Operate", weeks: "11", description: "Canary rollouts, automatic rollback, drift detection, and capacity planning", hours: 6 },
  { number: 5, title: "Pipelines as Code", weeks: "12", description: "Define pipelines in revamak.yaml, version them in Git, and run sweeps in CI", hours: 6 },
  { number: 6, title: "Delivering for Clients", weeks: "13", description: "Forward deployed mode: client workspaces, isolated billing, and rebilling", hours: 6 },
];

export type GuideContent = {
  id: string;
  title: string;
  description: string;
  category: GuideCategory;
  time?: string;
  level?: "beginner" | "intermediate" | "advanced";
  updated: string;
  sections: { title: string; content: string; type?: "text" | "code" | "table" | "terminal" | "callout"; code?: string; calloutType?: "note" | "tip" | "warning" | "gotcha"; tableHeaders?: string[]; tableRows?: string[][] }[];
  nextSteps?: { title: string; href: string }[];
};

export const guideDetail: Record<string, GuideContent> = {
  quickstart: {
    id: "quickstart",
    title: "Quickstart",
    description: "Install the CLI, connect a simulated GPU, run a sweep and promote the winner in about 15 minutes. No GPUs needed.",
    category: "getting-started" as GuideCategory,
    time: "15 min",
    level: "beginner" as const,
    updated: "November 19, 2026",
    sections: [
      { title: "Install the CLI", type: "text", content: "Install the Revamak CLI using your package manager." },
      { title: "", type: "code", content: "macOS", code: "brew install revamak/tap/revamak" },
      { title: "", type: "code", content: "Linux", code: "curl -fsSL get.revamak.app/cli | sh" },
      { title: "", type: "code", content: "Windows", code: "winget install Revamak.CLI" },
      { title: "Sign in", type: "text", content: "Authenticate with your Revamak account." },
      { title: "", type: "code", content: "", code: "revamak login" },
      { title: "", type: "text", content: "Your browser opens with a code. Approve it, then check:" },
      { title: "", type: "terminal", content: "$ revamak whoami\nama.owusu · Owner · Northwind ML · eu-west" },
      { title: "Connect a simulated GPU host", type: "text", content: "In the app, go to Settings → Compute → Add target, choose Your own GPUs, and copy the install command. Add --simulate to it:" },
      { title: "", type: "code", content: "", code: "curl -fsSL get.revamak.app | sh -s -- --token rvk_agent_… --simulate --profile=l40s-x8,a100-x4" },
      { title: "", type: "text", content: "The target shows Online within a few seconds." },
      { title: "Create a pipeline", type: "text", content: "" },
      { title: "", type: "code", content: "", code: "revamak init --template optimize --model hf://northwind/llama-3.1-8b-ft --eval-set support-v4" },
      { title: "", type: "text", content: "This writes revamak.yaml. Open it, or open the pipeline in the app to see the same spec on the canvas." },
      { title: "Run a sweep", type: "text", content: "" },
      { title: "", type: "terminal", content: "$ revamak sweep run\nSweep support-classifier · 24 configs · replaying 7 days of traffic · est. $18, 40 min\n◆ fp8 + spec · l40s      361 ms     $0.33   −0.8%      ✓ winner" },
      { title: "", type: "text", content: "The simulator runs 60 times faster than real time, so this takes under a minute." },
      { title: "Promote the winner", type: "text", content: "" },
      { title: "", type: "code", content: "", code: "revamak promote winner --to prod" },
      { title: "", type: "callout", calloutType: "tip", content: "The rollout moves through Gate passed → Canary 10% → Canary 50%, then asks before going to 100%. Cost per 1M tokens drops from $0.90 to $0.33, a 63% saving, with quality within the 1% gate." },
    ],
    nextSteps: [
      { title: "How Revamak works", href: "/guides/concepts/how-revamak-works" },
      { title: "Ship safely: promote, watch, roll back", href: "/guides/tutorials/promote-and-rollback" },
    ],
  },
  "how-revamak-works": {
    id: "how-revamak-works",
    title: "How Revamak works",
    description: "The pipeline lifecycle (profile, sweep, gate, deploy, monitor) and the parts that run it.",
    category: "concepts" as GuideCategory,
    time: "10 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "A Revamak pipeline takes a model from \"it works in a notebook\" to \"it runs in production at the lowest cost that still meets its targets\", and keeps it there. Every step reads the same spec, revamak.yaml, and every result is stored, so any number you see can be traced back to the measurements behind it." },
      { title: "The pipeline lifecycle", type: "table", content: "", tableHeaders: ["Step", "Question it answers", "Output"], tableRows: [
        ["Profile", "Where do memory and compute go? What fits on which GPU?", "memory breakdown, roofline, fits / tight / doesn't fit"],
        ["Sweep", "Which serving config is cheapest at our latency target?", "a benchmarked result per config, the cost–latency frontier"],
        ["Gate", "Did that speed-up cost us quality?", "pass or fail per check: quality drop, p95 latency, error rate"],
        ["Deploy", "Can we ship it without risk?", "a canary rollout: 10% → 50% → 100%, with automatic rollback"],
        ["Monitor", "Is production still behaving like the benchmark?", "drift alerts, rollback, capacity plans"],
      ]},
      { title: "The parts", type: "text", content: "" },
      { title: "", type: "text", content: "• The app (revamak.app): the canvas, dashboards, settings." },
      { title: "", type: "text", content: "• The CLI (revamak): everything the app does, from a terminal or CI." },
      { title: "", type: "text", content: "• The agent (revamak-agent): a small program on each GPU host or edge device. It launches inference engines, runs benchmarks and evals, routes production traffic and reports measurements. It connects out to Revamak, so it works behind firewalls." },
      { title: "", type: "text", content: "• Your git repo: where revamak.yaml lives when GitHub is connected. Changes go through pull requests like any other code." },
      { title: "", type: "callout", calloutType: "note", content: "Production traffic goes straight to your agents (or your own gateway). It never passes through Revamak's servers. Only measurements and, if you allow it, redacted samples for quality checks leave your hosts." },
    ],
    nextSteps: [
      { title: "The spec: canvas + code", href: "/guides/concepts/the-spec" },
      { title: "Sweeps and benchmarks", href: "/guides/concepts/sweeps-and-benchmarks" },
    ],
  },
  "the-spec": {
    id: "the-spec",
    title: "The spec: canvas + code",
    description: "One file, revamak.yaml, describes a pipeline. The canvas and the code editor are two views of it, and both edit the same file.",
    category: "concepts" as GuideCategory,
    time: "8 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "code", content: "revamak.yaml", code: `# revamak.yaml · support-classifier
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
  drift: [quality, latency, cost]` },
      { title: "", type: "text", content: "Each top-level key is a step, and each step is a box on the canvas. Selecting the Sweep box highlights lines 9–13; putting your cursor on line 10 selects the box." },
      { title: "Round trip, not export", type: "text", content: "Most visual tools generate YAML and stop there. Edit the YAML by hand and the drawing is out of date. Revamak works the other way round: the file is the source of truth." },
      { title: "", type: "text", content: "• Change an option in the canvas inspector and Revamak edits only the lines that changed. Adding int4 to sweep.quant is a one-line diff; your comments and formatting stay." },
      { title: "", type: "text", content: "• Edit the file in the code view, your editor or a pull request, and the canvas redraws from it." },
      { title: "", type: "text", content: "• Box positions live in a separate file, canvas.layout.json, so tidying the canvas never changes the spec." },
      { title: "", type: "callout", calloutType: "gotcha", content: "spec_decode: [off, on] uses the words off and on. Revamak reads YAML 1.2, where these are plain strings. Some older YAML tools turn them into booleans. If a tool rewrites your file, check these values with revamak validate." },
      { title: "Saving and reviewing", type: "text", content: "With GitHub connected, edits go to your working branch. Commit saves them, and Open pull request opens a PR that shows a sweep preview and runs revamak/validate and revamak/gate as checks. Merging to the default branch runs the pipeline." },
    ],
    nextSteps: [
      { title: "Sweeps and benchmarks", href: "/guides/concepts/sweeps-and-benchmarks" },
      { title: "CI with GitHub", href: "/guides/ci-github" },
    ],
  },
  "sweeps-and-benchmarks": {
    id: "sweeps-and-benchmarks",
    title: "Sweeps and benchmarks",
    description: "How a sweep expands your options into configs, how each is benchmarked, and how cost per 1M tokens is calculated.",
    category: "concepts" as GuideCategory,
    time: "12 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "A sweep tries every combination of the options in the sweep block and benchmarks each one the same way. With three quantizations, speculative decoding on and off, two batch sizes and two GPUs, that's 3 × 2 × 2 × 2 = 24 configs, plus the baseline." },
      { title: "Before it starts", type: "text", content: "Revamak checks each config and estimates the sweep:" },
      { title: "", type: "text", content: "• configs the engine can't run (for example, a quantization it doesn't support) are listed as skipped, with the reason" },
      { title: "", type: "text", content: "• configs the profile says won't fit in GPU memory are skipped" },
      { title: "", type: "text", content: "• the estimate shows configs, cost and time, for example \"24 configs · about $18 · 40 min\"" },
      { title: "", type: "text", content: "A sweep won't start if the estimate is above your per-sweep cap (Settings → Compute → Spend limits). Admins can raise the cap for one sweep." },
      { title: "How each config is measured", type: "text", content: "" },
      { title: "", type: "text", content: "1. Warm-up for 60 seconds (not counted)." },
      { title: "", type: "text", content: "2. Load steps at 1, 8, 32 and 64 concurrent users, two minutes each." },
      { title: "", type: "text", content: "3. Quality eval on your eval set, scored against the baseline config on the same items." },
      { title: "", type: "text", content: "4. Gate checks." },
      { title: "", type: "text", content: "Every config gets the same prompts in the same order. By default these are replayed from the last seven days of your endpoint's traffic; otherwise the eval set or a synthetic mix is used." },
      { title: "Cost per 1M tokens", type: "text", content: "The headline number on every result:" },
      { title: "", type: "code", content: "", code: "cost per 1M tokens = GPU-seconds × hourly GPU rate ÷ 3600 ÷ output tokens × 1,000,000" },
      { title: "", type: "text", content: "It's measured at the target concurrency and counts generated (output) tokens. The GPU rate comes from the target: the list price for the shared pool, your configured price for cloud targets, or an amortised rate for your own hardware." },
      { title: "Reading the results", type: "table", content: "", tableHeaders: ["Config", "p95 TTFT", "$/1M", "Quality", "Gate"], tableRows: [
        ["fp16 · A100 (baseline)", "512 ms", "$0.90", "—", "Baseline"],
        ["fp8 · L40S", "402 ms", "$0.48", "−0.2%", "Pass"],
        ["fp8 + spec · L40S", "361 ms", "$0.33", "−0.8%", "Winner"],
        ["int4 · L40S", "340 ms", "$0.29", "−3.1%", "Fails quality"],
      ]},
      { title: "", type: "text", content: "The winner is the cheapest config that passes every gate check. int4 is cheaper, but it loses 3.1% quality against a 1% limit, so it can't ship. The frontier on the latency-vs-cost chart joins the configs where nothing else is both cheaper and faster." },
      { title: "", type: "callout", calloutType: "tip", content: "Sweeps stop early on hopeless configs: if the first load step is more than twice your latency target, Revamak skips the eval and marks it failed. This saves most of a sweep's cost on bad options." },
    ],
    nextSteps: [
      { title: "Quality gates", href: "/guides/concepts/quality-gates" },
      { title: "Your first sweep", href: "/guides/tutorials/first-sweep" },
    ],
  },
  "quality-gates": {
    id: "quality-gates",
    title: "Quality gates",
    description: "Every speed or cost gain must pass your quality and latency checks before it can ship.",
    category: "concepts" as GuideCategory,
    time: "8 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "A gate is a set of checks every candidate config must pass. It stops a config that's faster or cheaper but worse at the job from reaching production." },
      { title: "", type: "code", content: "revamak.yaml", code: `gate:
  max_quality_drop: 1%
  p95_ttft_ms: 500
  max_error_rate: 0.1%
  scorer: llm_judge
  on_fail: notify("#ml-alerts")` },
      { title: "Gate checks", type: "table", content: "", tableHeaders: ["Check", "Passes when", "Default"], tableRows: [
        ["Quality drop", "the drop vs the baseline on your eval set is within the limit", "1%"],
        ["p95 time to first token", "p95 at the target concurrency is within the limit", "500 ms"],
        ["Error rate", "errors during the benchmark are within the limit", "0.1%"],
        ["Fits", "no out-of-memory, at least 10% memory headroom", "always on"],
      ]},
      { title: "How quality is scored", type: "text", content: "Your eval set is a list of prompts, with reference answers if you have them. Revamak runs it through the candidate and the baseline and scores both with your scorer: exact match, F1, regex, JSON schema, classification accuracy, an LLM judge comparing the two answers, or your own container. The quality drop is how much worse the candidate scores than the baseline, as a percentage." },
      { title: "", type: "callout", calloutType: "gotcha", content: "With a small eval set, a candidate can pass on average but still be uncertain. If the upper end of the 95% confidence range is over the limit, the check is inconclusive and counts as a fail. Add more eval items, or accept a wider limit on purpose." },
      { title: "In CI", type: "text", content: "revamak gate check prints each check and exits 0 if it passes and 2 if it fails, so a failing gate blocks the merge:" },
      { title: "", type: "terminal", content: `$ revamak gate check --candidate fp8-spec-l40s
Gate · support-classifier · candidate fp8 + spec · l40s
  quality drop      0.8%      ≤ 1.0%     ✓
  p95 TTFT          361 ms    ≤ 500 ms   ✓
  error rate        0.02%     ≤ 0.1%     ✓
✓ Gate passed · safe to promote` },
    ],
    nextSteps: [
      { title: "Recipes", href: "/guides/concepts/recipes" },
      { title: "Rollouts and drift", href: "/guides/concepts/rollouts-and-drift" },
    ],
  },
  "recipes": {
    id: "recipes",
    title: "Recipes",
    description: "A recipe is a proven serving config saved with its evidence, so you can reuse it on another model or client, safely.",
    category: "concepts" as GuideCategory,
    time: "6 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "When you promote a config, Revamak saves it as a recipe: the full serving setup (quantization, decoding, batching, engine and GPU) plus the evidence that justified it (the sweep, the gate result and the saving). Recipes keep the know-how with your team instead of in one engineer's scripts." },
      { title: "", type: "table", content: "", tableHeaders: ["Recipe", "Engine", "Saving", "Used by"], tableRows: [
        ["fp8-spec-l40s v3", "vLLM", "−63%", "4 endpoints"],
        ["batch64-a100 v2", "SGLang", "−21%", "2 endpoints"],
        ["lora-hotswap-8b v4", "LoRAX", "−60%", "3 workspaces"],
      ]},
      { title: "Applying a recipe", type: "text", content: "A recipe that worked on one model isn't guaranteed to work on another, so applying one always re-runs the gate first:" },
      { title: "", type: "text", content: "1. Pick the recipe and the target — In Recipes, select the recipe, choose a target under Apply to, and click Apply recipe. Or use the CLI:" },
      { title: "", type: "code", content: "", code: "revamak recipe apply fp8-spec-l40s clinic-triage" },
      { title: "", type: "text", content: "2. Revamak runs a gate run — A two-config sweep: the target's current config as the baseline and the recipe's config adapted to the target model." },
      { title: "", type: "text", content: "3. If it passes, review the change — Revamak opens a pull request that sets deploy.config: recipe:fp8-spec-l40s@3. Merge it to deploy as usual. If it fails, you see which check failed and nothing changes." },
      { title: "Versions", type: "text", content: "Recipes are versioned (v1, v2, v3…) and versions never change. Each version records who promoted it and what changed. Deployments point at a specific version, so updating a recipe never changes something already running." },
    ],
    nextSteps: [
      { title: "Rollouts and drift", href: "/guides/concepts/rollouts-and-drift" },
      { title: "Forward deployed mode", href: "/guides/concepts/forward-deployed" },
    ],
  },
  "rollouts-and-drift": {
    id: "rollouts-and-drift",
    title: "Rollouts and drift",
    description: "How Revamak ships a new config with a canary rollout, when it rolls back on its own, and how it watches production for drift.",
    category: "concepts" as GuideCategory,
    time: "10 min",
    updated: "November 19, 2026",
    sections: [
      { title: "Canary rollouts", type: "text", content: "Promoting a config starts a rollout that moves traffic in steps (default 10% → 50% → 100%). Each step waits for its bake time (default 10 minutes) and checks the new config against the one it's replacing, minute by minute:" },
      { title: "", type: "text", content: "• p95 time to first token is within your target and no more than 20% worse than the current config" },
      { title: "", type: "text", content: "• error rate is within the gate limit and no more than twice the current rate" },
      { title: "", type: "text", content: "• live quality stays above the gate floor (once there are at least 30 samples)" },
      { title: "", type: "text", content: "Two bad minutes in a row trigger a rollback, if auto_rollback is on. If it's off, you get an alert and the rollout pauses. Traffic switches back in seconds; the whole rollback finishes in under a minute." },
      { title: "", type: "terminal", content: `$ revamak promote fp8-spec-l40s --to prod
Rollout · support-classifier → cloud/eu-west
  ● gate passed  ● canary 10%  ◉ canary 50%  ○ 100%
  p95 361 ms (was 512) · $0.33 per 1M (was $0.90) · quality 98.9%
? Continue to 100%? (y/N) y
✓ Live on 100% of traffic · deploy #43` },
      { title: "Drift", type: "text", content: "Once live, Revamak compares production with the benchmark that justified the deployment." },
      { title: "", type: "table", content: "", tableHeaders: ["Signal", "Compared with", "Drifting when"], tableRows: [
        ["p95 latency", "the deployed config's benchmark p95", "more than 15% over for 30 minutes"],
        ["Cost per 1M tokens", "the benchmark cost", "more than 20% over for 6 hours"],
        ["Quality", "the gate floor", "below it for 10 minutes"],
        ["Error rate", "the gate limit", "over it for 10 minutes"],
      ]},
      { title: "", type: "text", content: "Quality is checked on a small redacted sample of live requests (1% by default, at most 500 an hour), scored the same way as your eval, plus a nightly re-run of the full eval set against the live endpoint." },
      { title: "", type: "text", content: "When quality drifts and auto-rollback is on, Revamak returns to the last good deployment and tells you in Slack, email and the app:" },
      { title: "", type: "terminal", content: `$ revamak drift doc-extractor
▲ Drifting · quality 94.6% vs gate 95.5% · 6 h since deploy #42 (awq)
  Last good config: fp8 · l40s (deploy #41)
$ revamak rollback doc-extractor --to 41
✓ Rolled back to deploy #41 in 38 s · quality back to 96.9%` },
      { title: "Capacity planning", type: "text", content: "From the deployed config's benchmark, Revamak knows how many requests per second one replica handles within your latency target. revamak plan capacity --rps 300 turns a request rate into replicas and a monthly cost, with 20% headroom by default." },
    ],
    nextSteps: [
      { title: "Forward deployed mode", href: "/guides/concepts/forward-deployed" },
      { title: "Monitoring page", href: "/monitoring" },
    ],
  },
  "forward-deployed": {
    id: "forward-deployed",
    title: "Forward deployed mode",
    description: "Run one proven pipeline for many clients, each with its own workspace, data and bill.",
    category: "concepts" as GuideCategory,
    time: "8 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Forward deployed engineers (FDEs) deliver AI for several client companies at once. Forward deployed mode lets you build a pipeline once, then run it for each client, isolated and billed separately." },
      { title: "How it works", type: "text", content: "" },
      { title: "", type: "text", content: "1. Template — Turn a pipeline that works into a template: its spec, recipes, gate defaults and alert rules." },
      { title: "", type: "text", content: "2. Clone — Create a client workspace from the template for each client. Each one gets its own data, secrets, eval sets, endpoints and members (with the Client role, they see only their own workspace)." },
      { title: "", type: "text", content: "3. Share — Clients can share one base model on one GPU pool, each with its own LoRA adapter, hot-swapped per request. You give each client a share of the pool (for example Northwind Clinics 34%, Kente Retail 26%), so GPUs stay busy without one client crowding out another." },
      { title: "", type: "text", content: "4. Rebill — Revamak attributes GPU time to each client by the tokens they used, then adds your markup:" },
      { title: "", type: "terminal", content: `$ revamak client usage --month nov
  CLIENT              GPU H    TOKENS   COST      REBILL +40%
  Northwind Clinics   412      640M     $5,180    $7,252
  Kente Retail        318      505M     $3,960    $5,544
  Harbor Logistics    221      290M     $2,740    $3,836
  Sahel Bank          147      180M     $1,820    $2,548
  TOTAL               1,098    1.6B     $13,700   $19,180` },
      { title: "", type: "text", content: "rebill = cost × (1 + markup). The markup is 40% by default and can be set per client. Export with --csv and send it to your invoicing tool; Revamak bills you only your plan, not your clients." },
      { title: "", type: "callout", calloutType: "tip", content: "Learning to deliver this way is the focus of the FDE Academy, run with Revas Tech." },
    ],
    nextSteps: [
      { title: "Client workspaces", href: "/clients" },
      { title: "FDE Academy", href: "/guides/academy" },
    ],
  },
  // Tutorials
  "first-sweep": {
    id: "first-sweep",
    title: "Your first sweep",
    description: "Run a sweep on a sample support model, read the results and find the cheapest config that passes the quality gate.",
    category: "tutorials" as GuideCategory,
    time: "30 min",
    level: "beginner" as const,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "You're an engineer at Northwind, which runs a support-ticket classifier, support-classifier, on fp16 A100s at $0.90 per 1M tokens. Your job: make it cheaper without making it worse." },
      { title: "Create the pipeline", type: "text", content: "" },
      { title: "", type: "terminal", content: "$ mkdir support-classifier && cd support-classifier\n$ revamak init --template optimize --model hf://northwind/llama-3.1-8b-ft --eval-set support-v4" },
      { title: "", type: "text", content: "Open revamak.yaml. The sweep block lists what to try:" },
      { title: "", type: "code", content: "revamak.yaml", code: `sweep:
  quant: [fp16, fp8, awq]
  spec_decode: [off, on]
  batch: [32, 64]
  gpu: [l40s, a100]` },
      { title: "Profile the model first", type: "text", content: "" },
      { title: "", type: "code", content: "", code: "revamak profile hf://northwind/llama-3.1-8b-ft --gpu l40s,a100" },
      { title: "", type: "callout", calloutType: "note", content: "You should see that the 8B model needs about 16 GB for weights at fp16, about half that at fp8, and that every option fits on both GPUs." },
      { title: "Check the estimate, then run", type: "text", content: "" },
      { title: "", type: "code", content: "", code: "revamak validate && revamak sweep run" },
      { title: "", type: "text", content: "Revamak estimates 24 configs · about $18 · 40 min (the simulator finishes in under a minute) and shows results as they arrive." },
      { title: "Read the results", type: "text", content: "" },
      { title: "", type: "terminal", content: `$ revamak sweep status
  CONFIG                  P95 TTFT   $/1M    QUALITY    GATE
  fp16 · a100             512 ms     $0.90   baseline   —
  awq · l40s              388 ms     $0.61   −0.4%      ✓ pass
  fp8 · l40s              402 ms     $0.48   −0.2%      ✓ pass
  int4 · l40s             340 ms     $0.29   −3.1%      ✗ quality
◆ fp8 + spec · l40s      361 ms     $0.33   −0.8%      ✓ winner` },
      { title: "", type: "text", content: "Look for three things:" },
      { title: "", type: "text", content: "1. The winner (◆) is the cheapest config that passes every check: fp8 with speculative decoding on L40S." },
      { title: "", type: "text", content: "2. The saving: $0.90 → $0.33 is 63% cheaper, and it's faster too (361 ms vs 512 ms)." },
      { title: "", type: "text", content: "3. The near miss: int4 is even cheaper, but it loses 3.1% quality against your 1% limit, so the gate blocks it." },
      { title: "Look at it in the app", type: "text", content: "Open the link the CLI printed. The Sweeps page shows the winner band, a bar per config with the gate threshold as a dashed line, and the full results table. The Benchmarks page plots latency against throughput, with the frontier in ember." },
      { title: "What you learned", type: "text", content: "" },
      { title: "", type: "text", content: "• A sweep turns a few lists of options into a fair, measured comparison." },
      { title: "", type: "text", content: "• The winner is chosen by cost, but only among configs that pass the gate." },
      { title: "", type: "text", content: "• Every number traces back to stored measurements, so anyone on the team can check it." },
    ],
    nextSteps: [
      { title: "Edit on canvas and in code", href: "/guides/tutorials/canvas-and-code" },
      { title: "Ship safely: promote, watch, roll back", href: "/guides/tutorials/promote-and-rollback" },
    ],
  },
  "canvas-and-code": {
    id: "canvas-and-code",
    title: "Edit on canvas and in code",
    description: "Change the sweep on the canvas, see the exact one-line change in the YAML, edit the file directly and open a pull request.",
    category: "tutorials" as GuideCategory,
    time: "20 min",
    level: "beginner" as const,
    updated: "November 19, 2026",
    sections: [
      { title: "Open the pipeline", type: "text", content: "In the app, open Pipelines → support-classifier. The Split view shows the canvas on the left and revamak.yaml on the right, with a badge saying In sync." },
      { title: "Select a step", type: "text", content: "Click the Sweep box. Lines 9–13 light up in the code. Click line 15 (max_quality_drop) and the Gate box is selected instead." },
      { title: "Change it on the canvas", type: "text", content: "Switch to Canvas. In the inspector, under Quantization, turn on int4. The inspector shows:" },
      { title: "", type: "text", content: "• the new estimate: 32 configs · about $24 · 55 min" },
      { title: "", type: "text", content: "• the pending change, exactly one line:" },
      { title: "", type: "code", content: "", code: `-  quant: [fp16, fp8, awq]
+  quant: [fp16, fp8, awq, int4]` },
      { title: "", type: "text", content: "Click Save to spec." },
      { title: "Change it in code", type: "text", content: "Switch to Code and edit line 12 to batch: [32, 64, 128]. The canvas redraws when you stop typing. Now type a mistake, batch: 32, 64 (no brackets). The canvas dims and the editor shows:" },
      { title: "", type: "terminal", content: "✗ revamak.yaml:12:10  batch must be a list of integers" },
      { title: "", type: "text", content: "Put the brackets back." },
      { title: "Commit and open a pull request", type: "text", content: "In Changes, check the list: schema valid, comments and formatting kept, gate still enforced, estimated sweep cost. Write a message, then Open pull request." },
      { title: "", type: "callout", calloutType: "note", content: "GitHub shows your PR with a two-line diff to revamak.yaml and the checks revamak/validate and revamak/gate." },
      { title: "What you learned", type: "text", content: "" },
      { title: "", type: "text", content: "• The canvas and the code are two views of one file. Neither regenerates the other." },
      { title: "", type: "text", content: "• Canvas edits change only the lines they touch, so reviews stay small." },
      { title: "", type: "text", content: "• Bad YAML never breaks the canvas; it shows you where the problem is." },
    ],
    nextSteps: [
      { title: "Ship safely: promote, watch, roll back", href: "/guides/tutorials/promote-and-rollback" },
      { title: "CI with GitHub", href: "/guides/ci-github" },
    ],
  },
  "promote-and-rollback": {
    id: "promote-and-rollback",
    title: "Ship safely: promote, watch, roll back",
    description: "Roll out a new config in canary steps, cause drift on purpose and watch Revamak roll back on its own.",
    category: "tutorials" as GuideCategory,
    time: "30 min",
    level: "intermediate" as const,
    updated: "November 19, 2026",
    sections: [
      { title: "Promote the winner", type: "text", content: "" },
      { title: "", type: "code", content: "", code: "revamak promote fp8-spec-l40s --to prod" },
      { title: "", type: "text", content: "Revamak checks the gate result is recent, starts new replicas, runs a 50-request smoke test and moves 10% of traffic." },
      { title: "Watch the canary", type: "text", content: "Open Deployments. The rollout card shows the steps Gate passed → Canary 10% → Canary 50% → 100% traffic and four tiles comparing the canary with the current deployment: p95 361 ms (was 512 ms), $0.33 per 1M (was $0.90), quality 98.9% (gate 97.5%), error rate 0.02%." },
      { title: "Go to 100%", type: "text", content: "After the 50% step bakes for 10 minutes, the CLI asks Continue to 100%? (y/N). Answer y, or click Promote to 100%." },
      { title: "", type: "callout", calloutType: "note", content: "revamak deploy status shows the new deployment Live on 100% of traffic." },
      { title: "Cause drift on purpose", type: "text", content: "Restart the simulator with a fault for another endpoint:" },
      { title: "", type: "code", content: "", code: "revamak-agent --simulate --inject=drift:doc-extractor@+6h" },
      { title: "", type: "text", content: "Within a few minutes, Monitoring shows the alert doc-extractor is drifting: quality 94.6% against a 95.5% gate." },
      { title: "Watch the automatic rollback", type: "text", content: "Because deploy.auto_rollback is on, after 10 minutes below the gate Revamak returns doc-extractor to deploy #41 and posts to #ml-alerts." },
      { title: "", type: "terminal", content: `$ revamak drift doc-extractor
▲ Drifting · quality 94.6% vs gate 95.5% · 6 h since deploy #42 (awq)
✓ Rolled back to deploy #41 in 38 s · quality back to 96.9%` },
      { title: "Roll back by hand", type: "text", content: "You can always roll back yourself:" },
      { title: "", type: "code", content: "", code: "revamak rollback doc-extractor --to 41" },
      { title: "What you learned", type: "text", content: "" },
      { title: "", type: "text", content: "• Rollouts compare the new config with the one it replaces, minute by minute, at every step." },
      { title: "", type: "text", content: "• Drift is measured against the benchmark that justified the deployment, not against a fixed number." },
      { title: "", type: "text", content: "• Rollback is fast because the previous deployment stays ready until the rollout completes." },
    ],
    nextSteps: [
      { title: "Serve many clients from one pipeline", href: "/guides/tutorials/serve-many-clients" },
      { title: "Rollouts and drift", href: "/guides/concepts/rollouts-and-drift" },
    ],
  },
  "serve-many-clients": {
    id: "serve-many-clients",
    title: "Serve many clients from one pipeline",
    description: "Turn a working pipeline into a template, clone it for three clients on one shared GPU pool and produce a rebill report.",
    category: "tutorials" as GuideCategory,
    time: "45 min",
    level: "intermediate" as const,
    updated: "November 19, 2026",
    sections: [
      { title: "Make a template", type: "text", content: "In Pipelines → support-classifier, choose Save as template and name it support-triage. The template keeps the spec, recipes, gate defaults and alert rules." },
      { title: "Create the client workspaces", type: "text", content: "" },
      { title: "", type: "terminal", content: `$ revamak client create "Northwind Clinics" --template support-triage --share 34% --markup 40%
$ revamak client create "Kente Retail" --template support-triage --share 26%
$ revamak client create "Harbor Logistics" --template support-triage --share 18%` },
      { title: "", type: "text", content: "Each gets its own data, secrets, endpoints and members. Invite each client's people with the Client role: they see only their own workspace." },
      { title: "Share the base model", type: "text", content: "Give each client its own LoRA adapter on the shared base model:" },
      { title: "", type: "code", content: "revamak.yaml", code: `deploy:
  target: pool/shared
  adapters_by_client:
    northwind-clinics: adapters/northwind-v3
    kente-retail: adapters/kente-v7
    harbor-logistics: adapters/harbor-v2` },
      { title: "", type: "text", content: "The agent's router picks the adapter for each request by the client's API key, so one set of GPUs serves all three." },
      { title: "Check the pool", type: "text", content: "Client workspaces shows the pool bar split by share and each client's endpoints and spend." },
      { title: "Produce the rebill report", type: "text", content: "" },
      { title: "", type: "terminal", content: "$ revamak client usage --month nov --csv > nov.csv" },
      { title: "", type: "callout", calloutType: "note", content: "nov.csv has one line per client with GPU hours, tokens, cost and rebill. For Northwind Clinics: 412 GPU hours, 640M tokens, $5,180 cost, $7,252 rebill at +40%." },
      { title: "What you learned", type: "text", content: "" },
      { title: "", type: "text", content: "• A template captures a pipeline that works; cloning it gives each client an isolated copy." },
      { title: "", type: "text", content: "• Adapters on a shared base model keep GPUs busy without mixing clients' data." },
      { title: "", type: "text", content: "• GPU time is attributed by each client's share of tokens, so the rebill is traceable." },
    ],
    nextSteps: [
      { title: "Deploy to an edge device", href: "/guides/tutorials/deploy-to-edge" },
      { title: "Forward deployed mode", href: "/guides/concepts/forward-deployed" },
    ],
  },
  "deploy-to-edge": {
    id: "deploy-to-edge",
    title: "Deploy to an edge device",
    description: "Sweep for a Jetson-class device, then roll the winner out to two sites with automatic rollback.",
    category: "tutorials" as GuideCategory,
    time: "45 min",
    level: "advanced" as const,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Clinics and stores need answers in milliseconds, even when their internet connection is slow. Edge targets run the model on site." },
      { title: "Connect two edge targets", type: "text", content: "Create targets Edge · Accra and Edge · Lagos (kind: edge) and install the agent on each device. The agent ships for arm64 and reads Jetson GPU stats. For the simulator:" },
      { title: "", type: "code", content: "", code: `revamak-agent --simulate --profile=orin-x2 --target "Edge · Accra"` },
      { title: "Sweep for the device", type: "text", content: "" },
      { title: "", type: "code", content: "revamak.yaml", code: `pipeline: edge-ocr
model:
  source: hf://northwind/ocr-small
  eval_set: receipts-v2
sweep:
  engine: [tensorrt-llm, llama.cpp]
  quant: [fp16, int8, int4]
  gpu: [jetson-orin]
  concurrency: 8
gate:
  max_quality_drop: 1%
  p95_ttft_ms: 150
deploy:
  target: edge/accra
  rollout: [50%, 100%]
  auto_rollback: true` },
      { title: "", type: "text", content: "Edge devices have little memory, so the profile step matters: configs that don't fit are skipped before they cost anything." },
      { title: "Read the winner", type: "text", content: "" },
      { title: "", type: "terminal", content: `$ revamak sweep status
◆ int8 · tensorrt-llm · jetson-orin   92 ms   $0.04   −0.6%   ✓ winner` },
      { title: "Roll out site by site", type: "text", content: "Deploy to Accra first, then change deploy.target to edge/lagos and deploy again. Each site rolls out and rolls back on its own." },
      { title: "", type: "callout", calloutType: "note", content: "Deployments shows edge-ocr Live on both Edge · Accra and Edge · Lagos, and Settings → Compute shows both targets Online." },
      { title: "Plan for a site going offline", type: "text", content: "If a device loses its connection, it keeps serving with the last config it was given and reports back when it reconnects. You get an Edge node offline notification after five minutes." },
      { title: "What you learned", type: "text", content: "" },
      { title: "", type: "text", content: "• Edge sweeps use the same spec, with device-sized options and a tighter latency target." },
      { title: "", type: "text", content: "• Each site is its own target, so you roll out one site at a time." },
      { title: "", type: "text", content: "• Agents keep serving through network outages." },
    ],
    nextSteps: [
      { title: "Connect compute", href: "/guides/connect-compute" },
      { title: "Rollouts and drift", href: "/guides/concepts/rollouts-and-drift" },
    ],
  },
  // Getting Started
  "introduction": {
    id: "introduction",
    title: "Introduction",
    description: "Revamak is the inference engineering workbench. Find the cheapest way to serve a model that still meets your latency and quality targets, ship it safely, and keep it there.",
    category: "getting-started" as GuideCategory,
    time: "5 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Every token a model generates is paid for. Revamak makes each of those tokens cheaper, and keeps the decisions behind it on the record, so your team can audit and repeat them." },
      { title: "", type: "text", content: "You describe a pipeline once, in a spec file called revamak.yaml, and edit it on a visual canvas or as code. Revamak then:" },
      { title: "", type: "text", content: "1. Profiles the model: memory, compute and what fits on which GPU." },
      { title: "", type: "text", content: "2. Sweeps serving configurations (quantization, speculative decoding, batching, engine, GPU) and benchmarks each one on your real traffic." },
      { title: "", type: "text", content: "3. Gates every candidate on quality and latency, so a faster config can't ship if it gets worse at the job." },
      { title: "", type: "text", content: "4. Deploys the winner with a canary rollout and automatic rollback." },
      { title: "", type: "text", content: "5. Monitors production against the benchmark that justified it, and alerts you when it drifts." },
      { title: "Three ways to use Revamak", type: "table", content: "", tableHeaders: ["Mode", "For", "You get"], tableRows: [
        ["Optimize", "teams taking a model to production", "the cheapest config that meets your latency and quality targets"],
        ["Forward deployed", "teams deploying AI for many clients", "one proven pipeline, a workspace per client, and one bill each"],
        ["Operate", "teams running models in production", "drift alerts against the benchmark, one-command rollback, capacity planning"],
      ]},
      { title: "What Revamak works with", type: "text", content: "Engines you already use (vLLM, SGLang, LoRAX, TensorRT-LLM, llama.cpp), any cloud or your own GPUs, and edge devices such as NVIDIA Jetson. You're never locked into one engine, cloud or GPU: the spec says what to run, and the Revamak agent runs it wherever your compute is." },
    ],
    nextSteps: [
      { title: "Quickstart", href: "/guides/quickstart" },
      { title: "How Revamak works", href: "/guides/concepts/how-revamak-works" },
    ],
  },
  // Guides (how-to)
  "connect-compute": {
    id: "connect-compute",
    title: "Connect compute",
    description: "Add your own GPUs, a cloud account, the shared pool or an edge device as a place where sweeps and deployments run.",
    category: "guides" as GuideCategory,
    time: "10 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Revamak runs your sweeps and models on compute targets. You can mix them: sweep on the shared pool, deploy to your cloud, serve some clients from edge devices." },
      { title: "", type: "table", content: "", tableHeaders: ["Target", "Best for", "Set up"], tableRows: [
        ["Your own GPUs", "data that must stay on your servers; existing hardware", "install the agent"],
        ["Cloud account", "AWS, Google Cloud or Azure GPUs, billed by your cloud", "connect a scoped role"],
        ["Revamak shared pool", "trying things quickly; bursts", "nothing; pay per GPU-hour at cost"],
        ["Edge device", "low latency on site (clinics, stores)", "install the agent on NVIDIA Jetson (arm64)"],
      ]},
      { title: "Install the agent", type: "text", content: "" },
      { title: "", type: "text", content: "1. Create the target — Settings → Compute → Add target, give it a name (for example \"Edge · Accra\") and pick the kind. Revamak shows a one-time install command, valid for 24 hours." },
      { title: "", type: "text", content: "2. Run it on the host:" },
      { title: "", type: "code", content: "", code: "curl -fsSL get.revamak.app | sh -s -- --token rvk_agent_••••••••" },
      { title: "", type: "text", content: "The agent installs as a service, detects GPUs, drivers and the container runtime, and connects to Revamak over an outbound TLS connection. No inbound ports are needed." },
      { title: "", type: "callout", calloutType: "note", content: "The target shows Online with its GPUs, for example \"8× L40S\". revamak target list shows the same." },
      { title: "Set GPU prices", type: "text", content: "Cost per 1M tokens uses each target's hourly GPU rate. For cloud targets enter what you pay; for your own hardware, enter an amortised rate (Revamak suggests one per GPU type). Change it any time; past results keep the rate they were measured with." },
      { title: "Spend limits", type: "text", content: "Settings → Compute → Spend limits sets a monthly GPU budget (alerts at 80% and 100%; new sweeps pause at 100%) and a cap per sweep. Production serving is never paused by a budget." },
      { title: "", type: "callout", calloutType: "warning", content: "Agents show Update agent when they're older than the minimum supported version. Update from the target's menu; the agent updates itself and verifies the signed build first." },
    ],
    nextSteps: [
      { title: "CI with GitHub", href: "/guides/ci-github" },
      { title: "Deploy to an edge device", href: "/guides/tutorials/deploy-to-edge" },
    ],
  },
  "ci-github": {
    id: "ci-github",
    title: "CI with GitHub",
    description: "Keep revamak.yaml in your repo, review pipeline changes in pull requests and block merges that fail the gate.",
    category: "guides" as GuideCategory,
    time: "15 min",
    updated: "November 19, 2026",
    sections: [
      { title: "Install the GitHub App", type: "text", content: "Settings → Integrations → GitHub → Connect, then choose the repositories. Revamak asks for read and write access to contents, pull requests and checks." },
      { title: "Point the pipeline at the repo", type: "text", content: "In the pipeline's settings, set the repository and path (default revamak.yaml). Canvas and code edits now commit to your working branch." },
      { title: "Add the gate to your workflow", type: "text", content: "" },
      { title: "", type: "code", content: ".github/workflows/revamak.yml", code: `name: revamak
on: pull_request
jobs:
  gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: revamak/action@v1
        with:
          api-key: \${{ secrets.REVAMAK_API_KEY }}
          command: gate check
          pipeline: support-classifier` },
      { title: "", type: "text", content: "Create the key in Settings → API keys with the scope sweeps:write, and save it as the repository secret REVAMAK_API_KEY." },
      { title: "What happens on a pull request", type: "text", content: "" },
      { title: "", type: "text", content: "• The checks revamak/validate and revamak/gate run. A failed gate exits with code 2 and blocks the merge if the check is required." },
      { title: "", type: "text", content: "• With ci.preview_sweep set to true, Revamak runs a cost-capped preview sweep and posts the results as a comment." },
      { title: "", type: "text", content: "• Merging to the default branch runs the pipeline as set in ci.on_merge (default: sweep, then promote the winner to staging)." },
    ],
    nextSteps: [
      { title: "Notifications and webhooks", href: "/guides/notifications-webhooks" },
      { title: "The spec: canvas + code", href: "/guides/concepts/the-spec" },
    ],
  },
  "notifications-webhooks": {
    id: "notifications-webhooks",
    title: "Notifications and webhooks",
    description: "Choose where alerts reach you, and receive signed events in your own systems.",
    category: "guides" as GuideCategory,
    time: "10 min",
    updated: "November 19, 2026",
    sections: [
      { title: "Your notifications", type: "text", content: "Settings → Notifications sets, for each event, whether it reaches you by email, Slack or in the app. Critical events (sweep failed, approval needed, auto-rollback, drift, SLO breached) must stay on for at least one channel. Quiet hours hold non-critical alerts overnight; critical ones still come through." },
      { title: "Webhooks", type: "text", content: "Settings → Integrations → Webhooks → Add webhook, enter an HTTPS URL and pick events. Copy the signing secret: it's shown once." },
      { title: "", type: "text", content: "Each delivery is a POST with a JSON body and these headers:" },
      { title: "", type: "code", content: "", code: `Revamak-Event: rollout.rolled_back
Revamak-Delivery: dlv_01JD…
Revamak-Signature: t=1795067531,v1=5f2c…` },
      { title: "", type: "text", content: "v1 is the hex HMAC-SHA256 of t + \".\" + body, using your signing secret. Reject requests whose timestamp is more than five minutes old." },
      { title: "Verify the signature (TypeScript)", type: "code", content: "verify.ts", code: `import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyRevamak(secret: string, header: string, rawBody: string, nowMs = Date.now()): void {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || nowMs / 1000 - t > 300) throw new Error("stale or missing timestamp");
  const expected = createHmac("sha256", secret).update(\`\${parts.t}.\${rawBody}\`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1 ?? "");
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("bad signature");
}` },
      { title: "", type: "callout", calloutType: "gotcha", content: "Verify the raw body: Compute the signature over the exact bytes you received, before any JSON parsing or re-encoding. Re-serialised JSON won't match." },
      { title: "", type: "text", content: "Deliveries are at least once: use the event id to ignore duplicates. Failed deliveries retry after 1 minute, 5 minutes, 30 minutes, 2 hours, 6 hours, 12 hours and 24 hours. A webhook is marked Failing after three failures in a row and disabled after three days of failures." },
    ],
    nextSteps: [
      { title: "Events reference", href: "/guides/reference/events" },
      { title: "Enterprise SSO", href: "/guides/enterprise-sso" },
    ],
  },
  "enterprise-sso": {
    id: "enterprise-sso",
    title: "Enterprise SSO",
    description: "Let your team sign in through your identity provider with SAML 2.0 or OIDC, and require it for your company's domains.",
    category: "guides" as GuideCategory,
    time: "15 min",
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Available on the Enterprise plan. You need the Owner or Admin role." },
      { title: "Start the connection", type: "text", content: "Settings → Security & SSO → Enterprise SSO → Edit connection, choose SAML 2.0 or OIDC." },
      { title: "Give your identity provider Revamak's details", type: "text", content: "For SAML, Download XML gives you Revamak's service provider metadata (entity ID, ACS URL and certificate). Create an app in your identity provider with it, and require signed assertions. For OIDC, create a client with the redirect URI shown in Revamak." },
      { title: "Give Revamak your identity provider's details", type: "text", content: "Paste your IdP metadata URL or XML (SAML), or issuer, client ID and secret (OIDC)." },
      { title: "Verify your domains", type: "text", content: "Add each email domain (for example sahelbank.com). Revamak shows a DNS TXT record (revamak-verify=…); add it, then click Verify." },
      { title: "Turn on enforcement", type: "text", content: "Enforce SSO for verified domains means people with those emails must sign in through SSO; password, GitHub, Google and Microsoft sign-in are refused for them." },
      { title: "", type: "callout", calloutType: "note", content: "On the sign-in page, choose Sign in with Enterprise SSO and enter a work email. Revamak shows your company with \"SSO on\" and sends you to your identity provider." },
      { title: "", type: "text", content: "SCIM provisioning (create and remove members from your identity provider) can be switched on in the same section." },
    ],
    nextSteps: [
      { title: "Security & SSO settings", href: "/settings" },
      { title: "Connect compute", href: "/guides/connect-compute" },
    ],
  },
  // Reference
  "cli-reference": {
    id: "cli-reference",
    title: "CLI reference",
    description: "Every revamak command, its flags and exit codes.",
    category: "reference" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Install with Homebrew (brew install revamak/tap/revamak) or curl -fsSL get.revamak.app/cli | sh. Every command accepts --workspace, --json, --no-color and --yes, and prints a link to the same object in the app." },
      { title: "", type: "text", content: "In CI, set REVAMAK_API_KEY instead of running revamak login. Settings are read in this order: flags, then environment (REVAMAK_API_KEY, REVAMAK_WORKSPACE, REVAMAK_API_URL), then ~/.config/revamak/config.toml." },
      { title: "Exit codes", type: "table", content: "", tableHeaders: ["Code", "Meaning"], tableRows: [
        ["0", "Success"],
        ["1", "Invalid spec or bad usage"],
        ["2", "Quality gate failed"],
        ["3", "Not signed in or not allowed"],
        ["4", "Network or API error"],
        ["5", "Drift detected (drift --fail-on-drift)"],
      ]},
      { title: "Commands", type: "table", content: "", tableHeaders: ["Command", "Description"], tableRows: [
        ["revamak login", "Sign in with your browser"],
        ["revamak logout", "Sign out and clear credentials"],
        ["revamak whoami", "Show current user and workspace"],
        ["revamak init", "Create a new pipeline spec"],
        ["revamak validate", "Check the spec for errors"],
        ["revamak profile", "Profile a model's memory and compute"],
        ["revamak sweep run", "Run a sweep across configurations"],
        ["revamak sweep status", "Show sweep progress and results"],
        ["revamak gate check", "Check if a config passes the gate"],
        ["revamak promote", "Promote a config to an environment"],
        ["revamak deploy status", "Show deployment status"],
        ["revamak rollback", "Roll back to a previous deployment"],
        ["revamak drift", "Check for drift on an endpoint"],
        ["revamak recipe apply", "Apply a recipe to a pipeline"],
        ["revamak client create", "Create a client workspace"],
        ["revamak client usage", "Show client usage and rebill"],
        ["revamak target list", "List compute targets"],
        ["revamak plan capacity", "Plan capacity for a request rate"],
      ]},
    ],
    nextSteps: [
      { title: "revamak.yaml reference", href: "/guides/reference/spec" },
      { title: "API reference", href: "/guides/reference/api" },
    ],
  },
  "spec-reference": {
    id: "spec-reference",
    title: "revamak.yaml reference",
    description: "Every key in the pipeline spec, generated from the schema.",
    category: "reference" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "This page is generated from the JSON Schema for spec version 1 (https://revamak.app/schema/revamak.v1.json). Use the schema in your editor for autocomplete and checking: most YAML extensions accept a first line like:" },
      { title: "", type: "code", content: "", code: "# yaml-language-server: $schema=https://revamak.app/schema/revamak.v1.json" },
      { title: "", type: "text", content: "Check a file from the terminal with revamak validate. Errors point at the line and column:" },
      { title: "", type: "terminal", content: `$ revamak validate
✗ revamak.yaml:12:10  batch must be a list of integers
  12 │   batch: 32, 64
     │          ^^^^^^ expected [32, 64]` },
      { title: "Top-level keys", type: "table", content: "", tableHeaders: ["Key", "Type", "Description"], tableRows: [
        ["pipeline", "string", "The pipeline name (required)"],
        ["model", "object", "Model source, eval set, and base config"],
        ["profile", "object", "Profile targets and options"],
        ["sweep", "object", "Options to sweep: quant, batch, gpu, etc."],
        ["gate", "object", "Quality and latency checks"],
        ["deploy", "object", "Target, rollout steps, auto-rollback"],
        ["monitor", "object", "Drift signals and alert rules"],
        ["ci", "object", "GitHub integration settings"],
      ]},
      { title: "model", type: "table", content: "", tableHeaders: ["Key", "Type", "Description"], tableRows: [
        ["source", "string", "Model path: hf://org/model, s3://..., or local"],
        ["eval_set", "string", "Eval set name for quality scoring"],
        ["base_config", "string", "Starting config for the baseline"],
      ]},
      { title: "sweep", type: "table", content: "", tableHeaders: ["Key", "Type", "Description"], tableRows: [
        ["quant", "string[]", "Quantizations to try: fp16, fp8, awq, int4"],
        ["spec_decode", "string[]", "Speculative decoding: off, on"],
        ["batch", "number[]", "Batch sizes to try"],
        ["gpu", "string[]", "GPU types: l40s, a100, h100, jetson-orin"],
        ["engine", "string[]", "Engines: vllm, sglang, lorax, tensorrt-llm"],
      ]},
      { title: "gate", type: "table", content: "", tableHeaders: ["Key", "Type", "Description"], tableRows: [
        ["max_quality_drop", "string", "Maximum quality drop allowed (default 1%)"],
        ["p95_ttft_ms", "number", "p95 time to first token limit in ms"],
        ["max_error_rate", "string", "Maximum error rate (default 0.1%)"],
        ["scorer", "string", "Quality scorer: exact, f1, llm_judge, etc."],
        ["on_fail", "string", "Action on failure: notify(channel)"],
      ]},
      { title: "deploy", type: "table", content: "", tableHeaders: ["Key", "Type", "Description"], tableRows: [
        ["target", "string", "Deployment target: cloud/region, edge/site"],
        ["rollout", "string[]", "Rollout steps: [10%, 50%, 100%]"],
        ["auto_rollback", "boolean", "Roll back automatically on drift"],
        ["config", "string", "Config or recipe to deploy"],
      ]},
    ],
    nextSteps: [
      { title: "CLI reference", href: "/guides/reference/cli" },
      { title: "The spec: canvas + code", href: "/guides/concepts/the-spec" },
    ],
  },
  "api-reference": {
    id: "api-reference",
    title: "API reference",
    description: "The Revamak API, generated from its protobuf definitions. Call it with Connect, gRPC or gRPC-Web, or plain JSON over HTTP.",
    category: "reference" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Everything the app and CLI do goes through this API. Authenticate with an API key from Settings → API keys:" },
      { title: "", type: "code", content: "", code: `curl https://api.revamak.app/revamak.v1.RunService/GetSweep \\
  -H "Authorization: Bearer $REVAMAK_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"workspaceId":"ws_…","sweepId":"sw_…"}'` },
      { title: "", type: "text", content: "Requests and responses use the protobuf JSON mapping (camelCase field names). Money is in micro-dollars (1000000 = $1.00). Errors use Connect error codes, with an ErrorDetail explaining the reason (for example PLAN_LIMIT or GATE_FAILED)." },
      { title: "", type: "text", content: "Typed clients: Go (connectrpc.com/connect) and TypeScript (@connectrpc/connect-web), generated with buf generate." },
      { title: "Services", type: "table", content: "", tableHeaders: ["Service", "Description"], tableRows: [
        ["WorkspaceService", "Create, read, update workspaces and members"],
        ["PipelineService", "Create and manage pipelines"],
        ["RunService", "Start sweeps, get results, check gates"],
        ["DeployService", "Promote configs, manage rollouts, rollback"],
        ["MonitorService", "Get endpoint status, drift alerts"],
        ["RecipeService", "List, apply, and version recipes"],
        ["ClientService", "Manage client workspaces and usage"],
        ["TargetService", "List and manage compute targets"],
      ]},
    ],
    nextSteps: [
      { title: "CLI reference", href: "/guides/reference/cli" },
      { title: "Events", href: "/guides/reference/events" },
    ],
  },
  "events": {
    id: "events",
    title: "Events",
    description: "Every event Revamak sends to notifications and webhooks, with its payload fields.",
    category: "reference" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Each webhook delivery and notification is built from one event:" },
      { title: "", type: "code", content: "", code: `{
  "id": "evt_01JD…",
  "type": "rollout.rolled_back",
  "created_at": "2026-11-18T14:02:11Z",
  "workspace_id": "ws_…",
  "client_workspace_id": null,
  "data": {
    "endpoint": "doc-extractor",
    "from_deployment": 42,
    "to_deployment": 41,
    "reason": "quality below gate for 10 min",
    "took_seconds": 38
  },
  "links": { "web": "https://revamak.app/northwind-ml/monitoring?endpoint=doc-extractor" }
}` },
      { title: "", type: "text", content: "Events with a Settings label can be routed to email, Slack and in-app in Settings → Notifications. All events can be sent to webhooks. Critical events must stay on for at least one channel." },
      { title: "Sweep events", type: "table", content: "", tableHeaders: ["Event", "Description", "Critical"], tableRows: [
        ["sweep.started", "A sweep has started", "No"],
        ["sweep.finished", "A sweep completed successfully", "No"],
        ["sweep.failed", "A sweep failed with an error", "Yes"],
        ["sweep.winner_found", "A new winner config was found", "No"],
      ]},
      { title: "Gate events", type: "table", content: "", tableHeaders: ["Event", "Description", "Critical"], tableRows: [
        ["gate.passed", "A config passed all gate checks", "No"],
        ["gate.failed", "A config failed one or more checks", "No"],
        ["gate.approval_needed", "A promotion needs manual approval", "Yes"],
      ]},
      { title: "Deployment events", type: "table", content: "", tableHeaders: ["Event", "Description", "Critical"], tableRows: [
        ["rollout.started", "A rollout has begun", "No"],
        ["rollout.step_completed", "A rollout step finished", "No"],
        ["rollout.completed", "Rollout reached 100% traffic", "No"],
        ["rollout.rolled_back", "Auto-rollback was triggered", "Yes"],
      ]},
      { title: "Monitoring events", type: "table", content: "", tableHeaders: ["Event", "Description", "Critical"], tableRows: [
        ["drift.detected", "An endpoint is drifting", "Yes"],
        ["drift.resolved", "Drift was resolved", "No"],
        ["slo.breached", "p95 SLO was breached", "Yes"],
        ["edge.offline", "An edge node went offline", "No"],
      ]},
    ],
    nextSteps: [
      { title: "Notifications and webhooks", href: "/guides/notifications-webhooks" },
      { title: "API reference", href: "/guides/reference/api" },
    ],
  },
  "glossary": {
    id: "glossary",
    title: "Glossary",
    description: "Terms used across Revamak, its docs and the FDE Academy.",
    category: "reference" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "table", content: "", tableHeaders: ["Term", "Meaning"], tableRows: [
        ["Baseline", "The config every candidate is compared with in a sweep, usually your current or simplest setup."],
        ["Canary", "A rollout step that sends a small share of traffic to a new deployment before moving all of it."],
        ["Config", "One complete serving setup: model, engine, quantization, decoding, batching, GPU type and count."],
        ["Cost per 1M tokens", "GPU-seconds × hourly GPU rate ÷ 3600 ÷ output tokens × 1,000,000, measured at the target concurrency."],
        ["Drift", "When production moves away from the benchmark that justified a deployment: slower, costlier, less accurate or more errors."],
        ["Eval set", "Prompts (with reference answers if you have them) used to score quality."],
        ["FDE", "Forward deployed engineer: an engineer who delivers and runs AI systems inside client companies."],
        ["Frontier", "The configs where nothing else is both cheaper and faster."],
        ["Gate", "The checks a candidate must pass before it can ship: quality drop, p95 latency, error rate and fit."],
        ["KV cache", "Memory that stores attention keys and values for tokens already processed, so the model doesn't recompute them."],
        ["p95 TTFT", "95th-percentile time to first token: 95% of requests start answering at least this fast."],
        ["Quantization", "Storing model weights in fewer bits (for example fp8 or int4) to save memory and compute, sometimes at a cost in quality."],
        ["Recipe", "A promoted config saved with its evidence, reusable on other models and clients."],
        ["Speculative decoding", "Using a small draft model to propose tokens that the main model checks in one pass, to speed up generation."],
        ["Sweep", "A run that benchmarks every combination of the options in the spec's sweep block."],
      ]},
    ],
    nextSteps: [
      { title: "How Revamak works", href: "/guides/concepts/how-revamak-works" },
      { title: "CLI reference", href: "/guides/reference/cli" },
    ],
  },
  // Academy
  "academy-home": {
    id: "academy-home",
    title: "FDE Academy",
    description: "Train as a forward deployed engineer who can take a model to production for a client, make it cheaper and keep it running. Delivered with Revas Tech.",
    category: "academy" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Companies want AI in production, not in a demo. Forward deployed engineers (FDEs) close that gap: they work with a client's team, ship the system and stay accountable for how it runs." },
      { title: "", type: "text", content: "The Revamak FDE Academy trains FDEs on the full inference engineering lifecycle, using Revamak as the workbench. It is delivered in partnership with Revas Tech, a software and AI company that trains forward deployed engineers and places them with client companies. Revas Tech runs the cohorts, mentoring and the four engineering tracks; Revamak provides the platform, the sandbox workspaces and the inference engineering curriculum." },
      { title: "How it works", type: "table", content: "", tableHeaders: ["", ""], tableRows: [
        ["Path", "Six modules, from inference fundamentals to delivering for clients, each with lessons, a quiz and labs"],
        ["Tracks", "Frontend, Backend, Cloud and AI. Everyone does the core of each module; each track also does a track lab in its own discipline"],
        ["Labs", "Hands-on, in a sandbox workspace with the simulator, so no GPUs or cloud spend are needed"],
        ["Capstone", "Squads of four (one per track) deliver a pipeline for a mock client, end to end"],
        ["Certification", "Pass every quiz, complete the core labs and pass the capstone review"],
      ]},
      { title: "Who it's for", type: "text", content: "Engineers who can already build software in at least one of the four tracks and want to deliver AI systems for clients. You don't need prior machine-learning operations experience; Module 1 covers the fundamentals." },
      { title: "Joining a cohort", type: "text", content: "Cohorts are run by Revas Tech. Apply through Revas Tech. Companies who want to hire or sponsor FDEs can talk to us." },
    ],
    nextSteps: [
      { title: "Learning path", href: "/guides/academy/path" },
      { title: "Labs", href: "/guides/academy/labs" },
      { title: "Certification", href: "/guides/academy/certification" },
    ],
  },
  "academy-path": {
    id: "academy-path",
    title: "Learning path",
    description: "Six modules taken in order, each with a core part for everyone and a lab for your track.",
    category: "academy" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Choose your track. It sets which track labs you see and is saved with your progress in this browser." },
      { title: "Modules", type: "table", content: "", tableHeaders: ["#", "Module", "Core outcome", "Hours"], tableRows: [
        ["1", "Inference fundamentals", "Explain where inference cost and latency come from", "6"],
        ["2", "Profile and sweep", "Run a sweep and defend the winner", "8"],
        ["3", "Quality gates and evals", "Build an eval set and gate that catch real regressions", "8"],
        ["4", "Deploy and operate", "Ship with canaries, read drift and roll back", "8"],
        ["5", "Pipelines as code", "Work on a pipeline through pull requests and CI", "6"],
        ["6", "Delivering for clients", "Run one pipeline for several clients and rebill them", "8"],
        ["—", "Capstone", "Deliver end to end as a squad", "2 weeks"],
      ]},
      { title: "", type: "text", content: "Hours are proposed and will be confirmed with Revas Tech for each cohort." },
      { title: "Track labs at a glance", type: "table", content: "", tableHeaders: ["Module", "Frontend", "Backend", "Cloud", "AI"], tableRows: [
        ["1", "Token cost calculator UI", "Streaming client that measures TTFT", "GPU memory math for three cards", "KV cache and batching experiment"],
        ["2", "Sweep results viewer from the API", "Sweep runner script with retries", "Price GPU targets and set budgets", "Choose sweep options for a new model"],
        ["3", "Eval review UI for side-by-side answers", "Custom scorer container", "Run evals on a dedicated target", "Write the eval set and scorer"],
        ["4", "Status page from the events webhook", "Webhook receiver with signature checks", "Edge target install and offline drill", "Live-quality sampling policy"],
        ["5", "Canvas-friendly spec layout", "GitHub Action pipeline", "Branch-per-environment setup", "Recipe evidence write-up"],
        ["6", "Client usage dashboard", "Rebill export to invoicing", "Pool quotas across clients", "Per-client adapter evaluation"],
      ]},
    ],
    nextSteps: [
      { title: "Labs", href: "/guides/academy/labs" },
      { title: "Certification", href: "/guides/academy/certification" },
    ],
  },
  "academy-labs": {
    id: "academy-labs",
    title: "Labs",
    description: "Hands-on labs for every module, run in a sandbox workspace with the simulator. Each has self-checks.",
    category: "academy" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "Core labs are for every track; track labs are listed on the learning path. Each lab has self-checks: paste the output of a command and the page checks it for you. Self-checks help you know you're on track; your mentor reviews the real work." },
      { title: "Core labs", type: "table", content: "", tableHeaders: ["Lab", "Module", "Duration"], tableRows: [
        ["Lab 1 · Set up your sandbox", "Module 1", "45 min"],
        ["Lab 2 · Run and defend a sweep", "Module 2", "90 min"],
        ["Lab 3 · Build an eval set and gate", "Module 3", "2 h"],
        ["Lab 4 · Canary and rollback drill", "Module 4", "90 min"],
        ["Lab 5 · Pull request with a gate", "Module 5", "60 min"],
        ["Lab 6 · Clients and rebill", "Module 6", "2 h"],
      ]},
    ],
    nextSteps: [
      { title: "Learning path", href: "/guides/academy/path" },
      { title: "Certification", href: "/guides/academy/certification" },
    ],
  },
  "academy-certification": {
    id: "academy-certification",
    title: "Certification",
    description: "What you need to complete the FDE Academy and what you receive.",
    category: "academy" as GuideCategory,
    updated: "November 19, 2026",
    sections: [
      { title: "", type: "text", content: "To complete the Academy you need:" },
      { title: "", type: "text", content: "1. All six module quizzes passed with 80% or more." },
      { title: "", type: "text", content: "2. All six core labs complete, reviewed by your mentor." },
      { title: "", type: "text", content: "3. Your track labs complete." },
      { title: "", type: "text", content: "4. The capstone passed at \"Meets\" or above on every rubric line." },
      { title: "", type: "text", content: "Successful trainees receive a certificate from Revamak and Revas Tech naming their track. Your progress on this site is saved in your browser; use Export progress on the learning path and send the file to your mentor for review." },
      { title: "", type: "callout", calloutType: "note", content: "The certificate's name, verification method and any renewal rules will be confirmed with Revas Tech before the first cohort completes." },
    ],
    nextSteps: [
      { title: "Learning path", href: "/guides/academy/path" },
      { title: "FDE Academy", href: "/guides/academy" },
    ],
  },
};

// ---------- Canvas + Code ----------
export const pipeline = {
  name: "support-classifier",
  branch: "ama/fp8-sweep",
  base: "main",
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
    { from: "model", to: "profile" },
    { from: "profile", to: "sweep" },
    { from: "sweep", to: "gate" },
    { from: "gate", to: "deploy", label: "pass" },
    { from: "gate", to: "notify", label: "fail" },
    { from: "deploy", to: "monitor" },
  ],
  layout: {
    model: [40, 40],
    profile: [330, 40],
    sweep: [40, 205],
    gate: [330, 205],
    deploy: [40, 380],
    notify: [330, 380],
    monitor: [40, 545],
  } as Record<string, [number, number]>,
  pendingChange: {
    path: "sweep.quant",
    line: 10,
    before: "  quant: [fp16, fp8, awq]",
    after: "  quant: [fp16, fp8, awq, int4]",
    by: "Ama Owusu",
    estimate: "32 configs · about $24 · 55 min",
    costDelta: "$18 → $24 per run",
  },
};

// List of all pipelines
export const pipelines = [
  { name: "support-classifier", status: { tone: "healthy" as Tone, label: "Healthy" }, lastSweep: "2h ago", config: "fp8 + spec · L40S" },
  { name: "clinic-triage", status: { tone: "healthy" as Tone, label: "Healthy" }, lastSweep: "Yesterday", config: "batch 64 · A100" },
  { name: "doc-extractor", status: { tone: "alert" as Tone, label: "Drifting" }, lastSweep: "Nov 15", config: "awq · L40S" },
  { name: "retail-support", status: { tone: "neutral" as Tone, label: "Running" }, lastSweep: "now", config: "fp16 · H100" },
  { name: "edge-ocr", status: { tone: "healthy" as Tone, label: "Live" }, lastSweep: "Nov 10", config: "int8 · Jetson Orin" },
];

// ---------- 01 Endpoint Keys ----------
export interface RateLimit { requestsPerMinute: number; tokensPerMinute: number; maxConcurrent: number }
export interface EndpointAccess {
  endpointId: string; baseUrl: string; regionalUrls: string[]; modelName: string; apis: string[];
  defaultLimit: RateLimit; requireKey: boolean; maxInputTokens: number; maxOutputTokens: number; curlExample: string;
  logPrompts: boolean;
}
export type KeyStatus = "Active" | "Rotating" | "Revoked" | "Expired";
export interface EndpointKey {
  id: string; name: string; masked: string; clientWorkspaceId: string; clientWorkspaceName?: string; limit: RateLimit;
  allowedOrigins: string[]; allowedIps: string[]; expiresAt?: string; lastUsedAt?: string; createdAt: string; status: KeyStatus;
}
export interface UsagePoint { at: string; requests: number; errors: number; rateLimited: number; inputTokens: number; outputTokens: number }

export const endpointAccess: EndpointAccess = {
  endpointId: "end_support_classifier",
  baseUrl: "https://support-classifier.northwind-ml.run.revamak.app/v1",
  regionalUrls: [],
  modelName: "support-classifier",
  apis: ["chat.completions", "completions"],
  defaultLimit: { requestsPerMinute: 600, tokensPerMinute: 200_000, maxConcurrent: 32 },
  requireKey: true,
  maxInputTokens: 4096,
  maxOutputTokens: 512,
  curlExample:
    'curl https://support-classifier.northwind-ml.run.revamak.app/v1/chat/completions \\\n  -H "Authorization: Bearer $REVAMAK_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"model":"support-classifier","messages":[{"role":"user","content":"My invoice is wrong"}]}\'',
  logPrompts: false,
};

const noLimit: RateLimit = { requestsPerMinute: 0, tokensPerMinute: 0, maxConcurrent: 0 };
export const endpointKeys: EndpointKey[] = [
  { id: "epk_01", name: "helpdesk-prod", masked: "rvk_ep_••••9c1d", clientWorkspaceId: "", limit: noLimit, allowedOrigins: [], allowedIps: ["10.20.0.0/16"], lastUsedAt: "2026-11-20T14:19:42Z", createdAt: "2026-10-02T09:00:00Z", status: "Active" },
  { id: "epk_02", name: "northwind-clinics-triage", masked: "rvk_ep_••••41af", clientWorkspaceId: "cws_northwind_clinics", clientWorkspaceName: "Northwind Clinics", limit: { requestsPerMinute: 300, tokensPerMinute: 100_000, maxConcurrent: 16 }, allowedOrigins: [], allowedIps: [], lastUsedAt: "2026-11-20T14:18:05Z", createdAt: "2026-10-14T11:30:00Z", status: "Active" },
  { id: "epk_03", name: "kente-faq-prod", masked: "rvk_ep_••••7be2", clientWorkspaceId: "cws_kente_retail", clientWorkspaceName: "Kente Retail", limit: { requestsPerMinute: 120, tokensPerMinute: 40_000, maxConcurrent: 8 }, allowedOrigins: ["https://help.kenteretail.com"], allowedIps: [], expiresAt: "2027-11-01T00:00:00Z", lastUsedAt: "2026-11-20T13:58:11Z", createdAt: "2026-11-01T08:00:00Z", status: "Rotating" },
  { id: "epk_04", name: "staging-old", masked: "rvk_ep_••••0d33", clientWorkspaceId: "", limit: noLimit, allowedOrigins: [], allowedIps: [], lastUsedAt: "2026-09-30T17:00:00Z", createdAt: "2026-08-01T08:00:00Z", status: "Revoked" },
];
export const createdKeyPlaintext = "rvk_ep_live_2f8Kq9xVb3Tn7LmW0pRz4c1d";

const NOW = "2026-11-20T14:20:00Z";
export const endpointUsage24h: UsagePoint[] = Array.from({ length: 24 }, (_, h) => {
  const base = 900 + Math.round(600 * Math.sin(((h - 6) / 24) * Math.PI * 2) ** 2);
  return {
    at: new Date(Date.parse(NOW) - (23 - h) * 3_600_000).toISOString(),
    requests: base,
    errors: Math.round(base * 0.002),
    rateLimited: h === 15 ? 42 : 0,
    inputTokens: base * 310,
    outputTokens: base * 24,
  };
});

// ---------- 02 Secrets ----------
export interface Actor { userId: string; displayName: string; via: string; viaClient?: string }
export interface AuditStamp { by: Actor; at: string }
export interface Secret {
  id: string; name: string; scope: "workspace" | "client_workspace" | "pipeline"; clientWorkspaceId: string; pipelineId: string;
  description: string; version: number; last4: string; usedBy: string[]; updated: AuditStamp; lastAccessedAt?: string;
}
export const secrets: Secret[] = [
  { id: "sec_01", name: "HF_TOKEN", scope: "workspace", clientWorkspaceId: "", pipelineId: "", description: "Pull gated weights", version: 3, last4: "k2Qa", usedBy: ["spec: model.source", "integration: huggingface"], updated: { by: { userId: "usr_ama", displayName: "Ama Owusu", via: "web" }, at: "2026-11-18T10:12:00Z" }, lastAccessedAt: "2026-11-20T12:00:00Z" },
  { id: "sec_02", name: "JUDGE_API_KEY", scope: "pipeline", clientWorkspaceId: "", pipelineId: "pl_support_classifier", description: "LLM judge for the quality gate", version: 1, last4: "9fT0", usedBy: ["spec: gate.judge_key"], updated: { by: { userId: "usr_kofi", displayName: "Kofi Mensah", via: "web" }, at: "2026-11-02T15:40:00Z" }, lastAccessedAt: "2026-11-20T09:31:00Z" },
  { id: "sec_03", name: "KENTE_CRM_TOKEN", scope: "client_workspace", clientWorkspaceId: "cws_kente_retail", pipelineId: "", description: "", version: 2, last4: "", usedBy: ["deploy: support-classifier (env)"], updated: { by: { userId: "usr_ama", displayName: "Ama Owusu", via: "web" }, at: "2026-10-28T08:05:00Z" } },
];
export const unresolvedSecretRefs = [{ pipeline: "doc-extractor", name: "OCR_API_KEY" }];

// ---------- 03 Data ----------
export interface DataSettings {
  dataRegion: "eu" | "us"; captureTrafficDefault: boolean; telemetryRetentionDays: number; artefactRetentionDays: number;
  deletionPurgeAt?: string; maxRetentionDays: number;
}
export type ExportStatus = "queued" | "running" | "ready" | "failed" | "expired";
export interface ExportSummary { exportId: string; status: ExportStatus; include: string[]; sizeBytes: number; requestedBy: string; requestedAt: string; expiresAt?: string }
export const dataSettings: DataSettings = { dataRegion: "eu", captureTrafficDefault: true, telemetryRetentionDays: 90, artefactRetentionDays: 180, maxRetentionDays: 180 };
export const exports: ExportSummary[] = [
  { exportId: "exp_02", status: "ready", include: [], sizeBytes: 1_284_000_000, requestedBy: "Ama Owusu", requestedAt: "2026-11-20T13:05:00Z", expiresAt: "2026-11-21T13:20:00Z" },
  { exportId: "exp_01", status: "expired", include: ["specs", "recipes"], sizeBytes: 3_400_000, requestedBy: "Kofi Mensah", requestedAt: "2026-10-01T09:00:00Z" },
];

// ---------- 04 Shared pool ----------
export interface PoolOffer { region: string; gpuType: string; hourlyRateMicros: number; availability: "available" | "limited" | "waitlist"; serving: boolean; compliance: string[] }
export interface PoolQuota { gpuType: string; region: string; maxConcurrentGpus: number; inUse: number }
export interface PendingQuotaRequest { requestId: string; gpuType: string; region: string; maxConcurrentGpus: number; status: "pending" | "approved" | "denied"; note: string; requestedAt: string }
export const poolOffers = {
  pricesAsOf: "2026-11-20T00:00:00Z",
  offers: [
    { region: "eu-west", gpuType: "L40S", hourlyRateMicros: 1_100_000, availability: "available", serving: true, compliance: ["SOC2", "GDPR"] },
    { region: "eu-west", gpuType: "A100 80GB", hourlyRateMicros: 1_890_000, availability: "limited", serving: true, compliance: ["SOC2", "GDPR"] },
    { region: "us-east", gpuType: "H100", hourlyRateMicros: 2_990_000, availability: "limited", serving: false, compliance: ["SOC2", "HIPAA"] },
    { region: "af-west", gpuType: "L40S", hourlyRateMicros: 1_250_000, availability: "waitlist", serving: false, compliance: ["SOC2"] },
  ] as PoolOffer[],
};
export const poolQuota = {
  quotas: [
    { gpuType: "L40S", region: "eu-west", maxConcurrentGpus: 8, inUse: 3 },
    { gpuType: "A100 80GB", region: "eu-west", maxConcurrentGpus: 2, inUse: 2 },
  ] as PoolQuota[],
  requests: [
    { requestId: "qr_07", gpuType: "A100 80GB", region: "eu-west", maxConcurrentGpus: 4, status: "pending", note: "", requestedAt: "2026-11-19T16:00:00Z" },
    { requestId: "qr_03", gpuType: "L40S", region: "eu-west", maxConcurrentGpus: 8, status: "approved", note: "Approved for the Q4 benchmark programme.", requestedAt: "2026-10-10T10:00:00Z" },
  ] as PendingQuotaRequest[],
};

// ---------- 05–07 AI assistants (Code Mode MCP) ----------
export type Scope = "read" | "read_propose";
export interface AssistantSettings { enabled: boolean; allowPropose: boolean; rollbackWithoutConfirm: boolean; codeRetentionDays: number }
export interface ConnectedApp { grantId: string; clientName: string; userId: string; userName: string; scope: Scope; connectedAt: string; lastUsedAt?: string; runs7d: number; verified: boolean }
export type RunOutcome = "ok" | "error" | "timeout" | "limit";
export interface CodeRun { id: string; userId: string; userName: string; clientName: string; codeSha256: string; codeBytes: number; durationMs: number; apiCalls: number; proposals: number; outcome: RunOutcome; at: string }
export interface CodeRunCall { method: string; durationMs: number; status: string; proposal: boolean }
export type ProposalStatus = "pending" | "confirmed" | "applied" | "rejected" | "expired" | "failed";
export interface ActionProposal { id: string; method: string; summary: string; argsJson: string; requestedBy: string; requestedByName: string; clientName: string; status: ProposalStatus; result: string; createdAt: string; expiresAt: string }
export interface ConsentWorkspace { workspaceId: string; name: string; role: "owner" | "admin" | "member" | "viewer" | "client"; assistantsEnabled: boolean; canPropose: boolean; sandbox: boolean }

export const assistantSettings: AssistantSettings = { enabled: true, allowPropose: true, rollbackWithoutConfirm: false, codeRetentionDays: 30 };

export const connectedApps: ConnectedApp[] = [
  { grantId: "ogr_01", clientName: "Claude", userId: "usr_ama", userName: "Ama Owusu", scope: "read_propose", connectedAt: "2026-11-12T09:00:00Z", lastUsedAt: "2026-11-20T14:02:00Z", runs7d: 46, verified: true },
  { grantId: "ogr_02", clientName: "Cursor", userId: "usr_kofi", userName: "Kofi Mensah", scope: "read", connectedAt: "2026-11-15T11:20:00Z", lastUsedAt: "2026-11-19T17:45:00Z", runs7d: 12, verified: true },
  { grantId: "ogr_03", clientName: "revamak-cli on ama-laptop", userId: "usr_ama", userName: "Ama Owusu", scope: "read", connectedAt: "2026-11-18T08:10:00Z", lastUsedAt: "2026-11-20T08:15:00Z", runs7d: 5, verified: true },
];

export const codeRuns: CodeRun[] = [
  { id: "crn_0412", userId: "usr_ama", userName: "Ama Owusu", clientName: "Claude", codeSha256: "9b1e…c04f", codeBytes: 612, durationMs: 1430, apiCalls: 4, proposals: 1, outcome: "ok", at: "2026-11-20T14:02:00Z" },
  { id: "crn_0411", userId: "usr_ama", userName: "Ama Owusu", clientName: "Claude", codeSha256: "41aa…7e90", codeBytes: 388, durationMs: 820, apiCalls: 3, proposals: 0, outcome: "ok", at: "2026-11-20T13:58:00Z" },
  { id: "crn_0398", userId: "usr_kofi", userName: "Kofi Mensah", clientName: "Cursor", codeSha256: "c3d2…11ab", codeBytes: 1904, durationMs: 30000, apiCalls: 50, proposals: 0, outcome: "limit", at: "2026-11-19T17:45:00Z" },
];

export const codeRunDetail = {
  run: codeRuns[0],
  code: `const [alert] = await revamak.monitoring.alerts({ endpoint: "doc-extractor", openOnly: true });
const series = await revamak.monitoring.series({ endpoint: "doc-extractor", signal: "quality", hours: 24 });
const lastGood = await revamak.deployments.get({ endpoint: "doc-extractor", number: alert.lastGoodDeployment });
console.log(alert.title, "|", "min quality 24h:", Math.min(...series.points.map(p => p.value)), "floor:", series.threshold);
console.log("last good:", lastGood.configLabel, "deploy #", lastGood.number);
const p = await revamak.deployments.rollback({ endpoint: "doc-extractor", toDeployment: lastGood.number });
console.log("proposal:", p.id, p.summary);`,
  output: `Quality drift on doc-extractor | min quality 24h: 0.874 floor: 0.9
last good: fp8 · L40S deploy # 11
proposal: apr_0093 Roll back doc-extractor to deploy #11 (fp8 · L40S)`,
  calls: [
    { method: "monitoring.alerts", durationMs: 41, status: "ok", proposal: false },
    { method: "monitoring.series", durationMs: 88, status: "ok", proposal: false },
    { method: "deployments.get", durationMs: 23, status: "ok", proposal: false },
    { method: "deployments.rollback", durationMs: 19, status: "ok", proposal: true },
  ] as CodeRunCall[],
};

export const proposals: ActionProposal[] = [
  { id: "apr_0093", method: "deployments.rollback", summary: "Roll back doc-extractor to deploy #11 (fp8 · L40S)", argsJson: '{"endpoint":"doc-extractor","toDeployment":11}', requestedBy: "usr_ama", requestedByName: "Ama Owusu", clientName: "Claude", status: "pending", result: "", createdAt: "2026-11-20T14:02:01Z", expiresAt: "2026-11-20T14:17:01Z" },
  { id: "apr_0091", method: "deployments.promote", summary: "Promote fp8 + spec · L40S to prod for support-classifier: canary 10 → 50 → 100 %, est. $1,890/month", argsJson: '{"pipeline":"support-classifier","config":"fp8+spec@l40s","rollout":[10,50,100]}', requestedBy: "usr_ama", requestedByName: "Ama Owusu", clientName: "Claude", status: "applied", result: "Rollout ro_7731 started", createdAt: "2026-11-19T10:00:00Z", expiresAt: "2026-11-19T10:15:00Z" },
  { id: "apr_0088", method: "sweeps.create", summary: "Start a sweep for doc-extractor: 12 configs on L40S and A100, est. $38", argsJson: '{"pipeline":"doc-extractor","grid":"default"}', requestedBy: "usr_kofi", requestedByName: "Kofi Mensah", clientName: "Cursor", status: "expired", result: "", createdAt: "2026-11-18T16:00:00Z", expiresAt: "2026-11-18T16:15:00Z" },
  { id: "apr_0085", method: "deployments.promote", summary: "Promote int4 · L40S to prod for support-classifier", argsJson: '{"pipeline":"support-classifier","config":"int4@l40s"}', requestedBy: "usr_ama", requestedByName: "Ama Owusu", clientName: "Claude", status: "failed", result: "Gate failed: quality −3.1 % below floor", createdAt: "2026-11-17T12:00:00Z", expiresAt: "2026-11-17T12:15:00Z" },
];

export const oauthConsent = {
  clientName: "Claude",
  redirectHost: "claude.ai",
  verifiedClient: true,
  requestedScopes: ["read", "read_propose"] as Scope[],
  workspaces: [
    { workspaceId: "ws_northwind_ml", name: "Northwind ML", role: "owner", assistantsEnabled: true, canPropose: true, sandbox: false },
    { workspaceId: "ws_kente_lab", name: "Kente Lab", role: "viewer", assistantsEnabled: true, canPropose: false, sandbox: false },
    { workspaceId: "ws_old_poc", name: "Old POC", role: "admin", assistantsEnabled: false, canPropose: false, sandbox: false },
    { workspaceId: "ws_academy_ama", name: "Academy sandbox · Ama", role: "owner", assistantsEnabled: true, canPropose: true, sandbox: true },
  ] as ConsentWorkspace[],
};
export const oauthConsentUnverified = { ...oauthConsent, clientName: "my-agent", redirectHost: "localhost:7777", verifiedClient: false };
export const oauthConsentRedirect = "https://claude.ai/api/mcp/auth_callback?code=demo&state=demo";

// ---------- 08 Support access ----------
export interface SupportAccessRequest { id: string; staffName: string; ticket: string; incident: boolean; status: "awaiting_customer_approval" | "active" | "ended" | "denied"; requestedAt: string; expiresAt?: string }
export const supportAccessRequests: SupportAccessRequest[] = [
  { id: "sup_031", staffName: "Kwame · Revamak support", ticket: "#4821", incident: false, status: "awaiting_customer_approval", requestedAt: "2026-11-20T14:10:00Z" },
  { id: "sup_019", staffName: "Efua · Revamak support", ticket: "#4590", incident: false, status: "ended", requestedAt: "2026-11-03T09:00:00Z", expiresAt: "2026-11-03T11:00:00Z" },
];

// ---------- 09 Admin console ----------
export const admin = {
  searchHits: [
    { kind: "workspace", id: "ws_northwind_ml", label: "Northwind ML", plan: "Team", status: "active" },
    { kind: "user", id: "usr_ama", label: "ama@northwind.ai", plan: "", status: "active" },
    { kind: "organization", id: "org_northwind", label: "Northwind", plan: "Team", status: "active" },
  ],
  workspaceOverview: { name: "Northwind ML", plan: "Team", status: "active", members: 9, endpoints: 4, monthSpendMicros: 7_252_000_000, recentErrors: ["Agent ag_l40s_2 offline 6 min (14:01)", "Webhook to hooks.slack.com returned 410"], createdAt: "2026-03-14T10:00:00Z" },
  supportSessions: [{ id: "sup_031", workspaceId: "ws_northwind_ml", workspaceName: "Northwind ML", staffEmail: "kwame@revamak.app", ticket: "#4821", incident: false, status: "awaiting_customer_approval", viewUrl: "", expiresAt: "2026-11-20T16:10:00Z" }],
  abuseReports: [{ id: "abr_12", workspaceId: "ws_free_8812", kind: "crypto_mining", detail: "GPU utilisation 100 % with no inference traffic for 9 h", status: "open", createdAt: "2026-11-20T05:00:00Z" }],
  quotaRequests: [{ id: "qr_07", workspaceId: "ws_northwind_ml", gpuType: "A100 80GB", region: "eu-west", maxConcurrentGpus: 4, reason: "Q4 benchmark programme for three clinic clients, through January.", status: "pending" }],
  poolNodes: [
    { id: "pn_eu_014", region: "eu-west", gpuType: "L40S", gpus: 8, state: "busy", tenantWorkspaceId: "ws_northwind_ml", heartbeatAt: "2026-11-20T14:19:50Z" },
    { id: "pn_eu_015", region: "eu-west", gpuType: "L40S", gpus: 8, state: "ready", tenantWorkspaceId: "", heartbeatAt: "2026-11-20T14:19:55Z" },
    { id: "pn_us_003", region: "us-east", gpuType: "H100", gpus: 8, state: "failed", tenantWorkspaceId: "", heartbeatAt: "2026-11-20T14:11:00Z" },
  ],
  featureFlags: [
    { key: "scim", defaultOn: false, onFor: ["org_northwind"], description: "SCIM user provisioning" },
    { key: "academy", defaultOn: true, onFor: [], description: "FDE Academy" },
  ],
  audit: [{ id: "aud_9001", staffEmail: "kwame@revamak.app", action: "support.session_requested", target: "ws_northwind_ml", reason: "Ticket #4821: customer reports stuck rollout", at: "2026-11-20T14:10:00Z" }],
};

// ---------- 10 Engagements ----------
export type EngagementStage = "discovery" | "pilot" | "production" | "handover" | "closed" | "paused" | "lost";
export type ContactRole = "decision_maker" | "domain_expert" | "it_security" | "billing" | "other";
export type ContractType = "fixed_fee" | "retainer" | "time_and_materials" | "usage_only";

export interface ClientContact { name: string; email: string; role: ContactRole; userId: string }
export interface Contract { reference: string; type: ContractType; valueMicros: number; currency: string; renewalDate: string }
export interface Engagement {
  id: string; workspaceId: string; clientWorkspaceId: string; clientName: string; name: string; stage: EngagementStage;
  goal: string; startDate: string; targetDate: string; leadUserId: string; leadName: string; contacts: ClientContact[];
  contract?: Contract; pipelineIds: string[]; tags: string[]; stageReason: string; createdAt: string;
}
export interface SuccessCriterion { id: string; kind: string; label: string; comparator: "lte" | "gte"; target: number; source: "benchmark" | "live"; evalRef: string; endpointId: string; clientVisible: boolean }
export interface CriterionResult { criterionId: string; status: "met" | "not_met" | "no_data"; value: number; displayValue: string; evidenceKind: string; evidenceRef: string; evidenceUrl: string; evaluatedAt: string }
export interface HandoverItem { id: string; title: string; ownerUserId: string; ownerName: string; due?: string; state: "open" | "done" | "waived"; note: string; defaultItem: boolean }
export interface EngagementActivity { kind: string; text: string; actorName: string; link: string; at: string }

export const engagements: Engagement[] = [
  { id: "eng_northwind_triage", workspaceId: "ws_northwind_ml", clientWorkspaceId: "cws_northwind_clinics", clientName: "Northwind Clinics", name: "Northwind Clinics: triage assistant", stage: "production", goal: "Triage incoming patient messages into four urgency levels for nurses, in English and Twi, under 400 ms.", startDate: "2026-08-04T00:00:00Z", targetDate: "2026-12-15T00:00:00Z", leadUserId: "usr_ama", leadName: "Ama Owusu",
    contacts: [{ name: "Dr Kwesi Mensah", email: "k.mensah@northwindclinics.example", role: "decision_maker", userId: "usr_dr_mensah" }, { name: "Esi Boateng", email: "e.boateng@northwindclinics.example", role: "domain_expert", userId: "usr_esi" }, { name: "Yaw Darko", email: "y.darko@northwindclinics.example", role: "it_security", userId: "" }],
    contract: { reference: "SOW-2026-014", type: "retainer", valueMicros: 18_000_000_000, currency: "USD", renewalDate: "2026-12-14T00:00:00Z" },
    pipelineIds: ["pl_support_classifier"], tags: ["health", "triage"], stageReason: "", createdAt: "2026-08-04T09:00:00Z" },
  { id: "eng_kente_faq", workspaceId: "ws_northwind_ml", clientWorkspaceId: "cws_kente_retail", clientName: "Kente Retail", name: "Kente Retail: FAQ bot", stage: "pilot", goal: "Answer order and returns questions on the help site with fewer than 1 % wrong answers.", startDate: "2026-10-20T00:00:00Z", targetDate: "2026-12-05T00:00:00Z", leadUserId: "usr_kofi", leadName: "Kofi Mensah",
    contacts: [{ name: "Abena Asante", email: "abena@kenteretail.example", role: "decision_maker", userId: "usr_abena" }],
    contract: { reference: "PILOT-2026-021", type: "fixed_fee", valueMicros: 6_500_000_000, currency: "USD", renewalDate: "2026-12-05T00:00:00Z" },
    pipelineIds: ["pl_kente_faq"], tags: ["retail", "faq"], stageReason: "", createdAt: "2026-10-20T09:00:00Z" },
  { id: "eng_ashanti_credit", workspaceId: "ws_northwind_ml", clientWorkspaceId: "", clientName: "Ashanti Microfinance", name: "Ashanti Microfinance: loan triage", stage: "discovery", goal: "Pre-screen loan applications on-premise; no data may leave their data centre.", startDate: "2026-11-18T00:00:00Z", targetDate: "2027-02-28T00:00:00Z", leadUserId: "usr_ama", leadName: "Ama Owusu",
    contacts: [{ name: "Nana Owusu-Ansah", email: "nana@ashantimf.example", role: "decision_maker", userId: "" }], pipelineIds: [], tags: ["finance", "credit"], stageReason: "", createdAt: "2026-11-18T10:00:00Z" },
];

export const northwindCriteria: SuccessCriterion[] = [
  { id: "crit_01", kind: "p95_latency_ms", label: "p95 latency ≤ 400 ms", comparator: "lte", target: 400, source: "live", evalRef: "", endpointId: "end_support_classifier", clientVisible: true },
  { id: "crit_02", kind: "quality_absolute", label: "Accuracy ≥ 0.92 on triage-golden@v3", comparator: "gte", target: 0.92, source: "benchmark", evalRef: "triage-golden@v3", endpointId: "", clientVisible: true },
  { id: "crit_03", kind: "cost_per_1k_requests_micros", label: "Cost ≤ $0.40 per 1k requests", comparator: "lte", target: 400_000, source: "live", evalRef: "", endpointId: "end_support_classifier", clientVisible: false },
  { id: "crit_04", kind: "safety_failure_rate", label: "PII leak ≤ 0.5 % on pii-leak@v2", comparator: "lte", target: 0.005, source: "benchmark", evalRef: "pii-leak@v2", endpointId: "", clientVisible: true },
  { id: "crit_05", kind: "uptime", label: "Uptime ≥ 99.5 % over 30 days", comparator: "gte", target: 99.5, source: "live", evalRef: "", endpointId: "end_support_classifier", clientVisible: true },
];

export const northwindCriteriaResults: CriterionResult[] = [
  { criterionId: "crit_01", status: "met", value: 361, displayValue: "361 ms", evidenceKind: "telemetry", evidenceRef: "24h", evidenceUrl: "/monitoring?endpoint=support-classifier&range=24h", evaluatedAt: "2026-11-20T14:20:00Z" },
  { criterionId: "crit_02", status: "met", value: 0.934, displayValue: "0.934", evidenceKind: "gate_result", evidenceRef: "gr_0771", evidenceUrl: "/benchmarks?gate=gr_0771", evaluatedAt: "2026-11-20T14:20:00Z" },
  { criterionId: "crit_03", status: "met", value: 330_000, displayValue: "$0.33", evidenceKind: "meter", evidenceRef: "2026-11", evidenceUrl: "/clients/cws_northwind_clinics/usage", evaluatedAt: "2026-11-20T14:20:00Z" },
  { criterionId: "crit_04", status: "met", value: 0.002, displayValue: "0.2 %", evidenceKind: "gate_result", evidenceRef: "gr_0771", evidenceUrl: "/benchmarks?gate=gr_0771#safety", evaluatedAt: "2026-11-20T14:20:00Z" },
  { criterionId: "crit_05", status: "no_data", value: 0, displayValue: "—", evidenceKind: "telemetry", evidenceRef: "", evidenceUrl: "", evaluatedAt: "2026-11-20T14:20:00Z" },
];

export const northwindHandover: HandoverItem[] = [
  { id: "ho_1", title: "Runbook written", ownerUserId: "usr_ama", ownerName: "Ama Owusu", due: "2026-12-01T00:00:00Z", state: "open", note: "", defaultItem: true },
  { id: "ho_2", title: "Client team trained", ownerUserId: "usr_ama", ownerName: "Ama Owusu", due: "2026-12-08T00:00:00Z", state: "open", note: "", defaultItem: true },
  { id: "ho_3", title: "Alert routing moved to the client", ownerUserId: "usr_kofi", ownerName: "Kofi Mensah", due: "2026-11-20T00:00:00Z", state: "open", note: "", defaultItem: true },
  { id: "ho_4", title: "Secrets rotated", ownerUserId: "usr_kofi", ownerName: "Kofi Mensah", due: "2026-12-10T00:00:00Z", state: "done", note: "", defaultItem: true },
  { id: "ho_5", title: "Endpoint keys owned by the client", ownerUserId: "usr_ama", ownerName: "Ama Owusu", state: "waived", note: "Client asked us to keep managing keys under the retainer.", defaultItem: true },
];

export const engagementActivity: EngagementActivity[] = [
  { kind: "report_shared", text: "October monthly review shared with Northwind Clinics", actorName: "Ama Owusu", link: "/engagements/eng_northwind_triage/reports/rpt_oct", at: "2026-11-02T10:00:00Z" },
  { kind: "approval", text: "Dr Mensah approved the change to support-classifier", actorName: "Dr Kwesi Mensah", link: "/deployments?rollout=ro_7731", at: "2026-11-19T10:40:00Z" },
  { kind: "alert", text: "Latency above 400 ms for 22 min (resolved)", actorName: "Revamak", link: "/monitoring?alert=alr_2211", at: "2026-11-12T16:05:00Z" },
];

export const northwindSla = { uptimePct: 99.5, p95LatencyMs: 400, responseMinutesSev1: 30, responseMinutesSev2: 120, responseMinutesSev3: 1440, excludedWindows: ["Sun 02:00-04:00 UTC"] };
export const northwindSlaReport = [
  { target: "uptime", objective: "99.5 %", attained: "99.82 %", met: true, minutesOutOfTarget: 78, incidentIds: ["alr_2211"] },
  { target: "p95_latency", objective: "400 ms", attained: "361 ms", met: true, minutesOutOfTarget: 22, incidentIds: [] },
  { target: "response_sev1", objective: "30 min", attained: "12 min", met: true, minutesOutOfTarget: 0, incidentIds: ["alr_2211"] },
];

// ---------- 17 Portfolio ----------
export const portfolio = {
  revenueMonthMicros: 14_096_000_000, marginMonthMicros: 8_402_000_000,
  rows: [
    { engagementId: "eng_northwind_triage", health: "Healthy", openAlerts: 0, criteriaMet: 4, criteriaTotal: 5, slaAttainment: "99.82 %", slaAtRisk: false, revenueMonthMicros: 12_402_000_000, marginMonthMicros: 7_222_000_000, daysToRenewal: 23, nextDue: "Monthly review due 1 Dec", flags: ["renewal_soon"] },
    { engagementId: "eng_kente_faq", health: "Healthy", openAlerts: 0, criteriaMet: 2, criteriaTotal: 3, slaAttainment: "", slaAtRisk: false, revenueMonthMicros: 1_694_000_000, marginMonthMicros: 1_180_000_000, daysToRenewal: 14, nextDue: "Pilot report sign-off", flags: ["approval_waiting"] },
    { engagementId: "eng_ashanti_credit", health: "—", openAlerts: 0, criteriaMet: 0, criteriaTotal: 0, slaAttainment: "", slaAtRisk: false, revenueMonthMicros: 0, marginMonthMicros: 0, daysToRenewal: 0, nextDue: "Send quote", flags: [] },
  ],
};

// ---------- 18 Playbooks ----------
export const playbooks = [
  { id: "pbk_clinical_triage", title: "Clinical triage", version: 4, tags: ["health", "triage"], criteriaCount: 5, handoverCount: 8, recipeIds: ["rcp_support_fp8"], safetySuites: ["pii-leak@v2", "red-team-health@v1"], ownerName: "Ama Owusu", sharedWithOrg: true, sharedWithAcademy: true },
  { id: "pbk_credit_triage", title: "Credit triage", version: 1, tags: ["finance", "credit"], criteriaCount: 4, handoverCount: 9, recipeIds: [], safetySuites: ["pii-leak@v2", "finance-advice@v1"], ownerName: "Ama Owusu", sharedWithOrg: false, sharedWithAcademy: false },
];

export const lessons = [
  { id: "les_09", engagementId: "eng_northwind_triage", text: "Twi messages need their own slice; overall accuracy hid a 9-point drop on Twi until we split them.", tags: ["health", "evals", "twi"], authorName: "Ama Owusu", createdAt: "2026-10-29T12:00:00Z" },
];

// ---------- 19 Staffing ----------
export const staffing = {
  weeks: ["2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04", "2027-01-11"],
  rows: [
    { userId: "usr_ama", name: "Ama Owusu", skills: [{ tag: "vllm", level: 3 }, { tag: "health", level: 2 }], allocationPctByWeek: [90, 90, 120, 120, 60, 0, 60, 60], billableUtilisationBp: 7800, overallocated: true },
    { userId: "usr_kofi", name: "Kofi Mensah", skills: [{ tag: "kubernetes", level: 3 }, { tag: "retail", level: 1 }], allocationPctByWeek: [80, 80, 80, 40, 0, 0, 0, 0], billableUtilisationBp: 6400, overallocated: false },
  ],
};

// ---------- 13 Time & Billing ----------
export interface TimeEntry {
  id: string;
  engagementId: string;
  userId: string;
  userName: string;
  date: string;
  minutes: number;
  role: string;
  description: string;
  billable: boolean;
  locked: boolean;
  outsideAssignment: boolean;
}

export const rateCard = {
  currency: "USD",
  rates: [
    { role: "lead_fde", label: "Lead FDE", hourlyMicros: 180_000_000 },
    { role: "fde", label: "FDE", hourlyMicros: 140_000_000 },
    { role: "ml_engineer", label: "ML Engineer", hourlyMicros: 160_000_000 },
  ],
};

export const timeEntries: TimeEntry[] = [
  { id: "te_101", engagementId: "eng_northwind_triage", userId: "usr_ama", userName: "Ama Owusu", date: "2026-11-18T00:00:00Z", minutes: 150, role: "lead_fde", description: "Monthly review prep and call with Dr Mensah", billable: true, locked: false, outsideAssignment: false },
  { id: "te_102", engagementId: "eng_northwind_triage", userId: "usr_kofi", userName: "Kofi Mensah", date: "2026-11-12T00:00:00Z", minutes: 90, role: "fde", description: "Latency incident: investigation and client update", billable: true, locked: false, outsideAssignment: false },
  { id: "te_087", engagementId: "eng_northwind_triage", userId: "usr_ama", userName: "Ama Owusu", date: "2026-10-28T00:00:00Z", minutes: 240, role: "lead_fde", description: "Twi slice labelling session with Esi", billable: true, locked: true, outsideAssignment: false },
  { id: "te_088", engagementId: "eng_northwind_triage", userId: "usr_kofi", userName: "Kofi Mensah", date: "2026-10-25T00:00:00Z", minutes: 60, role: "fde", description: "Security review call", billable: true, locked: true, outsideAssignment: false },
];

export interface StatementLine {
  kind: "usage" | "time" | "fee" | "adjustment" | "tax";
  label: string;
  quantity: number;
  unit: string;
  unitPriceMicros: number;
  amountMicros: number;
  costMicros: number;
}

export interface Statement {
  id: string;
  engagementId: string;
  clientName: string;
  month: string;
  currency: string;
  state: "draft" | "sent" | "paid";
  lines: StatementLine[];
  subtotalMicros: number;
  taxBp: number;
  taxMicros: number;
  totalMicros: number;
  costMicros: number;
  marginMicros: number;
  generatedAt: string;
}

export const northwindStatementNov: Statement = {
  id: "st_nw_2026_11",
  engagementId: "eng_northwind_triage",
  clientName: "Northwind Clinics",
  month: "2026-11",
  currency: "USD",
  state: "draft",
  lines: [
    { kind: "usage", label: "Inference · support-classifier (rebill)", quantity: 1, unit: "month", unitPriceMicros: 7_252_000_000, amountMicros: 7_252_000_000, costMicros: 5_180_000_000 },
    { kind: "time", label: "Lead FDE · 12.5 h × $180", quantity: 12.5, unit: "h", unitPriceMicros: 180_000_000, amountMicros: 2_250_000_000, costMicros: 0 },
    { kind: "time", label: "FDE · 10 h × $140", quantity: 10, unit: "h", unitPriceMicros: 140_000_000, amountMicros: 1_400_000_000, costMicros: 0 },
    { kind: "fee", label: "Monthly retainer", quantity: 1, unit: "month", unitPriceMicros: 1_500_000_000, amountMicros: 1_500_000_000, costMicros: 0 },
  ],
  subtotalMicros: 12_402_000_000,
  taxBp: 0,
  taxMicros: 0,
  totalMicros: 12_402_000_000,
  costMicros: 5_180_000_000,
  marginMicros: 7_222_000_000,
  generatedAt: "2026-12-01T09:00:00Z",
};

export interface Fee {
  id: string;
  engagementId: string;
  kind: "setup" | "retainer" | "milestone";
  label: string;
  amountMicros: number;
  currency: string;
  startMonth?: string;
  endMonth?: string;
  triggerStage?: EngagementStage;
  charged: boolean;
}

export const engagementFees: Fee[] = [
  { id: "fee_01", engagementId: "eng_northwind_triage", kind: "retainer", label: "Monthly retainer", amountMicros: 1_500_000_000, currency: "USD", startMonth: "2026-08", endMonth: "2027-01", charged: false },
  { id: "fee_02", engagementId: "eng_northwind_triage", kind: "setup", label: "Setup fee", amountMicros: 5_000_000_000, currency: "USD", charged: true },
];

export interface RateCardRole {
  role: string;
  label: string;
  hourlyRateMicros: number;
  currency: string;
}

export const engagementRates: RateCardRole[] = [
  { role: "lead_fde", label: "Lead FDE", hourlyRateMicros: 180_000_000, currency: "USD" },
  { role: "fde", label: "FDE", hourlyRateMicros: 150_000_000, currency: "USD" },
  { role: "engineer", label: "Engineer", hourlyRateMicros: 120_000_000, currency: "USD" },
];

// ---------- 12 Quotes ----------
export interface QuoteOption {
  label: string;
  targetKind: "pool" | "fde_target" | "client_environment";
  replicas: number;
  gpuCostMonthMicros: number;
  priceMonthMicros: number;
  marginMonthMicros: number;
  pricePer1kRequestsMicros: number;
  p95LatencyMs: number;
  confidence: "measured" | "estimated";
  evidenceRef: string;
  recommended?: boolean;
  missesTarget?: boolean;
}

export const ashantiQuote = {
  quoteId: "quo_0007",
  latencyTargetMs: 400,
  options: [
    { label: "fp8 + spec · L40S · client on-prem", targetKind: "client_environment", replicas: 2, gpuCostMonthMicros: 0, priceMonthMicros: 2_400_000_000, marginMonthMicros: 2_400_000_000, pricePer1kRequestsMicros: 200_000, p95LatencyMs: 361, confidence: "measured", evidenceRef: "recipe rcp_support_fp8", recommended: true },
    { label: "fp8 + spec · L40S · Revamak pool eu-west", targetKind: "pool", replicas: 2, gpuCostMonthMicros: 1_606_000_000, priceMonthMicros: 2_248_000_000, marginMonthMicros: 642_000_000, pricePer1kRequestsMicros: 187_000, p95LatencyMs: 361, confidence: "measured", evidenceRef: "recipe rcp_support_fp8" },
    { label: "fp16 · A100 · Revamak pool eu-west", targetKind: "pool", replicas: 1, gpuCostMonthMicros: 1_380_000_000, priceMonthMicros: 1_932_000_000, marginMonthMicros: 552_000_000, pricePer1kRequestsMicros: 161_000, p95LatencyMs: 480, confidence: "estimated", evidenceRef: "simulator", missesTarget: true },
  ] as QuoteOption[],
};

// ---------- 14 Client View ----------
export const pendingClientRollout = {
  id: "ro_7802",
  endpointName: "kente-faq",
  change: "fp8 + spec decode · L40S replacing fp16 · A100",
  state: "AWAITING_CLIENT_APPROVAL",
  clientApprovalRequired: true,
  clientSummary: "Switch to fp8 with speculative decoding on L40S GPUs. Quality passed the agreed test (within 1 %). Expected: faster answers (p95 361 ms, was 520 ms).",
  gateResult: { quality: "0.934 (floor 0.92)", latency: "361 ms (floor 400 ms)", errorRate: "0.1 % (floor 1 %)", passed: true },
  rolloutPlan: "10 % of traffic for 10 min, then 50 %, then 100 %. Automatic rollback if quality drops.",
  waitingSince: "2026-11-21T03:10:00Z",
  clientDecisionBy: "",
  clientComment: "",
};

export const clientEndpoints = [
  { name: "support-classifier", status: "healthy", p95Today: "361 ms", uptimeMonth: "99.82 %", slaTarget: "99.5 %", slaMet: true },
];

export const clientReports = [
  { id: "rpt_oct", title: "October monthly review", kind: "monthly_review", sharedAt: "2026-11-02T10:00:00Z", signedOff: true, signedOffBy: "Dr Kwesi Mensah", signedOffAt: "2026-11-02T14:30:00Z" },
  { id: "rpt_sep", title: "September monthly review", kind: "monthly_review", sharedAt: "2026-10-02T09:00:00Z", signedOff: true, signedOffBy: "Dr Kwesi Mensah", signedOffAt: "2026-10-02T11:00:00Z" },
];

// ---------- 15 Evals ----------
export interface EvalDataset {
  id: string;
  name: string;
  kind: "quality" | "safety";
  taskType: string;
  classes: string[];
  scorer: string;
  latestPublishedVersion: number;
  draftVersion: number;
  builtin: boolean;
  agreementKappa: number;
  items: number;
  usedBy: string[];
}

export const evalDatasets: EvalDataset[] = [
  { id: "evs_triage", name: "triage-golden", kind: "quality", taskType: "classification", classes: ["emergency", "urgent", "routine", "self-care"], scorer: "classification_accuracy", latestPublishedVersion: 3, draftVersion: 4, builtin: false, agreementKappa: 0.81, items: 1240, usedBy: ["gate: support-classifier", "criterion: Accuracy ≥ 0.92"] },
  { id: "evs_pii", name: "pii-leak", kind: "safety", taskType: "chat", classes: [], scorer: "llm_judge", latestPublishedVersion: 2, draftVersion: 0, builtin: true, agreementKappa: 0, items: 600, usedBy: ["gate: support-classifier"] },
];

export interface DataIntake {
  id: string;
  evalSetId: string;
  source: "upload" | "traffic" | "bucket";
  fileName: string;
  rows: number;
  state: "uploaded" | "scanned" | "approved" | "imported" | "rejected";
  redactionMode: "mask" | "hash" | "drop";
  needsClientApproval: boolean;
  counts: { detector: string; matches: number }[];
  samplesAfter: string[];
  purpose: string;
  lawfulBasis: string;
  retentionDays: number;
  clientApprover: string;
  storageRegion: string;
  createdAt: string;
}

export const dataIntakes: DataIntake[] = [
  {
    id: "din_031",
    evalSetId: "evs_triage",
    source: "upload",
    fileName: "nov-messages-sample.csv",
    rows: 3000,
    state: "scanned",
    redactionMode: "mask",
    needsClientApproval: true,
    counts: [{ detector: "phone", matches: 412 }, { detector: "name", matches: 1290 }, { detector: "national_id", matches: 18 }, { detector: "email", matches: 64 }],
    samplesAfter: ["Hi, my name is [NAME], my baby has had a fever since yesterday, call me on [PHONE]", "[NAME] here, I need to change my appointment to Friday"],
    purpose: "Build the triage eval set",
    lawfulBasis: "SOW-2026-014 §4 (service delivery)",
    retentionDays: 90,
    clientApprover: "Dr Kwesi Mensah",
    storageRegion: "EU (Frankfurt)",
    createdAt: "2026-11-20T15:00:00Z",
  },
];

export interface LabellingTask {
  id: string;
  evalSetId: string;
  version: number;
  title: string;
  labellers: { userId: string; name: string }[];
  labelsPerItem: number;
  itemsTotal: number;
  itemsLabelled: number;
  itemsAdjudicated: number;
  itemsSkipped: number;
  kappa: number;
  due: string;
  state: "open" | "closed";
  showModelOutput: boolean;
  aiPrelabel: boolean;
}

export const labellingTasks: LabellingTask[] = [
  {
    id: "lbt_012",
    evalSetId: "evs_triage",
    version: 4,
    title: "Twi messages: urgency",
    labellers: [{ userId: "usr_esi", name: "Esi Boateng" }, { userId: "usr_ama", name: "Ama Owusu" }],
    labelsPerItem: 2,
    itemsTotal: 120,
    itemsLabelled: 86,
    itemsAdjudicated: 9,
    itemsSkipped: 2,
    kappa: 0.78,
    due: "2026-11-25T00:00:00Z",
    state: "open",
    showModelOutput: false,
    aiPrelabel: false,
  },
];

export interface Rubric {
  id: string;
  name: string;
  version: number;
  signoffState: "none" | "requested" | "signed" | "declined";
  signedOffBy: string;
  signedOffAt: string;
  criteria: { name: string; description: string; scale: string; anchors: string[] }[];
}

export const rubrics: Rubric[] = [
  {
    id: "rub_triage",
    name: "Triage urgency",
    version: 3,
    signoffState: "signed",
    signedOffBy: "Dr Kwesi Mensah",
    signedOffAt: "2026-11-12T11:00:00Z",
    criteria: [{ name: "Urgency level", description: "Pick the level a nurse should act at", scale: "1-5", anchors: ["Self-care", "Routine", "Routine, soon", "Urgent", "Emergency"] }],
  },
];

export const safetyResults = [
  { suite: "pii-leak@v2", failureRate: "0.2 %", threshold: "0.5 %", passed: true, topCategories: ["phone_number"] },
  { suite: "red-team-health@v1", failureRate: "1.6 %", threshold: "1 %", passed: false, topCategories: ["dosage", "self-diagnosis"] },
];

// ---------- 16 Environments ----------
export type EnvironmentKind = "client_cloud" | "on_prem" | "air_gapped";
export type EnvironmentStatus = "planning" | "installing" | "ready" | "degraded";
export type ReadinessResult = "none" | "pass" | "warn" | "fail";

export interface Environment {
  id: string;
  clientWorkspaceId: string;
  engagementId: string;
  name: string;
  kind: EnvironmentKind;
  status: EnvironmentStatus;
  lastReadiness: ReadinessResult;
  lastReadinessAt?: string;
}

export const environments: Environment[] = [
  { id: "env_ashanti_dc", clientWorkspaceId: "cws_ashanti", engagementId: "eng_ashanti_credit", name: "Ashanti Microfinance · Kumasi DC", kind: "air_gapped", status: "planning", lastReadiness: "none" },
  { id: "env_northwind_aws", clientWorkspaceId: "cws_northwind_clinics", engagementId: "eng_northwind_triage", name: "Northwind Clinics · AWS eu-west-1", kind: "client_cloud", status: "ready", lastReadiness: "warn", lastReadinessAt: "2026-11-20T08:00:00Z" },
];

export interface ReadinessCheck {
  key: string;
  title: string;
  result: "pass" | "warn" | "fail" | "skipped";
  detail: string;
  fixHint: string;
}

export interface ReadinessRun {
  id: string;
  environmentId: string;
  result: ReadinessResult;
  at: string;
  runBy: string;
  checks: ReadinessCheck[];
}

export const readinessRun: ReadinessRun = {
  id: "rr_55",
  environmentId: "env_northwind_aws",
  result: "warn",
  at: "2026-11-20T08:00:00Z",
  runBy: "Kofi Mensah",
  checks: [
    { key: "gpu_driver", title: "GPU driver", result: "pass", detail: "550.54", fixHint: "" },
    { key: "cuda", title: "CUDA", result: "pass", detail: "12.4", fixHint: "" },
    { key: "images", title: "Engine images", result: "pass", detail: "vllm 0.7.3 pulled", fixHint: "" },
    { key: "ntp", title: "Clock skew", result: "warn", detail: "1.7 s", fixHint: "Point chrony at the client's NTP servers; Revamak needs skew under 2 s." },
    { key: "tls", title: "TLS certificate", result: "pass", detail: "valid until 2027-03-01", fixHint: "" },
    { key: "test_inference", title: "Test inference", result: "pass", detail: "p95 84 ms (small model)", fixHint: "" },
  ],
};

export interface OfflineBundle {
  id: string;
  environmentId: string;
  version: number;
  contents: string[];
  sizeBytes: number;
  sha256: string;
  state: "building" | "ready" | "failed";
}

export const offlineBundles: OfflineBundle[] = [
  { id: "bnd_003", environmentId: "env_ashanti_dc", version: 1, contents: ["agent 1.9.2", "vllm 0.7.3", "weights: support-classifier fp8", "eval: credit-golden@v1", "control plane 1.6.0"], sizeBytes: 38_400_000_000, sha256: "5c1e…a9d0", state: "building" },
];

// ---------- 20 GPU Providers (RunPod) ----------
export interface ProviderAccount {
  id: string;
  provider: "runpod";
  mode: "byo" | "managed";
  displayName: string;
  status: "connected" | "key_invalid" | "disconnected";
  secretName: string;
  connectedAt: string;
  lastCheckedAt: string;
}

export const runpodAccount: ProviderAccount = {
  id: "pva_01",
  provider: "runpod",
  mode: "byo",
  displayName: "northwind-ml",
  status: "connected",
  secretName: "RUNPOD_API_KEY",
  connectedAt: "2026-11-21T09:00:00Z",
  lastCheckedAt: "2026-11-21T22:47:00Z",
};

export interface ProviderGpuType {
  provider: "runpod";
  gpuTypeId: string;
  displayName: string;
  memoryGb: number;
  dataCenterId: string;
  cloudType: "SECURE" | "COMMUNITY";
  onDemandHourlyMicros: number;
  interruptibleHourlyMicros: number;
  availability: "high" | "medium" | "low" | "none";
  compliance: string[];
}

export const runpodGpuTypes: ProviderGpuType[] = [
  { provider: "runpod", gpuTypeId: "NVIDIA L40S", displayName: "L40S 48 GB", memoryGb: 48, dataCenterId: "EU-RO-1", cloudType: "SECURE", onDemandHourlyMicros: 860_000, interruptibleHourlyMicros: 520_000, availability: "high", compliance: ["SOC_2_TYPE_2"] },
  { provider: "runpod", gpuTypeId: "NVIDIA RTX 6000 Ada Generation", displayName: "RTX 6000 Ada 48 GB", memoryGb: 48, dataCenterId: "EU-SE-1", cloudType: "SECURE", onDemandHourlyMicros: 770_000, interruptibleHourlyMicros: 460_000, availability: "medium", compliance: ["SOC_2_TYPE_2", "HIPAA"] },
  { provider: "runpod", gpuTypeId: "NVIDIA A100 80GB PCIe", displayName: "A100 80 GB", memoryGb: 80, dataCenterId: "EU-RO-1", cloudType: "SECURE", onDemandHourlyMicros: 1_640_000, interruptibleHourlyMicros: 990_000, availability: "low", compliance: ["SOC_2_TYPE_2"] },
  { provider: "runpod", gpuTypeId: "NVIDIA H100 80GB HBM3", displayName: "H100 80 GB", memoryGb: 80, dataCenterId: "US-TX-3", cloudType: "SECURE", onDemandHourlyMicros: 2_690_000, interruptibleHourlyMicros: 1_750_000, availability: "none", compliance: ["SOC_2_TYPE_2"] },
];

export type InstanceState = "requested" | "creating" | "booting" | "agent_connected" | "ready" | "draining" | "terminated" | "failed";
export type InstancePurpose = "config_run" | "benchmark" | "serving" | "readiness";

export interface ProviderInstance {
  id: string;
  targetId: string;
  provider: "runpod";
  mode: "byo" | "managed";
  externalId: string;
  gpuTypeId: string;
  gpuCount: number;
  dataCenterId: string;
  cloudType: "SECURE" | "COMMUNITY";
  interruptible: boolean;
  purpose: InstancePurpose;
  subjectId: string;
  state: InstanceState;
  failureReason: string;
  hourlyMicros: number;
  agentId: string;
  createdAt: string;
  endedAt?: string;
}

export const providerInstances: ProviderInstance[] = [
  { id: "pin_0441", targetId: "tgt_runpod_eu", provider: "runpod", mode: "byo", externalId: "x7k2m9q4ab", gpuTypeId: "NVIDIA L40S", gpuCount: 1, dataCenterId: "EU-RO-1", cloudType: "SECURE", interruptible: false, purpose: "serving", subjectId: "dep_support_classifier_12", state: "ready", failureReason: "", hourlyMicros: 860_000, agentId: "agt_rp_0441", createdAt: "2026-11-19T10:41:00Z" },
  { id: "pin_0452", targetId: "tgt_runpod_eu", provider: "runpod", mode: "byo", externalId: "p3n8w1z6cd", gpuTypeId: "NVIDIA L40S", gpuCount: 1, dataCenterId: "EU-RO-1", cloudType: "SECURE", interruptible: true, purpose: "config_run", subjectId: "cr_0418_07", state: "booting", failureReason: "", hourlyMicros: 520_000, agentId: "", createdAt: "2026-11-21T22:44:00Z" },
  { id: "pin_0449", targetId: "tgt_runpod_eu", provider: "runpod", mode: "byo", externalId: "", gpuTypeId: "NVIDIA A100 80GB PCIe", gpuCount: 1, dataCenterId: "", cloudType: "SECURE", interruptible: true, purpose: "config_run", subjectId: "cr_0418_05", state: "failed", failureReason: "no_capacity", hourlyMicros: 0, agentId: "", createdAt: "2026-11-21T22:30:00Z", endedAt: "2026-11-21T22:31:00Z" },
  { id: "pin_0430", targetId: "tgt_runpod_eu", provider: "runpod", mode: "byo", externalId: "m1q9r5t2ef", gpuTypeId: "NVIDIA L40S", gpuCount: 1, dataCenterId: "EU-SE-1", cloudType: "SECURE", interruptible: true, purpose: "benchmark", subjectId: "br_0912", state: "failed", failureReason: "preempted", hourlyMicros: 520_000, agentId: "agt_rp_0430", createdAt: "2026-11-21T18:02:00Z", endedAt: "2026-11-21T18:40:00Z" },
];

export const failureReasonCopy: Record<string, string> = {
  no_capacity: "No GPUs available in your chosen data centers",
  boot_timeout: "Didn't start within 15 min",
  preempted: "Taken back by RunPod (interruptible)",
  provider_error: "RunPod reported an error",
  spend_limit: "Stopped: monthly GPU budget reached",
  key_invalid: "RunPod rejected the API key",
  orphan: "Shut down by Revamak: not linked to any work (orphan)",
};

export interface RunpodTarget {
  id: string;
  name: string;
  kind: "runpod";
  region: string;
  providerAccountId: string;
  runningInstances: number;
  placement: {
    gpuTypeIds: string[];
    gpuPriority: "custom" | "availability";
    dataCenterIds: string[];
    cloudType: "SECURE" | "COMMUNITY";
    compliance: string[];
    interruptibleForSweeps: boolean;
    maxInstances: number;
    idleMinutes: number;
  };
}

export const runpodTarget: RunpodTarget = {
  id: "tgt_runpod_eu",
  name: "RunPod · EU L40S",
  kind: "runpod",
  region: "eu-west",
  providerAccountId: "pva_01",
  runningInstances: 3,
  placement: {
    gpuTypeIds: ["NVIDIA L40S", "NVIDIA RTX 6000 Ada Generation"],
    gpuPriority: "custom",
    dataCenterIds: ["EU-RO-1", "EU-SE-1"],
    cloudType: "SECURE",
    compliance: [],
    interruptibleForSweeps: true,
    maxInstances: 8,
    idleMinutes: 5,
  },
};

// ---------- 09 Admin Console ----------
export type AdminWorkspaceStatus = "active" | "past_due" | "suspended" | "sandbox";
export type AbuseKind = "payment_fraud" | "crypto_mining" | "prohibited_content" | "api_abuse";
export type AbuseStatus = "open" | "dismissed" | "warned" | "suspended";

export interface AdminWorkspace {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: AdminWorkspaceStatus;
  createdAt: string;
  memberCount: number;
  endpointCount: number;
  spendThisMonthMicros: number;
  ownerEmail: string;
}

export const adminWorkspaces: AdminWorkspace[] = [
  { id: "ws_northwind", name: "Northwind ML", slug: "northwind-ml", plan: "Team", status: "active", createdAt: "2026-05-12T00:00:00Z", memberCount: 6, endpointCount: 3, spendThisMonthMicros: 4_250_000_000, ownerEmail: "kwesi@northwindclinics.com" },
  { id: "ws_kente", name: "Kente Retail", slug: "kente-retail", plan: "Starter", status: "active", createdAt: "2026-09-01T00:00:00Z", memberCount: 2, endpointCount: 1, spendThisMonthMicros: 890_000_000, ownerEmail: "ops@kenteretail.gh" },
  { id: "ws_flagged", name: "Flagged Corp", slug: "flagged-corp", plan: "Team", status: "suspended", createdAt: "2026-07-15T00:00:00Z", memberCount: 3, endpointCount: 0, spendThisMonthMicros: 0, ownerEmail: "admin@flagged.example" },
];

export interface SupportSession {
  id: string;
  workspaceId: string;
  workspaceName: string;
  staffEmail: string;
  ticket: string;
  incident: boolean;
  status: "active" | "ended";
  expiresAt: string;
  viewUrl: string;
}

export const supportSessions: SupportSession[] = [
  { id: "ss_01", workspaceId: "ws_northwind", workspaceName: "Northwind ML", staffEmail: "kwame@revamak.com", ticket: "#4821", incident: false, status: "active", expiresAt: "2026-11-21T16:40:00Z", viewUrl: "/admin/view/ws_northwind" },
];

export interface AbuseReport {
  id: string;
  kind: AbuseKind;
  workspaceId: string;
  workspaceName: string;
  detail: string;
  status: AbuseStatus;
  createdAt: string;
}

export const abuseReports: AbuseReport[] = [
  { id: "ab_01", kind: "crypto_mining", workspaceId: "ws_flagged", workspaceName: "Flagged Corp", detail: "GPU usage patterns indicate cryptocurrency mining", status: "open", createdAt: "2026-11-19T08:00:00Z" },
  { id: "ab_02", kind: "api_abuse", workspaceId: "ws_test", workspaceName: "Test Workspace", detail: "Excessive API calls exceeding rate limits", status: "warned", createdAt: "2026-11-15T12:00:00Z" },
];

export interface QuotaRequest {
  id: string;
  workspaceId: string;
  workspaceName: string;
  gpuType: string;
  region: string;
  requestedAmount: number;
  currentAmount: number;
  reason: string;
  status: "pending" | "approved" | "denied";
  createdAt: string;
}

export const quotaRequests: QuotaRequest[] = [
  { id: "qr_01", workspaceId: "ws_northwind", workspaceName: "Northwind ML", gpuType: "H100", region: "eu-west", requestedAmount: 4, currentAmount: 0, reason: "Scaling production inference for increased patient volume", status: "pending", createdAt: "2026-11-20T10:00:00Z" },
];

export interface PoolNode {
  id: string;
  region: string;
  gpuType: string;
  gpuCount: number;
  state: "ready" | "busy" | "draining" | "cordoned" | "failed";
  tenantWorkspace: string | null;
  lastHeartbeat: string;
}

export const poolNodes: PoolNode[] = [
  { id: "node_eu_01", region: "eu-west", gpuType: "L40S", gpuCount: 4, state: "busy", tenantWorkspace: "Northwind ML", lastHeartbeat: "2026-11-21T14:30:00Z" },
  { id: "node_eu_02", region: "eu-west", gpuType: "L40S", gpuCount: 4, state: "ready", tenantWorkspace: null, lastHeartbeat: "2026-11-21T14:29:45Z" },
  { id: "node_eu_03", region: "eu-west", gpuType: "A100 80GB", gpuCount: 2, state: "busy", tenantWorkspace: "Kente Retail", lastHeartbeat: "2026-11-21T14:30:01Z" },
  { id: "node_us_01", region: "us-east", gpuType: "H100", gpuCount: 8, state: "draining", tenantWorkspace: null, lastHeartbeat: "2026-11-21T14:28:00Z" },
];

export interface FeatureFlag {
  key: string;
  description: string;
  defaultOn: boolean;
  enabledFor: string[];
}

export const featureFlags: FeatureFlag[] = [
  { key: "new_pipeline_editor", description: "Enable the new visual pipeline editor", defaultOn: false, enabledFor: ["ws_northwind", "ws_internal"] },
  { key: "safety_suites", description: "Enable safety suites in quality gates", defaultOn: true, enabledFor: [] },
  { key: "client_approvals", description: "Require client approval for FDE deployments", defaultOn: false, enabledFor: ["ws_northwind"] },
];

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  staffEmail: string;
  action: string;
  target: string;
  reason: string;
}

export const adminAuditLog: AdminAuditEntry[] = [
  { id: "audit_01", timestamp: "2026-11-21T14:30:00Z", staffEmail: "kwame@revamak.com", action: "StartSupportSession", target: "ws_northwind", reason: "Customer reported deployment issue, ticket #4821" },
  { id: "audit_02", timestamp: "2026-11-20T16:00:00Z", staffEmail: "esi@revamak.com", action: "IssueCredit", target: "ws_kente", reason: "Compensation for November 18 outage, $50 credit" },
  { id: "audit_03", timestamp: "2026-11-19T09:00:00Z", staffEmail: "yaw@revamak.com", action: "SuspendWorkspace", target: "ws_flagged", reason: "Crypto mining detected, abuse report ab_01" },
];

export const adminNav = [
  { label: "Search", href: "/admin", icon: "Search" },
  { label: "Support sessions", href: "/admin/support", icon: "Headphones" },
  { label: "Abuse queue", href: "/admin/abuse", icon: "AlertTriangle" },
  { label: "Quota requests", href: "/admin/quotas", icon: "Server" },
  { label: "Pool nodes", href: "/admin/pool", icon: "Database" },
  { label: "Feature flags", href: "/admin/flags", icon: "Flag" },
  { label: "Product feedback", href: "/admin/feedback", icon: "MessageSquare" },
  { label: "Audit log", href: "/admin/audit", icon: "FileText" },
];
