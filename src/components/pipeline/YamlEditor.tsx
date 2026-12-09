"use client";

import { useEffect, useRef } from "react";
import { EditorState, StateEffect, StateField } from "@codemirror/state";
import { EditorView, Decoration, DecorationSet, lineNumbers, ViewUpdate } from "@codemirror/view";
import { yaml } from "@codemirror/lang-yaml";

// Custom theme to match Revamak design
const revamakTheme = EditorView.theme({
  "&": {
    backgroundColor: "var(--color-night)",
    color: "var(--color-on-night)",
    fontSize: "13px",
    fontFamily: "var(--font-mono)",
  },
  ".cm-content": {
    padding: "16px 0",
  },
  ".cm-line": {
    padding: "0 16px",
  },
  ".cm-gutters": {
    backgroundColor: "var(--color-night)",
    color: "var(--color-on-night-muted)",
    border: "none",
    paddingRight: "8px",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
  },
  ".cm-activeLine": {
    backgroundColor: "transparent",
  },
  ".cm-selectionBackground": {
    backgroundColor: "var(--color-night-line) !important",
  },
  "&.cm-focused .cm-selectionBackground": {
    backgroundColor: "var(--color-night-line) !important",
  },
  ".cm-cursor": {
    borderLeftColor: "var(--color-on-night)",
  },
});

// Highlight effect for selected lines
const highlightEffect = StateEffect.define<{ from: number; to: number } | null>();

const highlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(highlights, tr) {
    for (const effect of tr.effects) {
      if (effect.is(highlightEffect)) {
        if (effect.value === null) {
          return Decoration.none;
        }

        const { from, to } = effect.value;
        const decorations: any[] = [];

        for (let line = from; line <= to; line++) {
          try {
            const lineInfo = tr.state.doc.line(line);
            decorations.push(
              Decoration.line({
                class: "cm-highlighted-line",
              }).range(lineInfo.from)
            );
          } catch {
            // Line doesn't exist
          }
        }

        return Decoration.set(decorations);
      }
    }
    return highlights;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// Additional styles for highlighted lines
const highlightStyles = EditorView.baseTheme({
  ".cm-highlighted-line": {
    backgroundColor: "var(--color-night-line)",
    borderLeft: "3px solid var(--color-ember)",
    marginLeft: "-3px",
  },
});

interface YamlEditorProps {
  value: string;
  onChange: (value: string) => void;
  highlightLines?: { start: number; end: number } | null;
  onCursorLineChange?: (line: number) => void;
}

export function YamlEditor({
  value,
  onChange,
  highlightLines,
  onCursorLineChange,
}: YamlEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  // Initialize editor
  useEffect(() => {
    if (!containerRef.current) return;

    const updateListener = EditorView.updateListener.of((update: ViewUpdate) => {
      if (update.docChanged) {
        onChange(update.state.doc.toString());
      }

      // Track cursor position
      if (update.selectionSet && onCursorLineChange) {
        const pos = update.state.selection.main.head;
        const line = update.state.doc.lineAt(pos).number;
        onCursorLineChange(line);
      }
    });

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        yaml(),
        revamakTheme,
        highlightField,
        highlightStyles,
        updateListener,
        EditorView.lineWrapping,
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
    };
  }, []); // Only run once on mount

  // Update content when value prop changes externally
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const currentValue = view.state.doc.toString();
    if (currentValue !== value) {
      view.dispatch({
        changes: {
          from: 0,
          to: currentValue.length,
          insert: value,
        },
      });
    }
  }, [value]);

  // Update highlight when highlightLines changes
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const effectValue = highlightLines
      ? { from: highlightLines.start, to: highlightLines.end }
      : null;

    view.dispatch({
      effects: highlightEffect.of(effectValue),
    });
  }, [highlightLines]);

  return (
    <div className="h-full bg-night rounded-xl overflow-hidden flex flex-col">
      {/* Tab strip */}
      <div className="bg-night-panel px-4 py-2 flex items-center gap-4 border-b border-night-line">
        <span className="text-code text-on-night">revamak.yaml</span>
        <span className="text-label-mono text-on-night-muted">Saved</span>
      </div>

      {/* Editor */}
      <div ref={containerRef} className="flex-1 overflow-auto" />
    </div>
  );
}
