"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Play,
  Clock,
  BookOpen,
  CheckCircle2,
  Cpu,
  Server,
  Cloud,
  Layout
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { Card, SectionHeader, Badge, Button } from "@/components/ui";
import {
  academyTracks,
  academyResources,
  academyModules,
  type AcademyTrack
} from "@/lib/mock";

const trackIcons: Record<AcademyTrack, React.ElementType> = {
  ai: Cpu,
  backend: Server,
  cloud: Cloud,
  frontend: Layout,
};

const trackColors: Record<AcademyTrack, "healthy" | "alert" | "neutral" | "promoted"> = {
  ai: "promoted",
  backend: "healthy",
  cloud: "neutral",
  frontend: "alert",
};

const typeColors = {
  "Video": "neutral",
  "Playlist": "healthy",
  "Full course": "promoted",
} as const;

export function AcademyPageClient() {
  const searchParams = useSearchParams();
  const trackParam = searchParams.get("track") as AcademyTrack | null;

  const [selectedTrack, setSelectedTrack] = useState<AcademyTrack | "all">("all");
  const [expandedWeek, setExpandedWeek] = useState<string | null>(null);

  // Set track from URL param on mount
  useEffect(() => {
    if (trackParam && academyTracks.some(t => t.id === trackParam)) {
      setSelectedTrack(trackParam);
    }
  }, [trackParam]);

  // Filter resources by track
  const filteredResources = selectedTrack === "all"
    ? academyResources
    : academyResources.filter(r => r.track === selectedTrack);

  // Group resources by week
  const resourcesByWeek = filteredResources.reduce((acc, resource) => {
    const week = resource.week;
    if (!acc[week]) acc[week] = [];
    acc[week].push(resource);
    return acc;
  }, {} as Record<string, typeof academyResources>);

  // Sort weeks
  const sortedWeeks = Object.keys(resourcesByWeek).sort((a, b) => {
    const aNum = parseInt(a.split("–")[0].split(",")[0]);
    const bNum = parseInt(b.split("–")[0].split(",")[0]);
    return aNum - bNum;
  });

  return (
    <AppShell
      section="LEARN · ACADEMY"
      title="FDE Academy"
      action={{ label: "Apply to cohort", icon: ExternalLink }}
    >
      <div className="space-y-6">
        {/* Back link */}
        <Link href="/guides" className="inline-flex items-center gap-2 text-body-small text-muted hover:text-ink transition-colors">
          <ArrowLeft size={14} />
          Back to guides
        </Link>

        {/* Hero */}
        <Card className="bg-night text-on-night">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="p-3 bg-ember rounded-md">
              <GraduationCap size={32} className="text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-heading-page text-on-night mb-2">FDE Academy</h1>
              <p className="text-body text-on-night-muted mb-4">
                Train as a forward deployed engineer with <strong className="text-on-night">Revas Tech</strong>.
                Learn to take models to production, make them cheaper, and keep them running for clients.
              </p>
              <div className="flex flex-wrap gap-4 text-body-small text-on-night-muted">
                <span className="flex items-center gap-1.5">
                  <BookOpen size={14} />
                  6 modules
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} />
                  40 hours
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Certification
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ember" icon={ArrowRight}>
                Apply now
              </Button>
            </div>
          </div>
        </Card>

        {/* Track selector */}
        <div>
          <h2 className="text-heading-section text-ink mb-4">Choose your track</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {academyTracks.map((track) => {
              const Icon = trackIcons[track.id];
              const isSelected = selectedTrack === track.id;
              return (
                <button
                  key={track.id}
                  onClick={() => setSelectedTrack(isSelected ? "all" : track.id)}
                  className={`text-left p-4 rounded-md border transition-all ${
                    isSelected
                      ? "bg-ember-tint border-ember"
                      : "bg-card border-line hover:border-ink"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-sm ${isSelected ? "bg-ember" : "bg-panel"}`}>
                      <Icon size={20} className={isSelected ? "text-white" : "text-ink"} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-body-strong text-ink">{track.label}</h3>
                        <Badge tone="neutral">Weeks {track.weeks}</Badge>
                      </div>
                      <p className="text-body-small text-muted mt-1 line-clamp-2">
                        {track.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {selectedTrack !== "all" && (
            <button
              onClick={() => setSelectedTrack("all")}
              className="text-body-small text-ember-text hover:underline mt-3"
            >
              Show all tracks
            </button>
          )}
        </div>

        {/* Modules overview */}
        <Card>
          <SectionHeader
            title="Learning path"
            subtitle="6 modules covering the full inference engineering lifecycle"
          />
          <div className="space-y-3">
            {academyModules.map((module, index) => (
              <div
                key={module.number}
                className="flex items-start gap-4 p-4 bg-panel rounded-sm"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-ember text-white text-body-strong flex-shrink-0">
                  {module.number}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-body-strong text-ink">{module.title}</h3>
                    <Badge tone="neutral">Week {module.weeks}</Badge>
                    <span className="text-body-small text-muted">{module.hours} hours</span>
                  </div>
                  <p className="text-body-small text-muted mt-1">{module.description}</p>
                </div>
                {index < academyModules.length - 1 && (
                  <ArrowRight size={16} className="text-muted flex-shrink-0 mt-2" />
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Resources by week */}
        <Card>
          <SectionHeader
            title={selectedTrack === "all" ? "All track resources" : `${academyTracks.find(t => t.id === selectedTrack)?.label} track resources`}
            subtitle={`${filteredResources.length} videos and courses`}
          />

          <div className="space-y-4">
            {sortedWeeks.map((week) => {
              const weekResources = resourcesByWeek[week];
              const isExpanded = expandedWeek === week || sortedWeeks.length <= 3;

              return (
                <div key={week} className="border border-line rounded-sm overflow-hidden">
                  <button
                    onClick={() => setExpandedWeek(isExpanded ? null : week)}
                    className="w-full flex items-center justify-between p-4 bg-panel hover:bg-card transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-body-strong text-ink">Week {week}</span>
                      <Badge tone="neutral">{weekResources.length} resource{weekResources.length !== 1 ? "s" : ""}</Badge>
                      {selectedTrack === "all" && (
                        <div className="hidden md:flex gap-1">
                          {[...new Set(weekResources.map(r => r.track))].map(track => {
                            const trackInfo = academyTracks.find(t => t.id === track);
                            return (
                              <Badge key={track} tone={trackColors[track]}>
                                {trackInfo?.label}
                              </Badge>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <ArrowRight
                      size={16}
                      className={`text-muted transition-transform ${isExpanded ? "rotate-90" : ""}`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="border-t border-line">
                      {weekResources.map((resource, idx) => {
                        const trackInfo = academyTracks.find(t => t.id === resource.track);
                        return (
                          <a
                            key={idx}
                            href={resource.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-4 p-4 hover:bg-panel transition-colors border-b border-line last:border-b-0"
                          >
                            <div className="p-2 bg-night rounded-sm flex-shrink-0">
                              <Play size={16} className="text-on-night" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="text-body-strong text-ink">{resource.title}</h4>
                                  <p className="text-body-small text-muted">{resource.channel}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  {selectedTrack === "all" && (
                                    <Badge tone={trackColors[resource.track]}>
                                      {trackInfo?.label}
                                    </Badge>
                                  )}
                                  <Badge tone={typeColors[resource.type]}>{resource.type}</Badge>
                                  <ExternalLink size={14} className="text-muted" />
                                </div>
                              </div>
                              {resource.notes && (
                                <p className="text-body-small text-muted mt-1">{resource.notes}</p>
                              )}
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* CTA */}
        <Card className="bg-ember-tint border-ember">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-heading-section text-ink">Ready to start?</h3>
              <p className="text-body text-muted mt-1">
                Apply to join a cohort with Revas Tech. Get mentorship, hands-on labs, and certification.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" icon={ExternalLink}>
                Learn more
              </Button>
              <Button variant="ember" icon={ArrowRight}>
                Apply to cohort
              </Button>
            </div>
          </div>
        </Card>

        {/* Additional info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <h3 className="text-body-strong text-ink mb-2">Hands-on labs</h3>
            <p className="text-body-small text-muted">
              Every module includes labs running against a sandbox workspace with the simulator. No GPUs or cloud spend needed.
            </p>
          </Card>
          <Card>
            <h3 className="text-body-strong text-ink mb-2">Capstone project</h3>
            <p className="text-body-small text-muted">
              Squads of four (one per track) deliver a pipeline for a mock client end to end. Real-world experience before certification.
            </p>
          </Card>
          <Card>
            <h3 className="text-body-strong text-ink mb-2">Certification</h3>
            <p className="text-body-small text-muted">
              Pass all quizzes (≥80%), complete core labs, and pass the capstone review to earn your FDE certification.
            </p>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
