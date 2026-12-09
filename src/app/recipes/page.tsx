"use client";

import { useState } from "react";
import { Plus, ArrowRight, Search, Copy, BookOpen, Check } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, StatGrid, Badge, Button, ListRow, ListRowGroup, CodeBlock, EmptyState, Modal, ModalFooter, ModalStepper } from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { recipeStats, recipeFilters, recipes, recipeDetail, sweepResults } from "@/lib/mock";

export default function RecipesPage() {
  const isEmpty = useShowEmpty();
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [selectedRecipe, setSelectedRecipe] = useState(recipes[0]);
  const [searchQuery, setSearchQuery] = useState("");

  // New Recipe modal state
  const [showNewRecipe, setShowNewRecipe] = useState(false);
  const [newRecipeStep, setNewRecipeStep] = useState(1);
  const [selectedConfig, setSelectedConfig] = useState<string | null>(null);
  const [recipeName, setRecipeName] = useState("");
  const [recipeDescription, setRecipeDescription] = useState("");

  const passedConfigs = sweepResults.filter(r => r.status.tone === "healthy" || r.status.tone === "promoted");

  const handleNewRecipe = () => {
    setShowNewRecipe(true);
    setNewRecipeStep(1);
    setSelectedConfig(null);
    setRecipeName("");
    setRecipeDescription("");
  };

  const handleCloseModal = () => {
    setShowNewRecipe(false);
  };

  const handleNextStep = () => {
    if (newRecipeStep < 3) {
      setNewRecipeStep(newRecipeStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (newRecipeStep > 1) {
      setNewRecipeStep(newRecipeStep - 1);
    }
  };

  const handleSaveRecipe = () => {
    // In a real app, this would save to the API
    console.log("Saving recipe:", { selectedConfig, recipeName, recipeDescription });
    setShowNewRecipe(false);
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesFilter = selectedFilter === "All" || recipe.tags.includes(selectedFilter);
    const matchesSearch = recipe.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (isEmpty) {
    return (
      <AppShell
        section="OPTIMIZE"
        title="Recipes"
        action={{ label: "New recipe", icon: Plus, onClick: handleNewRecipe }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={BookOpen}
            title="No recipes yet"
            description="Recipes are versioned, proven configs that you can apply to any endpoint. Promote a winning config from a sweep to create your first recipe."
            action={{
              label: "Go to Sweeps",
              icon: ArrowRight,
            }}
            secondaryAction={{
              label: "Import a recipe",
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="OPTIMIZE"
      title="Recipes"
      action={{ label: "New recipe", icon: Plus, onClick: handleNewRecipe }}
    >
      <div className="space-y-6">
        {/* Stats */}
        <StatGrid stats={recipeStats} />

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex items-center w-full md:w-[280px] h-9 px-3 bg-card border border-line rounded-sm">
            <Search size={16} className="text-muted mr-2 flex-shrink-0" strokeWidth={1.75} />
            <input
              type="text"
              placeholder="Search recipes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-body text-ink placeholder:text-muted outline-none"
            />
          </div>

          {/* Filter chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 md:flex-wrap">
            {recipeFilters.map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-3 py-1.5 rounded-sm text-body-small font-medium whitespace-nowrap transition-colors ${
                  selectedFilter === filter
                    ? "bg-ember text-white"
                    : "bg-card border border-line text-ink hover:bg-panel"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Grid + Detail */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-4 xl:gap-6">
          {/* Recipe grid/list */}
          <div className="space-y-4">
            {/* Grid for desktop/tablet */}
            <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-2 gap-4">
              {filteredRecipes.map((recipe) => (
                <Card
                  key={recipe.id}
                  className={`cursor-pointer transition-all ${
                    selectedRecipe.id === recipe.id ? "ring-2 ring-ember" : ""
                  }`}
                >
                  <div onClick={() => setSelectedRecipe(recipe)}>
                    <p className="text-body-strong text-ink">{recipe.name}</p>
                    <p className="text-body-small text-muted">from {recipe.from}</p>
                    <div className="flex flex-wrap gap-1.5 my-3">
                      {recipe.tags.slice(0, 4).map((tag) => (
                        <Badge key={tag} tone="neutral">{tag}</Badge>
                      ))}
                    </div>
                    <p className="text-body-strong text-ember-text">{recipe.evidence}</p>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
                      <span className="text-body-small text-muted">{recipe.usage}</span>
                      <Button
                        variant={selectedRecipe.id === recipe.id ? "ember" : "secondary"}
                        className="h-8 text-sm"
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* List for phone */}
            <div className="md:hidden">
              <Card>
                <ListRowGroup>
                  {filteredRecipes.map((recipe) => (
                    <ListRow
                      key={recipe.id}
                      title={recipe.name}
                      meta={recipe.evidence.replace(" per 1M", "")}
                      trailing={<Badge tone="neutral">{recipe.version}</Badge>}
                      onClick={() => setSelectedRecipe(recipe)}
                      selected={selectedRecipe.id === recipe.id}
                    />
                  ))}
                </ListRowGroup>
              </Card>
            </div>
          </div>

          {/* Detail panel - hidden on phone */}
          <Card className="hidden md:flex sticky top-24 h-fit">
            <SectionHeader
              title={selectedRecipe.name}
              subtitle={`from ${selectedRecipe.from} · promoted ${recipeDetail.promoted}`}
              trailing={<Badge tone="promoted">{selectedRecipe.version}</Badge>}
            />

            {/* Spec */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-label-mono text-muted">SPEC</span>
                <button className="text-body-small text-ember-text hover:underline flex items-center gap-1">
                  <Copy size={12} /> Copy
                </button>
              </div>
              <CodeBlock code={recipeDetail.spec} />
            </div>

            {/* Version history */}
            <div>
              <span className="text-label-mono text-muted block mb-2">VERSION HISTORY</span>
              <ListRowGroup>
                {recipeDetail.history.map((h) => (
                  <ListRow
                    key={h.version}
                    title={`${h.version}: ${h.change}`}
                    meta={`Promoted by ${h.by} · ${h.date}`}
                    trailing={
                      h.current ? (
                        <Badge tone="promoted">Current</Badge>
                      ) : (
                        <span className="text-body-strong text-muted">{h.saving}</span>
                      )
                    }
                  />
                ))}
              </ListRowGroup>
            </div>

            {/* Applied to */}
            <div>
              <span className="text-label-mono text-muted block mb-2">APPLIED TO</span>
              <div className="flex flex-wrap gap-2">
                {recipeDetail.appliedTo.map((target) => (
                  <Badge key={target} tone="healthy">{target}</Badge>
                ))}
              </div>
            </div>

            {/* Apply to */}
            <div>
              <span className="text-label-mono text-muted block mb-2">APPLY TO</span>
              <div className="flex items-center justify-between bg-panel rounded-sm px-3 py-2">
                <span className="text-body text-ink">{recipeDetail.applyTarget}</span>
                <button className="text-body-small text-ember-text hover:underline">Change</button>
              </div>
              <p className="text-body-small text-muted mt-2">
                Re-runs the quality gate (max 1% drop) on {recipeDetail.applyTarget.split(" · ")[0]} before anything ships.
              </p>
            </div>

            <Button variant="ember" icon={ArrowRight} fullWidth>
              Apply recipe
            </Button>
          </Card>
        </div>
      </div>

      {/* New Recipe Modal */}
      <Modal
        open={showNewRecipe}
        onClose={handleCloseModal}
        title={
          newRecipeStep === 1
            ? "Select a config"
            : newRecipeStep === 2
            ? "Name your recipe"
            : "Add evidence"
        }
        step={{ current: newRecipeStep, total: 3 }}
      >
        <ModalStepper steps={3} current={newRecipeStep} />

        {/* Step 1: Select Config */}
        {newRecipeStep === 1 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Choose a config that passed the quality gate. Only gate-passed configs can become recipes.
            </p>
            <div className="space-y-2">
              {passedConfigs.map((config) => (
                <button
                  key={config.config}
                  onClick={() => setSelectedConfig(config.config)}
                  className={`w-full p-4 rounded-sm border text-left transition-all ${
                    selectedConfig === config.config
                      ? "border-ember bg-ember-tint"
                      : "border-line bg-card hover:bg-panel"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-body-strong text-ink">{config.config}</p>
                      <p className="text-body-small text-muted">
                        ${config.cost.toFixed(2)} per 1M · {config.p95}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={config.status.tone}>{config.status.label}</Badge>
                      {selectedConfig === config.config && (
                        <div className="w-5 h-5 rounded-full bg-ember flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Name */}
        {newRecipeStep === 2 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Give your recipe a name that describes what it does. Good names include the quantization, engine, or GPU type.
            </p>
            <div>
              <label className="text-body-small text-muted block mb-1">Recipe name</label>
              <input
                type="text"
                value={recipeName}
                onChange={(e) => setRecipeName(e.target.value)}
                placeholder="e.g., fp8 + spec decode · L40S"
                className="w-full h-11 px-3 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted"
              />
            </div>
            <div>
              <label className="text-body-small text-muted block mb-1">Description (optional)</label>
              <textarea
                value={recipeDescription}
                onChange={(e) => setRecipeDescription(e.target.value)}
                placeholder="What makes this config special?"
                rows={3}
                className="w-full px-3 py-2 bg-card border border-line rounded-sm text-body text-ink placeholder:text-muted resize-none"
              />
            </div>
          </div>
        )}

        {/* Step 3: Evidence */}
        {newRecipeStep === 3 && (
          <div className="space-y-4">
            <p className="text-body text-muted">
              Recipes include evidence from the sweep that created them. This helps your team trust the config.
            </p>
            <Card className="bg-panel">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Config</span>
                  <span className="text-body-strong text-ink">{selectedConfig}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Cost saving</span>
                  <span className="text-body-strong text-ember-text">$0.90 → $0.33 per 1M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Quality</span>
                  <span className="text-body-strong text-ink">99.2% of baseline</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-body-small text-muted">Sweep</span>
                  <span className="text-body text-muted">support-classifier · Nov 16</span>
                </div>
              </div>
            </Card>
            <div className="p-3 bg-healthy-tint border border-healthy/20 rounded-sm">
              <p className="text-body text-healthy">
                This recipe will be saved as <strong>{recipeName || "Untitled"} v1</strong> and can be applied to any compatible endpoint.
              </p>
            </div>
          </div>
        )}

        <ModalFooter onCancel={handleCloseModal}>
          {newRecipeStep > 1 && (
            <Button variant="secondary" onClick={handlePrevStep}>
              Back
            </Button>
          )}
          {newRecipeStep < 3 ? (
            <Button
              variant="primary"
              onClick={handleNextStep}
              disabled={newRecipeStep === 1 && !selectedConfig}
            >
              Continue
            </Button>
          ) : (
            <Button
              variant="ember"
              onClick={handleSaveRecipe}
              disabled={!recipeName}
            >
              Save recipe
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
