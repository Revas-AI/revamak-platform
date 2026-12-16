"use client";

import { useState } from "react";
import { Terminal, Play, Save, RotateCcw, Copy, Check, Plus, Trash2, Settings, ChevronDown, Sparkles, Clock, DollarSign, Zap } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Button, Modal, ModalFooter } from "@/components/ui";
import { playgroundModels, savedTests, prompts, type PlaygroundModel, type SavedTest } from "@/lib/mock";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

type Variable = {
  name: string;
  value: string;
};

type ComparisonResult = {
  model: string;
  output: string;
  latency: number;
  tokens: { input: number; output: number };
  cost: number;
};

export default function PlaygroundPage() {
  const [selectedModel, setSelectedModel] = useState<PlaygroundModel>(playgroundModels[0]);
  const [compareModel, setCompareModel] = useState<PlaygroundModel | null>(null);
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful assistant that classifies support tickets into categories.");
  const [userInput, setUserInput] = useState("My order hasn't arrived and it's been 2 weeks. I need a refund.");
  const [variables, setVariables] = useState<Variable[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSaveTest, setShowSaveTest] = useState(false);
  const [showLoadTest, setShowLoadTest] = useState(false);
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([]);
  const [copied, setCopied] = useState(false);

  // Settings
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [topP, setTopP] = useState(1.0);

  const handleRun = () => {
    setIsRunning(true);

    // Simulate API response
    setTimeout(() => {
      const mockResponse = `Based on the ticket content, I classify this as:

**Category:** Shipping / Delivery
**Urgency:** High
**Confidence:** 94%

**Reasoning:** The customer mentions:
1. Order not arrived (shipping issue)
2. 2 weeks delay (significant)
3. Requesting refund (escalation needed)

**Recommended Action:** Route to shipping team with priority flag.`;

      setMessages([
        { role: "system", content: systemPrompt },
        { role: "user", content: userInput },
        { role: "assistant", content: mockResponse }
      ]);

      if (compareModel) {
        const results: ComparisonResult[] = [
          {
            model: selectedModel.name,
            output: mockResponse,
            latency: 234 + Math.random() * 100,
            tokens: { input: 156, output: 89 },
            cost: (156 * selectedModel.inputCost + 89 * selectedModel.outputCost) / 1000000
          },
          {
            model: compareModel.name,
            output: `Classification Result:
- Category: Shipping
- Priority: High
- Suggested Action: Escalate to fulfillment team

The customer is experiencing a delivery delay exceeding 14 days and has explicitly requested a refund, indicating frustration.`,
            latency: 189 + Math.random() * 100,
            tokens: { input: 156, output: 72 },
            cost: (156 * compareModel.inputCost + 72 * compareModel.outputCost) / 1000000
          }
        ];
        setComparisonResults(results);
      } else {
        setComparisonResults([]);
      }

      setIsRunning(false);
    }, 1500);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddVariable = () => {
    setVariables([...variables, { name: "", value: "" }]);
  };

  const handleRemoveVariable = (index: number) => {
    setVariables(variables.filter((_, i) => i !== index));
  };

  const handleLoadTest = (test: SavedTest) => {
    setUserInput(test.prompt);
    setVariables(Object.entries(test.variables).map(([name, value]) => ({ name, value })));
    setShowLoadTest(false);
  };

  const handleLoadPrompt = (promptId: string) => {
    const prompt = prompts.find(p => p.id === promptId);
    if (prompt) {
      const currentVersion = prompt.versions.find(v => v.version === prompt.currentVersion);
      if (currentVersion) {
        setSystemPrompt(currentVersion.content);
      }
    }
  };

  const lastAssistantMessage = messages.find(m => m.role === "assistant")?.content;

  return (
    <AppShell
      section="OPTIMIZE"
      title="Playground"
      action={{ label: "Save test", icon: Save, onClick: () => setShowSaveTest(true) }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel - Input */}
        <div className="space-y-4">
          {/* Model Selection */}
          <Card>
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-label-mono text-muted">MODEL</p>
                <Button variant="secondary" size="small" icon={Settings} onClick={() => setShowSettings(true)}>
                  Settings
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-body-small text-muted block mb-1">Primary</label>
                  <select
                    value={selectedModel.id}
                    onChange={(e) => setSelectedModel(playgroundModels.find(m => m.id === e.target.value)!)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    {playgroundModels.map(model => (
                      <option key={model.id} value={model.id}>{model.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-body-small text-muted block mb-1">Compare with</label>
                  <select
                    value={compareModel?.id || ""}
                    onChange={(e) => setCompareModel(e.target.value ? playgroundModels.find(m => m.id === e.target.value)! : null)}
                    className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                  >
                    <option value="">None</option>
                    {playgroundModels.filter(m => m.id !== selectedModel.id).map(model => (
                      <option key={model.id} value={model.id}>{model.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-4 mt-3 text-body-small text-muted">
                <span>{selectedModel.provider}</span>
                <span>{(selectedModel.contextWindow / 1000).toFixed(0)}K context</span>
                <span>${selectedModel.inputCost}/${selectedModel.outputCost} per 1M tokens</span>
              </div>
            </div>
          </Card>

          {/* Load from prompt registry */}
          <Card>
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-label-mono text-muted">LOAD FROM PROMPT REGISTRY</p>
              </div>
              <select
                onChange={(e) => handleLoadPrompt(e.target.value)}
                className="w-full h-10 px-3 bg-card border border-line rounded-sm text-body text-ink"
                defaultValue=""
              >
                <option value="">Select a prompt...</option>
                {prompts.map(prompt => (
                  <option key={prompt.id} value={prompt.id}>{prompt.name} ({prompt.currentVersion})</option>
                ))}
              </select>
            </div>
          </Card>

          {/* System Prompt */}
          <Card>
            <div className="p-4">
              <p className="text-label-mono text-muted mb-3">SYSTEM PROMPT</p>
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Enter system prompt..."
                className="w-full h-32 px-3 py-2 bg-panel border border-line rounded-sm text-body text-ink resize-none font-mono text-sm"
              />
            </div>
          </Card>

          {/* Variables */}
          <Card>
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-label-mono text-muted">VARIABLES</p>
                <Button variant="secondary" size="small" icon={Plus} onClick={handleAddVariable}>
                  Add
                </Button>
              </div>
              {variables.length === 0 ? (
                <p className="text-body-small text-muted">No variables. Use {"{{variable}}"} syntax in your prompt.</p>
              ) : (
                <div className="space-y-2">
                  {variables.map((v, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        value={v.name}
                        onChange={(e) => {
                          const newVars = [...variables];
                          newVars[i].name = e.target.value;
                          setVariables(newVars);
                        }}
                        placeholder="name"
                        className="w-32 h-9 px-2 bg-panel border border-line rounded-sm text-body text-ink font-mono text-sm"
                      />
                      <input
                        value={v.value}
                        onChange={(e) => {
                          const newVars = [...variables];
                          newVars[i].value = e.target.value;
                          setVariables(newVars);
                        }}
                        placeholder="value"
                        className="flex-1 h-9 px-2 bg-panel border border-line rounded-sm text-body text-ink"
                      />
                      <Button variant="secondary" size="small" onClick={() => handleRemoveVariable(i)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* User Input */}
          <Card>
            <div className="p-4">
              <p className="text-label-mono text-muted mb-3">USER INPUT</p>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Enter user message..."
                className="w-full h-24 px-3 py-2 bg-panel border border-line rounded-sm text-body text-ink resize-none"
              />
              <div className="flex gap-3 mt-4">
                <Button variant="primary" icon={Play} onClick={handleRun} disabled={isRunning}>
                  {isRunning ? "Running..." : "Run"}
                </Button>
                <Button variant="secondary" icon={RotateCcw} onClick={() => setMessages([])}>
                  Clear
                </Button>
                <Button variant="secondary" onClick={() => setShowLoadTest(true)}>
                  Load test
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Panel - Output */}
        <div className="space-y-4">
          {comparisonResults.length > 0 ? (
            /* Comparison View */
            comparisonResults.map((result, i) => (
              <Card key={i}>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className={i === 0 ? "text-ember" : "text-blue-500"} />
                      <p className="text-body-strong text-ink">{result.model}</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="small"
                      icon={copied ? Check : Copy}
                      onClick={() => handleCopy(result.output)}
                    >
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  </div>

                  <div className="p-4 bg-panel rounded-sm mb-4">
                    <pre className="text-body text-ink whitespace-pre-wrap font-mono text-sm">{result.output}</pre>
                  </div>

                  <div className="flex gap-6 text-body-small">
                    <div className="flex items-center gap-1 text-muted">
                      <Clock size={14} />
                      <span>{result.latency.toFixed(0)}ms</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted">
                      <Zap size={14} />
                      <span>{result.tokens.input} in / {result.tokens.output} out</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted">
                      <DollarSign size={14} />
                      <span>${result.cost.toFixed(5)}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            /* Single Output View */
            <Card className="h-full">
              <div className="p-4 h-full flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-label-mono text-muted">OUTPUT</p>
                  {lastAssistantMessage && (
                    <Button
                      variant="secondary"
                      size="small"
                      icon={copied ? Check : Copy}
                      onClick={() => handleCopy(lastAssistantMessage)}
                    >
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  )}
                </div>

                {messages.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <Terminal size={48} className="mx-auto text-muted mb-3" />
                      <p className="text-body text-muted">Run your prompt to see output</p>
                      <p className="text-body-small text-muted mt-1">Configure your model and prompt, then click Run</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 space-y-4 overflow-auto">
                    {messages.map((msg, i) => (
                      <div key={i} className={`p-3 rounded-sm ${
                        msg.role === "system" ? "bg-panel border border-line" :
                        msg.role === "user" ? "bg-panel" :
                        "bg-healthy/10 border border-healthy/20"
                      }`}>
                        <p className="text-label-mono text-muted mb-2">{msg.role.toUpperCase()}</p>
                        <pre className="text-body text-ink whitespace-pre-wrap font-mono text-sm">{msg.content}</pre>
                      </div>
                    ))}
                  </div>
                )}

                {lastAssistantMessage && (
                  <div className="flex gap-6 mt-4 pt-4 border-t border-line text-body-small">
                    <div className="flex items-center gap-1 text-muted">
                      <Clock size={14} />
                      <span>234ms</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted">
                      <Zap size={14} />
                      <span>156 in / 89 out tokens</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted">
                      <DollarSign size={14} />
                      <span>${((156 * selectedModel.inputCost + 89 * selectedModel.outputCost) / 1000000).toFixed(5)}</span>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Settings Modal */}
      <Modal open={showSettings} onClose={() => setShowSettings(false)} title="Model Settings">
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-body text-ink">Temperature</label>
              <span className="text-body-small text-muted">{temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-body-small text-muted mt-1">Controls randomness. Lower = more focused, higher = more creative.</p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-body text-ink">Max Tokens</label>
              <span className="text-body-small text-muted">{maxTokens}</span>
            </div>
            <input
              type="range"
              min="1"
              max="4096"
              step="1"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value))}
              className="w-full"
            />
            <p className="text-body-small text-muted mt-1">Maximum number of tokens to generate.</p>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-body text-ink">Top P</label>
              <span className="text-body-small text-muted">{topP}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={topP}
              onChange={(e) => setTopP(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-body-small text-muted mt-1">Nucleus sampling threshold.</p>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowSettings(false)}>
          <Button variant="primary" onClick={() => setShowSettings(false)}>Apply</Button>
        </ModalFooter>
      </Modal>

      {/* Save Test Modal */}
      <Modal open={showSaveTest} onClose={() => setShowSaveTest(false)} title="Save Test Case">
        <div className="space-y-4">
          <div>
            <label className="text-body-small text-muted block mb-2">Test name</label>
            <input
              type="text"
              placeholder="e.g., Support classification - shipping"
              className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink"
            />
          </div>
          <div>
            <label className="text-body-small text-muted block mb-2">Expected output (optional)</label>
            <textarea
              placeholder="What output should this test produce?"
              className="w-full h-20 px-3 py-2 bg-card border border-line rounded-sm text-body text-ink resize-none"
            />
          </div>
          <div className="p-3 bg-panel rounded-sm">
            <p className="text-body-small text-muted mb-2">This will save:</p>
            <ul className="text-body-small text-ink space-y-1">
              <li>- System prompt</li>
              <li>- User input</li>
              <li>- {variables.length} variable(s)</li>
              <li>- Model: {selectedModel.name}</li>
            </ul>
          </div>
        </div>
        <ModalFooter onCancel={() => setShowSaveTest(false)}>
          <Button variant="primary" icon={Save} onClick={() => setShowSaveTest(false)}>Save test</Button>
        </ModalFooter>
      </Modal>

      {/* Load Test Modal */}
      <Modal open={showLoadTest} onClose={() => setShowLoadTest(false)} title="Load Test Case">
        <div className="space-y-2">
          {savedTests.map(test => (
            <div
              key={test.id}
              onClick={() => handleLoadTest(test)}
              className="p-4 border border-line rounded-sm hover:bg-panel cursor-pointer transition-colors"
            >
              <p className="text-body-strong text-ink">{test.name}</p>
              <p className="text-body-small text-muted mt-1 truncate">{test.prompt}</p>
              <div className="flex gap-4 mt-2 text-body-small text-muted">
                <span>{Object.keys(test.variables).length} variables</span>
                <span>{test.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
        <ModalFooter onCancel={() => setShowLoadTest(false)}>
          <Button variant="secondary" onClick={() => setShowLoadTest(false)}>Cancel</Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
