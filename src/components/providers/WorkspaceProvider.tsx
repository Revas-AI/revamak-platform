"use client";

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { workspaces, type Workspace } from "@/lib/mock";

interface WorkspaceContextValue {
  currentWorkspace: Workspace | null;
  workspaces: Workspace[];
  setCurrentWorkspace: (workspace: Workspace) => void;
  switchWorkspace: (workspaceId: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const STORAGE_KEY = "rvk_current_workspace";

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [currentWorkspace, setCurrentWorkspaceState] = useState<Workspace | null>(null);

  // Initialize from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const workspace = workspaces.find((w) => w.id === stored);
      if (workspace) {
        setCurrentWorkspaceState(workspace);
        return;
      }
    }
    // Default to first workspace
    if (workspaces.length > 0) {
      setCurrentWorkspaceState(workspaces[0]);
    }
  }, []);

  const setCurrentWorkspace = useCallback((workspace: Workspace) => {
    setCurrentWorkspaceState(workspace);
    localStorage.setItem(STORAGE_KEY, workspace.id);
  }, []);

  const switchWorkspace = useCallback((workspaceId: string) => {
    const workspace = workspaces.find((w) => w.id === workspaceId);
    if (workspace) {
      setCurrentWorkspace(workspace);
    }
  }, [setCurrentWorkspace]);

  return (
    <WorkspaceContext.Provider
      value={{
        currentWorkspace,
        workspaces,
        setCurrentWorkspace,
        switchWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}

export function useWorkspaceId(): string {
  const { currentWorkspace } = useWorkspace();
  if (!currentWorkspace) {
    throw new Error("No workspace selected");
  }
  return currentWorkspace.id;
}
