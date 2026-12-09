"use client";

interface StrengthMeterProps {
  score: number; // 0-4 from zxcvbn
}

export function StrengthMeter({ score }: StrengthMeterProps) {
  const labels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
  const isStrong = score >= 3;

  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1.5 flex-1">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${
              index < score
                ? isStrong
                  ? "bg-healthy"
                  : "bg-ember"
                : "bg-line"
            }`}
          />
        ))}
      </div>
      <span
        className={`text-body-small ${isStrong ? "text-healthy" : "text-muted"}`}
      >
        {labels[score] || ""}
      </span>
    </div>
  );
}
