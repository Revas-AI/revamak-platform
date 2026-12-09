"use client";

import { useState } from "react";

interface ListRowProps {
  title: React.ReactNode;
  meta: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  selected?: boolean;
  onClick?: () => void;
}

export function ListRow({ title, meta, leading, trailing, selected = false, onClick }: ListRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between py-3 px-0 border-b border-line text-left transition-colors ${
        selected ? "bg-ember-tint rounded-sm px-2.5 border-transparent" : "hover:bg-panel/50"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {leading && <div className="flex-shrink-0">{leading}</div>}
        <div className="min-w-0">
          <p className="text-body-strong text-ink truncate">{title}</p>
          <p className="text-body-small text-muted truncate">{meta}</p>
        </div>
      </div>
      {trailing && <div className="flex-shrink-0 ml-3">{trailing}</div>}
    </button>
  );
}

interface ListRowGroupProps {
  children: React.ReactNode;
}

export function ListRowGroup({ children }: ListRowGroupProps) {
  return <div className="flex flex-col">{children}</div>;
}
