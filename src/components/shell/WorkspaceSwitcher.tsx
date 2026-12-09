"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Plus, Check } from "lucide-react";
import { workspaces, currentWorkspace, type Workspace } from "@/lib/mock";
import { Badge } from "@/components/ui";
import { CreateWorkspaceModal } from "./CreateWorkspaceModal";

export function WorkspaceSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selected, setSelected] = useState<Workspace>(currentWorkspace);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSelectWorkspace = (workspace: Workspace) => {
    setSelected(workspace);
    setIsOpen(false);
    // In a real app, this would navigate to the workspace or update context
    console.log("Switched to workspace:", workspace.name);
  };

  const handleCreateNew = () => {
    setIsOpen(false);
    setShowCreateModal(true);
  };

  const handleWorkspaceCreated = (name: string) => {
    // In a real app, this would create the workspace and navigate
    console.log("Created workspace:", name);
    // For demo, add to the mock and select it
    const newWorkspace: Workspace = {
      id: `ws_${name.toLowerCase().replace(/\s+/g, "-")}`,
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-"),
      role: "owner",
    };
    setSelected(newWorkspace);
  };

  return (
    <div className="px-3 mb-4 relative" ref={dropdownRef}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-night-panel rounded-sm text-on-night text-body-strong hover:bg-night-line transition-colors"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="truncate">{selected.name}</span>
        <ChevronDown
          size={16}
          className={`text-on-night-muted flex-shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute left-3 right-3 top-full mt-1 bg-night-panel rounded-sm border border-night-line shadow-lg z-50 overflow-hidden">
          {/* Workspace list */}
          <div className="py-1">
            {workspaces.map((workspace) => (
              <button
                key={workspace.id}
                onClick={() => handleSelectWorkspace(workspace)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition-colors ${
                  selected.id === workspace.id
                    ? "bg-night-line text-on-night"
                    : "text-on-night-muted hover:bg-night-line/50 hover:text-on-night"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-body truncate">{workspace.name}</span>
                  <Badge tone="neutral">{workspace.role}</Badge>
                </div>
                {selected.id === workspace.id && (
                  <Check size={16} className="text-ember flex-shrink-0" />
                )}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="border-t border-night-line" />

          {/* Create new */}
          <div className="py-1">
            <button
              onClick={handleCreateNew}
              className="w-full flex items-center gap-2 px-3 py-2 text-on-night-muted hover:bg-night-line/50 hover:text-on-night transition-colors"
            >
              <Plus size={16} />
              <span className="text-body">Create new workspace</span>
            </button>
          </div>
        </div>
      )}

      {/* Create Workspace Modal */}
      <CreateWorkspaceModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={handleWorkspaceCreated}
      />
    </div>
  );
}
