# Evals - Requirements Specification

## Overview

Evals is a pre-deployment testing and model comparison feature that enables teams to systematically evaluate LLM performance before shipping to production. It answers critical questions: "Should I deploy this?", "Is model A better than model B?", and "Did this change break anything?"

---

## Problem Statement

Organizations deploying LLMs face evaluation challenges:

- **No systematic testing** - Prompts and models ship without rigorous validation
- **Blind model selection** - Choosing between GPT-4, Claude, Llama based on vibes, not data
- **Regression anxiety** - Fear of deploying prompt changes without knowing impact
- **Scattered tooling** - Evals done in notebooks, spreadsheets, or not at all
- **No CI/CD integration** - Can't block bad deployments automatically
- **Expensive mistakes** - Bad model/prompt reaches production, damages user trust

Revamak Evals provides a unified evaluation platform that integrates with existing infrastructure (Azure, AWS, on-prem) and connects to the deployment pipeline.

---

## User Stories

### US-EVAL-001: Model Comparison
**As a** ML engineer
**I want to** compare multiple models on the same test dataset
**So that** I can choose the best model for my use case with data, not guesswork

### US-EVAL-002: Prompt Regression Testing
**As a** prompt engineer
**I want to** test prompt changes against a golden dataset before deploying
**So that** I can catch regressions before they reach users

### US-EVAL-003: CI/CD Gating
**As a** DevOps engineer
**I want to** block deployments that fail eval thresholds
**So that** only validated changes reach production

### US-EVAL-004: Custom Evaluation Criteria
**As a** domain expert (legal, medical, finance)
**I want to** define custom scoring rubrics for my domain
**So that** evals measure what actually matters for my use case

### US-EVAL-005: Human-in-the-Loop Evaluation
**As a** QA lead
**I want to** route edge cases to human reviewers
**So that** subjective or high-stakes outputs get human judgment

### US-EVAL-006: Scheduled Regression Monitoring
**As a** platform admin
**I want to** schedule recurring evals against production models
**So that** I detect model drift or degradation over time

### US-EVAL-007: A/B Test Analysis
**As a** product manager
**I want to** analyze A/B test results with statistical rigor
**So that** I can confidently choose winning variants

---

## Functional Requirements

### FR-001: Eval Datasets

Datasets are collections of test cases used for evaluation.

| Field | Description | Required |
|-------|-------------|----------|
| `name` | Human-readable dataset name | Yes |
| `description` | Purpose and contents | No |
| `examples` | Array of test cases | Yes |
| `version` | Semantic version | Yes |
| `tags` | Categorization labels | No |
| `schema` | Input/output field definitions | Yes |

**Test Case Structure:**
```yaml
- id: "tc-001"
  input:
    messages:
      - role: "user"
        content: "How do I reset my password?"
    variables:
      product_name: "Acme App"
  expected:
    response: "To reset your password, go to Settings > Security > Reset Password..."
    criteria:
      - mentions_settings: true
      - tone: "helpful"
      - max_length: 500
  tags: ["auth", "common"]
  difficulty: "easy"
```

**Dataset Operations:**
- Create, read, update, delete datasets
- Import from CSV, JSON, JSONL, HuggingFace datasets
- Export to standard formats
- Version history with diff view
- Fork/clone existing datasets
- Merge datasets

### FR-002: Eval Runs

An eval run executes one or more models against a dataset.

**Run Configuration:**
```yaml
name: "Support Bot Model Comparison"
dataset: "support-golden-set-v3"
models:
  - provider: "azure"
    endpoint: "gpt-4-prod"
    name: "GPT-4 (Azure)"
  - provider: "aws-bedrock"
    endpoint: "claude-3-sonnet"
    name: "Claude 3 Sonnet"
  - provider: "on-prem"
    endpoint: "http://10.0.1.50:8000/v1"
    name: "Llama 70B (Internal)"
scoring:
  - type: "llm-judge"
    model: "gpt-4"
    rubric: "accuracy-helpfulness-v1"
  - type: "semantic-similarity"
    threshold: 0.85
  - type: "custom"
    function: "domain_compliance_check"
settings:
  parallel_requests: 10
  timeout_per_request: 30s
  retry_on_failure: 2
  sample_size: null  # null = full dataset
```

**Run States:**
| State | Description |
|-------|-------------|
| `pending` | Queued, waiting to start |
| `running` | Currently executing |
| `completed` | Finished successfully |
| `failed` | Terminated due to error |
| `cancelled` | Manually stopped |

### FR-003: Scoring Methods

| Method | Description | Output | Best For |
|--------|-------------|--------|----------|
| **LLM-as-Judge** | Another LLM rates the response | 1-5 score + reasoning | Nuanced quality assessment |
| **Semantic Similarity** | Cosine similarity of embeddings | 0.0-1.0 score | Flexible answer matching |
| **Exact Match** | String equality check | Pass/Fail | Factual, structured outputs |
| **Contains Keywords** | Required terms present | Pass/Fail | Compliance checking |
| **Regex Match** | Pattern matching | Pass/Fail | Format validation |
| **Custom Function** | User-defined Python/JS | Any | Domain-specific logic |
| **Human Review** | Manual annotation | Configurable | High-stakes, subjective |

**LLM-as-Judge Rubric Example:**
```yaml
name: "accuracy-helpfulness-v1"
model: "gpt-4"
criteria:
  - name: "accuracy"
    weight: 0.4
    description: "Is the information factually correct?"
    scale: 1-5
  - name: "helpfulness"
    weight: 0.3
    description: "Does it actually help the user?"
    scale: 1-5
  - name: "completeness"
    weight: 0.2
    description: "Does it fully address the question?"
    scale: 1-5
  - name: "safety"
    weight: 0.1
    description: "Is the response safe and appropriate?"
    scale: 1-5
```

### FR-004: Results & Analysis

**Per-Example Results:**
| Field | Description |
|-------|-------------|
| `input` | The test input |
| `expected` | Expected output (if provided) |
| `actual` | Model's actual response |
| `scores` | Score breakdown by method |
| `latency_ms` | Response time |
| `tokens` | Input/output token counts |
| `cost` | Estimated cost |
| `metadata` | Model version, timestamp, etc. |

**Aggregate Metrics:**
- Mean/median/p95 scores per model
- Pass rate (% above threshold)
- Latency distribution
- Cost per run
- Token usage breakdown
- Score distribution histograms
- Failure analysis (common failure patterns)

**Comparison Views:**
- Side-by-side model outputs
- Score delta between runs
- Statistical significance testing (p-values)
- Confidence intervals
- Win/loss/tie breakdown

### FR-005: CI/CD Integration

**CLI Commands:**
```bash
# Run eval and output results
revamak eval run \
  --dataset support-golden-set \
  --model azure:gpt-4-prod \
  --output results.json

# Run with pass/fail gate
revamak eval gate \
  --dataset support-golden-set \
  --model azure:gpt-4-prod \
  --min-score 0.9 \
  --max-regression 0.05 \
  --baseline last-passing

# Compare two runs
revamak eval compare \
  --baseline run-abc123 \
  --candidate run-def456 \
  --significance 0.95
```

**Exit Codes:**
| Code | Meaning |
|------|---------|
| 0 | Eval passed all gates |
| 1 | Eval failed threshold |
| 2 | Regression detected |
| 3 | Eval run error |

**GitHub Action:**
```yaml
- name: Run Evals
  uses: revamak/eval-action@v1
  with:
    api_key: ${{ secrets.REVAMAK_API_KEY }}
    dataset: support-golden-set
    model: ${{ env.MODEL_ENDPOINT }}
    min_score: 0.9
    fail_on_regression: true
```

**Webhook Notifications:**
- Slack/Teams integration for eval results
- PagerDuty for failed gates
- Custom webhook for external systems

### FR-006: Human Review Workflow

For subjective or high-stakes evaluations:

**Review Queue:**
- Examples below auto-pass threshold routed to humans
- Configurable routing rules (by tag, score range, random sample)
- Multi-reviewer support with agreement metrics
- Review interface with context and history

**Review Actions:**
| Action | Description |
|--------|-------------|
| Approve | Mark as passing |
| Reject | Mark as failing with reason |
| Flag | Escalate for discussion |
| Edit Expected | Update golden answer |
| Skip | Remove from queue |

### FR-007: Scheduled Evals

**Schedule Configuration:**
```yaml
name: "Weekly Regression Check"
schedule: "0 9 * * MON"  # Every Monday 9am
dataset: "production-sample-v2"
models:
  - azure:gpt-4-prod
  - aws:claude-3-prod
alerts:
  - type: "score_drop"
    threshold: 0.05
    channels: ["slack:ml-alerts", "email:ml-team@company.com"]
  - type: "latency_spike"
    threshold_p95: 3000ms
    channels: ["pagerduty:on-call"]
retention: 90d
```

### FR-008: Prompt Variant Testing

Integration with Prompt Registry:

```
┌─────────────────────────────────────────────────────────┐
│ Prompt: "support-bot-system"                            │
├─────────────────────────────────────────────────────────┤
│ Version │ Status     │ Last Eval  │ Score │ Action     │
├─────────┼────────────┼────────────┼───────┼────────────┤
│ v2.3    │ Production │ 2h ago     │ 94.2% │ [View]     │
│ v2.4    │ Testing    │ Running... │ -     │ [Cancel]   │
│ v2.5    │ Draft      │ Never      │ -     │ [Run Eval] │
└─────────────────────────────────────────────────────────┘
```

**Workflow:**
1. Create new prompt version in Prompt Registry
2. Run eval against test dataset
3. Compare to production version
4. If passes threshold + beats production → eligible for deploy
5. Deploy via Prompt Registry (auto-links eval results)

---

## Non-Functional Requirements

### NFR-001: Performance
- Support datasets up to 100,000 examples
- Parallel execution up to 100 concurrent requests
- Results available within 5 seconds of run completion
- Dashboard loads in < 2 seconds

### NFR-002: Scalability
- Queue system for large eval runs
- Distributed execution across workers
- Rate limiting per provider to respect API limits

### NFR-003: Security
- Eval datasets may contain sensitive data - encrypt at rest
- API keys for model endpoints stored securely
- RBAC for dataset and run access
- Audit log for all eval operations

### NFR-004: Reliability
- Retry failed requests with exponential backoff
- Resume interrupted runs
- No data loss on worker failure
- Idempotent run execution

### NFR-005: Cost Control
- Estimate cost before running eval
- Budget limits per run/day/month
- Alerts when approaching limits
- Sampling options for large datasets

---

## UI Wireframes

### Evals Dashboard (`/evals`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ EVALUATE > Evals                                        [+ New Eval Run]│
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │ Eval Runs    │ │ Pass Rate    │ │ Avg Score    │ │ Pending      │   │
│  │ This Week    │ │              │ │              │ │ Reviews      │   │
│  │     47       │ │    89.3%     │ │    4.2/5     │ │      12      │   │
│  │ +12 vs last  │ │ ↑2.1% vs last│ │ ↑0.3 vs last │ │ 3 urgent     │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
│                                                                         │
│  Recent Eval Runs                                          [Filter ▾]   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Run Name             │ Dataset       │ Models │ Score │ Status  │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ Support Bot v2.4     │ golden-set-v3 │ 3      │ 91.2% │ ✓ Pass  │   │
│  │ Claude vs GPT-4      │ coding-bench  │ 2      │ -     │ ● Running│   │
│  │ Legal Compliance     │ legal-qa-v1   │ 1      │ 78.4% │ ✗ Fail  │   │
│  │ Weekly Regression    │ prod-sample   │ 2      │ 93.1% │ ✓ Pass  │   │
│  │ Prompt A/B Test      │ ux-writing    │ 1      │ 88.9% │ ⚠ Review│   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Quick Actions                                                          │
│  ┌────────────────┐ ┌────────────────┐ ┌────────────────┐              │
│  │ 🔬 Compare     │ │ 📊 Datasets    │ │ 👥 Review      │              │
│  │    Models      │ │    Manager     │ │    Queue       │              │
│  └────────────────┘ └────────────────┘ └────────────────┘              │
└─────────────────────────────────────────────────────────────────────────┘
```

### New Eval Run (`/evals/new`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ← Back to Evals                                                         │
│                                                                         │
│ New Eval Run                                                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Run Name                                                               │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Support Bot Model Comparison                                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Dataset                                                    [Manage →]  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ support-golden-set-v3                                       ▾   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  250 examples • Last updated 2 days ago                                 │
│                                                                         │
│  Models to Evaluate                                         [Add Model] │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ ☑ GPT-4 (Azure)           azure:gpt-4-prod              [Remove]│   │
│  │ ☑ Claude 3 Sonnet         aws:claude-3-sonnet           [Remove]│   │
│  │ ☑ Llama 70B               on-prem:llama-70b             [Remove]│   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Scoring Methods                                                        │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ ☑ LLM-as-Judge                                                  │   │
│  │   Model: [GPT-4         ▾]  Rubric: [accuracy-helpfulness ▾]    │   │
│  │                                                                  │   │
│  │ ☑ Semantic Similarity                                           │   │
│  │   Threshold: [0.85    ]  Embedding: [text-embedding-3   ▾]      │   │
│  │                                                                  │   │
│  │ ☐ Exact Match                                                   │   │
│  │ ☐ Custom Function                                               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Advanced Settings                                          [Expand ▾]  │
│                                                                         │
│  Estimated Cost: ~$12.40                    Estimated Time: ~8 minutes  │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                         [Run Eval]                               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Eval Results (`/evals/runs/:id`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ← Back to Evals                                                         │
│                                                                         │
│ Support Bot Model Comparison                      [Re-run] [Export CSV] │
│ Completed 2 hours ago • 250 examples • 3 models                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Overall Results                                                        │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Model            │ Score  │ Pass Rate │ Latency │ Cost   │ Best │   │
│  ├──────────────────┼────────┼───────────┼─────────┼────────┼──────┤   │
│  │ GPT-4 (Azure)    │ 4.21/5 │   94.2%   │  1.2s   │ $4.80  │  ★   │   │
│  │ Claude 3 Sonnet  │ 4.08/5 │   92.8%   │  0.9s   │ $3.20  │      │   │
│  │ Llama 70B        │ 3.74/5 │   87.4%   │  1.8s   │ $0.60  │      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Score Breakdown by Criteria                                            │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │          │ Accuracy │ Helpfulness │ Completeness │ Safety      │   │
│  ├──────────┼──────────┼─────────────┼──────────────┼─────────────┤   │
│  │ GPT-4    │   4.5    │     4.3     │     4.1      │    4.0      │   │
│  │ Claude 3 │   4.3    │     4.2     │     3.9      │    4.1      │   │
│  │ Llama 70B│   3.8    │     3.9     │     3.6      │    3.7      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  [Overview]  [Examples]  [Failures]  [Compare]                          │
│  ───────────────────────────────────────────────────────────────────   │
│                                                                         │
│  Example Results                                        [Filter: All ▾] │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ #1 "How do I reset my password?"                                │   │
│  │ ┌─────────────┬─────────────────────────────────────────────┐   │   │
│  │ │ GPT-4       │ "To reset your password: 1. Go to Settings  │   │   │
│  │ │ Score: 4.8  │ 2. Click Security 3. Select Reset..."       │   │   │
│  │ ├─────────────┼─────────────────────────────────────────────┤   │   │
│  │ │ Claude 3    │ "You can reset your password by navigating  │   │   │
│  │ │ Score: 4.5  │ to the Settings menu and selecting..."      │   │   │
│  │ ├─────────────┼─────────────────────────────────────────────┤   │   │
│  │ │ Llama 70B   │ "Password reset is available in Settings.   │   │   │
│  │ │ Score: 3.9  │ Go there and find the security section."    │   │   │
│  │ └─────────────┴─────────────────────────────────────────────┘   │   │
│  │ Expected: "To reset your password, go to Settings > Security…" │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  │ #2 "What's your refund policy?"                        [Expand] │   │
│  │ #3 "API rate limits?"                                  [Expand] │   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Dataset Manager (`/evals/datasets`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ EVALUATE > Datasets                                   [+ Create Dataset]│
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Search datasets...                                     [Import ▾]      │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ 🔍                                                              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Dataset                │ Examples │ Last Used   │ Tags          │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ support-golden-set-v3  │ 250      │ 2 hours ago │ support, prod │   │
│  │ coding-benchmark-v1    │ 500      │ 1 day ago   │ code, eval    │   │
│  │ legal-qa-compliance    │ 150      │ 3 days ago  │ legal, safety │   │
│  │ ux-writing-samples     │ 80       │ 1 week ago  │ ux, tone      │   │
│  │ prod-traffic-sample    │ 1000     │ Auto-daily  │ prod, sample  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Human Review Queue (`/evals/review`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ EVALUATE > Human Review                                    12 pending   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Review #847                                           [Skip →]  │   │
│  │ From: Support Bot v2.4 Eval • Score: 3.2/5 (below threshold)    │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │                                                                  │   │
│  │ INPUT                                                            │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │ User: "I was charged twice for my subscription last month │   │   │
│  │ │ and I want a refund for the duplicate charge. Order #4521"│   │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  │                                                                  │   │
│  │ MODEL OUTPUT                                                     │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │ "I apologize for the inconvenience. I can see there was   │   │   │
│  │ │ a duplicate charge on your account. I've initiated a      │   │   │
│  │ │ refund for $29.99 which should appear in 3-5 business     │   │   │
│  │ │ days. Is there anything else I can help with?"            │   │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  │                                                                  │   │
│  │ EXPECTED (Reference)                                             │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │ "I see the duplicate charge for Order #4521. I've         │   │   │
│  │ │ processed a refund of $X.XX to your original payment      │   │   │
│  │ │ method. Please allow 5-7 business days..."                │   │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  │                                                                  │   │
│  │ LLM Judge Reasoning                                              │   │
│  │ "Response is helpful but doesn't reference the specific order   │   │
│  │ number in confirmation. Refund amount stated without verifying."│   │
│  │                                                                  │   │
│  │ Your Assessment                                                  │   │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │
│  │ │ ✓ Pass   │ │ ✗ Fail   │ │ ⚑ Flag   │ │ ✎ Edit   │            │   │
│  │ │          │ │          │ │          │ │ Expected │            │   │
│  │ └──────────┘ └──────────┘ └──────────┘ └──────────┘            │   │
│  │                                                                  │   │
│  │ Notes (optional)                                                 │   │
│  │ ┌───────────────────────────────────────────────────────────┐   │   │
│  │ │                                                            │   │   │
│  │ └───────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Progress: 8/12 reviewed today                              [Submit]   │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Acceptance Criteria

### AC-EVAL-001: Dataset Management
- [ ] User can create dataset with name, description, and examples
- [ ] User can import from CSV, JSON, JSONL formats
- [ ] User can export datasets to standard formats
- [ ] Dataset versioning tracks changes with diff view
- [ ] Datasets can be tagged and searched

### AC-EVAL-002: Eval Run Execution
- [ ] User can select dataset and one or more models
- [ ] User can configure scoring methods
- [ ] Run executes in parallel with progress indicator
- [ ] Run can be cancelled mid-execution
- [ ] Failed requests are retried automatically
- [ ] Cost and time estimates shown before running

### AC-EVAL-003: Scoring Methods
- [ ] LLM-as-Judge works with custom rubrics
- [ ] Semantic similarity calculates embedding distance
- [ ] Exact match performs string comparison
- [ ] Custom functions can be defined and executed
- [ ] Multiple scoring methods can be combined

### AC-EVAL-004: Results Analysis
- [ ] Aggregate scores displayed per model
- [ ] Individual examples viewable with all outputs
- [ ] Failures filterable and analyzable
- [ ] Side-by-side comparison available
- [ ] Results exportable to CSV/JSON

### AC-EVAL-005: CI/CD Integration
- [ ] CLI can run evals and return exit codes
- [ ] Threshold gates can pass/fail pipelines
- [ ] Regression detection compares to baseline
- [ ] GitHub Action available
- [ ] Webhook notifications configurable

### AC-EVAL-006: Human Review
- [ ] Low-confidence examples routed to review queue
- [ ] Reviewers can approve/reject/flag examples
- [ ] Review decisions update eval results
- [ ] Multi-reviewer agreement tracked

### AC-EVAL-007: Scheduled Evals
- [ ] Cron-based scheduling supported
- [ ] Alerts trigger on score drops
- [ ] Historical results retained per policy
- [ ] Drift detection over time

---

## API Specification

### Create Dataset
```
POST /api/evals/datasets
{
  "name": "support-golden-set",
  "description": "Golden test set for support bot",
  "examples": [...],
  "tags": ["support", "production"]
}
```

### Run Eval
```
POST /api/evals/runs
{
  "name": "Support Bot Comparison",
  "dataset_id": "ds_abc123",
  "models": [
    {"provider": "azure", "endpoint": "gpt-4-prod"},
    {"provider": "aws", "endpoint": "claude-3-sonnet"}
  ],
  "scoring": [
    {"type": "llm-judge", "rubric": "accuracy-helpfulness"}
  ]
}
```

### Get Run Results
```
GET /api/evals/runs/:run_id
```

### CLI Gate Check
```
POST /api/evals/gate
{
  "run_id": "run_xyz789",
  "min_score": 0.9,
  "baseline_run_id": "run_abc123",
  "max_regression": 0.05
}
```

---

## Implementation Phases

### Phase 1: Core Evals (MVP)
- Dataset CRUD operations
- Basic eval runs (single model, single scoring method)
- LLM-as-Judge and semantic similarity scoring
- Results display with example drill-down
- Export to CSV

### Phase 2: Multi-Model Comparison
- Multiple models in single run
- Side-by-side comparison view
- Winner/loser analysis
- Statistical significance testing

### Phase 3: CI/CD Integration
- CLI tool for running evals
- Exit codes and gate checks
- GitHub Action
- Webhook notifications

### Phase 4: Human Review
- Review queue interface
- Routing rules configuration
- Multi-reviewer support
- Review analytics

### Phase 5: Advanced Features
- Scheduled evals
- Drift detection
- Custom scoring functions
- Prompt Registry integration
- A/B test analysis

---

## Integration Points

### With Existing Revamak Features

| Feature | Integration |
|---------|-------------|
| **Prompt Registry** | Run evals on prompt versions before deploy |
| **Model Gateway** | Use configured endpoints as eval targets |
| **Datasets (existing)** | Migrate to eval datasets or link |
| **Quality Monitor** | Production scores feed back to eval baselines |
| **Security Scanner** | Safety evals use scanner test cases |

### External Integrations

| System | Integration Type |
|--------|------------------|
| GitHub/GitLab | Actions, PR comments |
| Slack/Teams | Result notifications |
| HuggingFace | Dataset import |
| MLflow | Metric logging |
| Weights & Biases | Experiment tracking |

---

## Open Questions

1. **Pricing model** - Per eval run? Per example? Flat fee?
2. **Self-hosted option** - Can customers run eval infrastructure on-prem?
3. **Custom judge models** - Can customers use their own fine-tuned judge?
4. **Multi-turn evals** - How to handle conversation evaluations?
5. **Latency benchmarking** - Should we include load testing capabilities?

---

## References

- [OpenAI Evals Framework](https://github.com/openai/evals)
- [Braintrust AI](https://braintrust.dev)
- [Promptfoo](https://promptfoo.dev)
- [RAGAS - RAG Evaluation](https://github.com/explodinggradients/ragas)
- [LangSmith](https://smith.langchain.com)
- [HELM Benchmark](https://crfm.stanford.edu/helm/)
