import type { Tone } from "@/lib/mock";

interface BadgeProps {
  tone: Tone;
  children: React.ReactNode;
}

const toneStyles: Record<Tone, { bg: string; text: string; dot: string }> = {
  healthy: { bg: "bg-healthy-tint", text: "text-healthy", dot: "bg-healthy" },
  alert: { bg: "bg-ember-tint", text: "text-ember-text", dot: "bg-ember" },
  neutral: { bg: "bg-panel", text: "text-muted", dot: "bg-neutral-dot" },
  promoted: { bg: "bg-ember", text: "text-white", dot: "bg-white" },
};

export function Badge({ tone, children }: BadgeProps) {
  const styles = toneStyles[tone];

  return (
    <span
      className={`h-6 px-2.5 rounded-sm text-body-small font-semibold inline-flex items-center gap-1.5 ${styles.bg} ${styles.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
      {children}
    </span>
  );
}
