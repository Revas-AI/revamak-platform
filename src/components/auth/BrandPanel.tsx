"use client";

import { authCopy } from "@/lib/auth-copy";

// Converging dots mark SVG
function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
    >
      {/* Outer dots - converging toward center */}
      <circle cx="20" cy="30" r="6" className="fill-on-night-muted" />
      <circle cx="100" cy="25" r="5" className="fill-on-night-muted" />
      <circle cx="15" cy="80" r="5" className="fill-on-night-muted" />
      <circle cx="105" cy="85" r="6" className="fill-on-night-muted" />
      {/* Center ember dot - the output */}
      <circle cx="60" cy="60" r="10" className="fill-ember" />
    </svg>
  );
}

export function BrandPanel() {
  return (
    <div className="bg-night text-on-night h-full flex flex-col justify-between p-10">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <Mark className="w-8 h-8" />
        <span className="text-wordmark">revamak</span>
      </div>

      {/* Center content */}
      <div className="flex flex-col items-center text-center">
        <Mark className="w-32 h-32 mb-8" />
        <h2 className="text-heading-page">{authCopy.brand.line}</h2>
        <p className="text-number-large text-ember mt-4">{authCopy.brand.proof}</p>
        <p className="text-body-small text-on-night-muted mt-2">
          {authCopy.brand.proofNote}
        </p>
      </div>

      {/* Footer */}
      <p className="text-label-mono text-on-night-muted text-center">
        {authCopy.brand.footer}
      </p>
    </div>
  );
}

// Smaller version for tablet band
export function BrandBand() {
  return (
    <div className="bg-night text-on-night py-10 px-10">
      <div className="max-w-[480px] mx-auto flex items-center gap-6">
        <Mark className="w-[120px] h-[120px] shrink-0" />
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Mark className="w-6 h-6" />
            <span className="text-wordmark">revamak</span>
          </div>
          <h2 className="text-heading-page">{authCopy.brand.line}</h2>
          <p className="text-number-medium text-ember mt-2">{authCopy.brand.proof}</p>
          <p className="text-body-small text-on-night-muted">
            {authCopy.brand.proofNote}
          </p>
        </div>
      </div>
    </div>
  );
}

// Logo row for phone
export function BrandLogo() {
  return (
    <div className="flex items-center gap-2 py-4 px-4">
      <Mark className="w-6 h-6" />
      <span className="text-wordmark text-ink">revamak</span>
    </div>
  );
}
