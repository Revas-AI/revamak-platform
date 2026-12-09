"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, BookOpen, Lightbulb, GraduationCap, Wrench, Code, ArrowRight, Search, Clock, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button, ListRow, ListRowGroup, EmptyState } from "@/components/ui";
import { useShowEmpty } from "@/components/dev";
import { guideCategories, guides, featuredGuides, academyTracks, type GuideCategory } from "@/lib/mock";

const categoryIcons: Record<GuideCategory, React.ElementType> = {
  "getting-started": Lightbulb,
  "concepts": BookOpen,
  "tutorials": Code,
  "guides": Wrench,
  "reference": FileText,
  "academy": GraduationCap,
};

const levelColors = {
  beginner: "healthy",
  intermediate: "neutral",
  advanced: "alert",
} as const;

export default function GuidesPage() {
  const isEmpty = useShowEmpty();
  const [selectedCategory, setSelectedCategory] = useState<GuideCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGuides = guides.filter((guide) => {
    const matchesCategory = selectedCategory === "all" || guide.category === selectedCategory;
    const matchesSearch = guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featured = guides.filter((g) => featuredGuides.includes(g.id));

  if (isEmpty) {
    return (
      <AppShell
        section="LEARN"
        title="Guides"
        action={{ label: "Open docs", icon: ExternalLink }}
      >
        <Card className="min-h-[60vh] flex items-center justify-center">
          <EmptyState
            icon={FileText}
            title="Documentation coming soon"
            description="Guides, tutorials, and reference documentation will help you get the most out of Revamak."
            action={{
              label: "Join the beta",
              icon: ArrowRight,
            }}
          />
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      section="LEARN"
      title="Guides"
      action={{ label: "Open full docs", icon: ExternalLink }}
    >
      <div className="space-y-6">
        {/* Hero section */}
        <Card className="bg-night text-on-night">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-heading-section text-on-night mb-1">
                Learn Revamak
              </h2>
              <p className="text-body text-on-night-muted">
                Guides, tutorials, and reference documentation to help you make every token cheaper.
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/guides/quickstart">
                <Button variant="ember" icon={ArrowRight}>
                  Quickstart
                </Button>
              </Link>
              <Link href="/guides/academy">
                <Button variant="secondary" className="bg-night-panel text-on-night border-night-line hover:bg-night-line">
                  FDE Academy
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Search and filters */}
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex items-center w-full md:w-[320px] h-9 px-3 bg-card border border-line rounded-sm">
            <Search size={16} className="text-muted mr-2 flex-shrink-0" strokeWidth={1.75} />
            <input
              type="text"
              placeholder="Search guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-body text-ink placeholder:text-muted outline-none"
            />
          </div>

          {/* Category filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 md:flex-wrap">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-sm text-body-small font-medium whitespace-nowrap transition-colors ${
                selectedCategory === "all"
                  ? "bg-ember text-white"
                  : "bg-card border border-line text-ink hover:bg-panel"
              }`}
            >
              All
            </button>
            {guideCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-sm text-body-small font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-ember text-white"
                    : "bg-card border border-line text-ink hover:bg-panel"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Featured guides - only show when viewing all */}
        {selectedCategory === "all" && !searchQuery && (
          <div>
            <SectionHeader
              title="Featured"
              subtitle="Start here"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
              {featured.map((guide) => {
                const Icon = categoryIcons[guide.category];
                return (
                  <Link key={guide.id} href={guide.href}>
                    <Card className="h-full hover:border-ink transition-colors cursor-pointer">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-ember-tint rounded-sm">
                          <Icon size={20} className="text-ember" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-body-strong text-ink truncate">{guide.title}</h3>
                          <p className="text-body-small text-muted line-clamp-2 mt-1">
                            {guide.description}
                          </p>
                          {guide.time && (
                            <div className="flex items-center gap-1 mt-2 text-body-small text-muted">
                              <Clock size={12} />
                              <span>{guide.time}</span>
                              {guide.level && (
                                <>
                                  <span className="mx-1">·</span>
                                  <Badge tone={levelColors[guide.level]}>{guide.level}</Badge>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Category cards - only show when viewing all */}
        {selectedCategory === "all" && !searchQuery && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {guideCategories.map((cat) => {
              const Icon = categoryIcons[cat.id];
              const catGuides = guides.filter((g) => g.category === cat.id);
              return (
                <Card key={cat.id} className="hover:border-ink transition-colors">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="p-2 bg-panel rounded-sm">
                      <Icon size={20} className="text-ink" />
                    </div>
                    <div>
                      <h3 className="text-body-strong text-ink">{cat.label}</h3>
                      <p className="text-body-small text-muted">{cat.description}</p>
                    </div>
                  </div>
                  <ListRowGroup>
                    {catGuides.slice(0, 4).map((guide) => (
                      <Link key={guide.id} href={guide.href}>
                        <ListRow
                          title={guide.title}
                          meta={guide.time || ""}
                          trailing={
                            guide.level ? (
                              <Badge tone={levelColors[guide.level]}>{guide.level}</Badge>
                            ) : undefined
                          }
                        />
                      </Link>
                    ))}
                  </ListRowGroup>
                  {catGuides.length > 4 && (
                    <button
                      onClick={() => setSelectedCategory(cat.id)}
                      className="text-body-small text-ember-text hover:underline mt-3"
                    >
                      View all {catGuides.length} guides
                    </button>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* Filtered list view */}
        {(selectedCategory !== "all" || searchQuery) && (
          <Card>
            <SectionHeader
              title={selectedCategory === "all" ? "Search results" : guideCategories.find((c) => c.id === selectedCategory)?.label || ""}
              subtitle={`${filteredGuides.length} guide${filteredGuides.length !== 1 ? "s" : ""}`}
            />

            {filteredGuides.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-body text-muted">No guides found matching your search.</p>
                <button
                  onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}
                  className="text-body-small text-ember-text hover:underline mt-2"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                {/* Grid for desktop */}
                <div className="hidden md:grid md:grid-cols-2 gap-4">
                  {filteredGuides.map((guide) => {
                    const Icon = categoryIcons[guide.category];
                    return (
                      <Link key={guide.id} href={guide.href}>
                        <div className="p-4 bg-panel rounded-sm hover:bg-card border border-transparent hover:border-line transition-colors cursor-pointer">
                          <div className="flex items-start gap-3">
                            <Icon size={18} className="text-muted mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <h3 className="text-body-strong text-ink">{guide.title}</h3>
                              <p className="text-body-small text-muted line-clamp-2 mt-1">
                                {guide.description}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                {guide.time && (
                                  <span className="text-body-small text-muted flex items-center gap-1">
                                    <Clock size={12} />
                                    {guide.time}
                                  </span>
                                )}
                                {guide.level && (
                                  <Badge tone={levelColors[guide.level]}>{guide.level}</Badge>
                                )}
                              </div>
                            </div>
                            <ArrowRight size={16} className="text-muted" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* List for mobile */}
                <div className="md:hidden">
                  <ListRowGroup>
                    {filteredGuides.map((guide) => (
                      <Link key={guide.id} href={guide.href}>
                        <ListRow
                          title={guide.title}
                          meta={[guide.time, guide.level].filter(Boolean).join(" · ")}
                          trailing={<ArrowRight size={16} className="text-muted" />}
                        />
                      </Link>
                    ))}
                  </ListRowGroup>
                </div>
              </>
            )}
          </Card>
        )}

        {/* Academy CTA */}
        {selectedCategory === "all" && !searchQuery && (
          <Card className="bg-ember-tint border-ember">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-ember rounded-sm">
                    <GraduationCap size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-heading-section text-ink">FDE Academy</h3>
                    <p className="text-body text-muted mt-1">
                      Train as a forward deployed engineer with Revas Tech. 6 modules, hands-on labs, and certification.
                    </p>
                  </div>
                </div>
                <Link href="/guides/academy">
                  <Button variant="ember" icon={ArrowRight}>
                    Start learning
                  </Button>
                </Link>
              </div>
              {/* Track chips */}
              <div className="flex flex-wrap gap-2 pl-11 md:pl-14">
                {academyTracks.map((track) => (
                  <Link key={track.id} href={`/guides/academy?track=${track.id}`}>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-card border border-line rounded-sm text-body-small text-ink hover:border-ink transition-colors">
                      {track.label}
                      <span className="text-muted">·</span>
                      <span className="text-muted">Weeks {track.weeks}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
