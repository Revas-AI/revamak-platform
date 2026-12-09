"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Copy, Check, ExternalLink, BookOpen, AlertTriangle, Lightbulb, Info, AlertCircle } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/shell";
import { Card, Badge, Button } from "@/components/ui";
import { guides, guideCategories, guideDetail, type GuideContent } from "@/lib/mock";

const levelColors = {
  beginner: "healthy",
  intermediate: "neutral",
  advanced: "alert",
} as const;

function CodeBlock({ code, title }: { code: string; title?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-night rounded-md overflow-hidden my-4">
      {title && (
        <div className="flex items-center justify-between px-4 py-2 bg-night-panel border-b border-night-line">
          <span className="text-label-mono text-on-night-muted">{title}</span>
          <button
            onClick={handleCopy}
            className="text-on-night-muted hover:text-on-night transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>
      )}
      <div className="relative">
        <pre className="p-4 text-code text-on-night overflow-x-auto">
          <code>{code}</code>
        </pre>
        {!title && (
          <button
            onClick={handleCopy}
            className="absolute top-3 right-3 text-on-night-muted hover:text-on-night transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        )}
      </div>
    </div>
  );
}

function Terminal({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const lines = children.split("\n");
    const commands = lines
      .filter((line) => line.trim().startsWith("$"))
      .map((line) => line.replace(/^\$\s*/, ""))
      .join("\n");
    navigator.clipboard.writeText(commands || children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-night rounded-md overflow-hidden my-4">
      <div className="flex items-center justify-between px-4 py-2 bg-night-panel border-b border-night-line">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="text-on-night-muted hover:text-on-night transition-colors"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <pre className="p-4 text-code text-on-night overflow-x-auto whitespace-pre-wrap">
        {children}
      </pre>
    </div>
  );
}

function Callout({ type, children }: { type: "note" | "tip" | "warning" | "gotcha"; children: React.ReactNode }) {
  const styles = {
    note: { bg: "bg-panel", border: "border-line", icon: Info, iconColor: "text-muted" },
    tip: { bg: "bg-healthy-tint", border: "border-healthy/20", icon: Lightbulb, iconColor: "text-healthy" },
    warning: { bg: "bg-ember-tint", border: "border-ember/20", icon: AlertTriangle, iconColor: "text-ember" },
    gotcha: { bg: "bg-card", border: "border-ember border-l-2", icon: AlertCircle, iconColor: "text-ember" },
  };
  const style = styles[type];
  const Icon = style.icon;

  return (
    <div className={`${style.bg} ${style.border} border rounded-md p-4 my-4`}>
      <div className="flex items-start gap-3">
        <Icon size={18} className={`${style.iconColor} mt-0.5 flex-shrink-0`} />
        <div className="text-body text-ink">{children}</div>
      </div>
    </div>
  );
}

function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto my-4">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line">
            {headers.map((header, i) => (
              <th key={i} className="text-left text-label-mono text-muted py-3 px-4 first:pl-0">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-b-0">
              {row.map((cell, j) => (
                <td key={j} className={`py-3 px-4 first:pl-0 text-body ${j === 0 ? "text-ink font-semibold" : "text-muted"}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GuideContentRenderer({ detail }: { detail: GuideContent }) {
  return (
    <div className="space-y-1">
      {detail.sections.map((section, idx) => {
        const sectionType = section.type || "text";

        return (
          <div key={idx}>
            {section.title && sectionType !== "code" && (
              <h2 className="text-heading-section text-ink mt-8 mb-3 flex items-center gap-3">
                {section.title}
              </h2>
            )}

            {sectionType === "text" && section.content && (
              <p className="text-body text-muted leading-relaxed my-2">
                {section.content}
              </p>
            )}

            {sectionType === "code" && section.code && (
              <CodeBlock code={section.code} title={section.content || undefined} />
            )}

            {sectionType === "terminal" && section.content && (
              <Terminal>{section.content}</Terminal>
            )}

            {sectionType === "table" && section.tableHeaders && section.tableRows && (
              <DataTable headers={section.tableHeaders} rows={section.tableRows} />
            )}

            {sectionType === "callout" && section.calloutType && section.content && (
              <Callout type={section.calloutType}>{section.content}</Callout>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function GuideDetailPageClient() {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug : [params.slug];
  const fullPath = `/guides/${slug.join("/")}`;

  // Find the guide
  const guide = guides.find((g) => g.href === fullPath);
  const category = guide ? guideCategories.find((c) => c.id === guide.category) : null;

  // Get detailed content if available
  const detail = guide?.id ? guideDetail[guide.id] : null;


  // Find prev/next guides in same category
  const categoryGuides = guide ? guides.filter((g) => g.category === guide.category) : [];
  const currentIndex = categoryGuides.findIndex((g) => g.id === guide?.id);
  const prevGuide = currentIndex > 0 ? categoryGuides[currentIndex - 1] : null;
  const nextGuide = currentIndex < categoryGuides.length - 1 ? categoryGuides[currentIndex + 1] : null;

  if (!guide) {
    return (
      <AppShell section="LEARN" title="Guide not found">
        <Card className="p-12 text-center">
          <p className="text-body text-muted mb-4">This guide doesn't exist or hasn't been written yet.</p>
          <Link href="/guides">
            <Button variant="secondary" icon={ArrowLeft}>
              Back to guides
            </Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  // Render the guide with full content if available
  if (detail) {
    return (
      <AppShell
        section="LEARN · GUIDES"
        title={detail.title}
        action={{ label: "Open full docs", icon: ExternalLink }}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-body-small">
            <Link href="/guides" className="text-muted hover:text-ink transition-colors">
              Guides
            </Link>
            <span className="text-muted">/</span>
            <Link href="/guides" className="text-muted hover:text-ink transition-colors">
              {category?.label}
            </Link>
            <span className="text-muted">/</span>
            <span className="text-ink">{detail.title}</span>
          </div>

          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              {detail.time && (
                <span className="flex items-center gap-1 text-body-small text-muted">
                  <Clock size={14} />
                  {detail.time}
                </span>
              )}
              {detail.level && (
                <Badge tone={levelColors[detail.level]}>{detail.level}</Badge>
              )}
            </div>
            <h1 className="text-heading-page text-ink mb-3">{detail.title}</h1>
            <p className="text-body text-muted text-lg leading-relaxed">
              {detail.description}
            </p>
          </div>

          {/* Content */}
          <GuideContentRenderer detail={detail} />

          {/* Next steps */}
          {detail.nextSteps && detail.nextSteps.length > 0 && (
            <div className="border-t border-line pt-8 mt-8">
              <h3 className="text-heading-section text-ink mb-4">Next steps</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {detail.nextSteps.map((step) => (
                  <Link key={step.href} href={step.href}>
                    <Card className="hover:border-ink transition-colors cursor-pointer">
                      <div className="flex items-center justify-between">
                        <span className="text-body-strong text-ink">{step.title}</span>
                        <ArrowRight size={16} className="text-muted" />
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Feedback */}
          <div className="border-t border-line pt-8">
            <div className="flex items-center justify-between">
              <p className="text-body text-muted">Was this helpful?</p>
              <div className="flex gap-2">
                <Button variant="secondary" className="h-8 px-3">
                  <span className="mr-1">👍</span> Yes
                </Button>
                <Button variant="secondary" className="h-8 px-3">
                  <span className="mr-1">👎</span> No
                </Button>
              </div>
            </div>
            <p className="text-body-small text-muted mt-3">
              Updated {detail.updated}
            </p>
          </div>

          {/* Prev/Next navigation */}
          <div className="flex justify-between pt-4 border-t border-line">
            {prevGuide ? (
              <Link href={prevGuide.href} className="flex items-center gap-2 text-body text-muted hover:text-ink transition-colors">
                <ArrowLeft size={16} />
                {prevGuide.title}
              </Link>
            ) : <div />}
            {nextGuide ? (
              <Link href={nextGuide.href} className="flex items-center gap-2 text-body text-muted hover:text-ink transition-colors">
                {nextGuide.title}
                <ArrowRight size={16} />
              </Link>
            ) : <div />}
          </div>
        </div>
      </AppShell>
    );
  }

  // Default view for guides without detailed content
  return (
    <AppShell
      section="LEARN · GUIDES"
      title={guide.title}
      action={{ label: "Open full docs", icon: ExternalLink }}
    >
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-body-small">
          <Link href="/guides" className="text-muted hover:text-ink transition-colors">
            Guides
          </Link>
          <span className="text-muted">/</span>
          <Link href="/guides" className="text-muted hover:text-ink transition-colors">
            {category?.label}
          </Link>
          <span className="text-muted">/</span>
          <span className="text-ink">{guide.title}</span>
        </div>

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            {guide.time && (
              <span className="flex items-center gap-1 text-body-small text-muted">
                <Clock size={14} />
                {guide.time}
              </span>
            )}
            {guide.level && (
              <Badge tone={levelColors[guide.level]}>{guide.level}</Badge>
            )}
          </div>
          <h1 className="text-heading-page text-ink mb-3">{guide.title}</h1>
          <p className="text-body text-muted text-lg leading-relaxed">
            {guide.description}
          </p>
        </div>

        {/* Coming soon placeholder */}
        <Card className="p-12 text-center bg-panel">
          <BookOpen size={48} className="text-muted mx-auto mb-4" />
          <h2 className="text-heading-section text-ink mb-2">Content coming soon</h2>
          <p className="text-body text-muted mb-6">
            This guide is being written. Check back soon or view the full documentation.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/guides">
              <Button variant="secondary" icon={ArrowLeft}>
                Back to guides
              </Button>
            </Link>
            <Button variant="ember" icon={ExternalLink}>
              Open full docs
            </Button>
          </div>
        </Card>

        {/* Prev/Next navigation */}
        <div className="flex justify-between pt-4 border-t border-line">
          {prevGuide ? (
            <Link href={prevGuide.href} className="flex items-center gap-2 text-body text-muted hover:text-ink transition-colors">
              <ArrowLeft size={16} />
              {prevGuide.title}
            </Link>
          ) : <div />}
          {nextGuide ? (
            <Link href={nextGuide.href} className="flex items-center gap-2 text-body text-muted hover:text-ink transition-colors">
              {nextGuide.title}
              <ArrowRight size={16} />
            </Link>
          ) : <div />}
        </div>
      </div>
    </AppShell>
  );
}
