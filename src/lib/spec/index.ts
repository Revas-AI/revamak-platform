import { Document, parseDocument, YAMLMap, YAMLSeq, Scalar, isMap, isSeq, isScalar } from 'yaml';

export interface ParseResult {
  doc: Document;
  valid: boolean;
  error?: { message: string; line: number };
}

export interface NodeRange {
  nodeId: string;
  startLine: number;
  endLine: number;
}

/**
 * Parse YAML string into a Document, preserving comments and formatting
 */
export function parseYaml(yaml: string): ParseResult {
  try {
    const doc = parseDocument(yaml, { keepSourceTokens: true });

    if (doc.errors.length > 0) {
      const error = doc.errors[0];
      const line = error.linePos?.[0]?.line ?? 1;
      return {
        doc,
        valid: false,
        error: { message: error.message, line }
      };
    }

    return { doc, valid: true };
  } catch (e) {
    return {
      doc: new Document(),
      valid: false,
      error: { message: String(e), line: 1 }
    };
  }
}

/**
 * Get the value at a path in the document (e.g., "sweep.quant")
 */
export function getValue(doc: Document, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = doc.contents;

  for (const part of parts) {
    if (isMap(current)) {
      current = current.get(part);
    } else {
      return undefined;
    }
  }

  if (isSeq(current)) {
    return current.toJSON();
  }
  if (isScalar(current)) {
    return current.value;
  }
  if (isMap(current)) {
    return current.toJSON();
  }

  return current;
}

/**
 * Set a value at a path, preserving comments and formatting
 * Returns the modified YAML string
 */
export function setValue(doc: Document, path: string, value: unknown): string {
  const parts = path.split('.');
  let current: unknown = doc.contents;

  // Navigate to parent
  for (let i = 0; i < parts.length - 1; i++) {
    if (isMap(current)) {
      current = current.get(parts[i]);
    } else {
      throw new Error(`Cannot navigate to ${path}`);
    }
  }

  const key = parts[parts.length - 1];

  if (isMap(current)) {
    // For arrays, create a flow sequence to keep it on one line
    if (Array.isArray(value)) {
      const seq = new YAMLSeq();
      seq.flow = true;
      value.forEach(v => seq.add(v));
      current.set(key, seq);
    } else {
      current.set(key, value);
    }
  }

  return doc.toString();
}

/**
 * Add an item to an array at a path
 */
export function addToArray(doc: Document, path: string, item: unknown): string {
  const currentValue = getValue(doc, path);

  if (!Array.isArray(currentValue)) {
    throw new Error(`${path} is not an array`);
  }

  const newValue = [...currentValue, item];
  return setValue(doc, path, newValue);
}

/**
 * Remove an item from an array at a path
 */
export function removeFromArray(doc: Document, path: string, item: unknown): string {
  const currentValue = getValue(doc, path);

  if (!Array.isArray(currentValue)) {
    throw new Error(`${path} is not an array`);
  }

  const newValue = currentValue.filter(v => v !== item);
  return setValue(doc, path, newValue);
}

/**
 * Get line ranges for each top-level node (model, sweep, gate, etc.)
 */
export function getNodeRanges(yaml: string): NodeRange[] {
  const lines = yaml.split('\n');
  const ranges: NodeRange[] = [];

  // Map of YAML keys to node IDs
  const keyToNodeId: Record<string, string> = {
    'model': 'model',
    'profile': 'profile',
    'sweep': 'sweep',
    'gate': 'gate',
    'deploy': 'deploy',
    'monitor': 'monitor',
  };

  let currentNode: string | null = null;
  let startLine = 0;

  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // Check if this is a top-level key (no leading whitespace, ends with :)
    const match = line.match(/^([a-z_]+):/);
    if (match) {
      const key = match[1];

      // Close previous node
      if (currentNode) {
        ranges.push({
          nodeId: currentNode,
          startLine,
          endLine: lineNum - 1
        });
      }

      // Start new node if it's a known key
      if (keyToNodeId[key]) {
        currentNode = keyToNodeId[key];
        startLine = lineNum;
      } else {
        currentNode = null;
      }
    }
  });

  // Close last node
  if (currentNode) {
    ranges.push({
      nodeId: currentNode,
      startLine,
      endLine: lines.length
    });
  }

  return ranges;
}

/**
 * Find which node contains a given line number
 */
export function getNodeAtLine(yaml: string, line: number): string | null {
  const ranges = getNodeRanges(yaml);

  for (const range of ranges) {
    if (line >= range.startLine && line <= range.endLine) {
      return range.nodeId;
    }
  }

  return null;
}

/**
 * Get the line range for a specific node
 */
export function getRangeForNode(yaml: string, nodeId: string): { start: number; end: number } | null {
  const ranges = getNodeRanges(yaml);
  const range = ranges.find(r => r.nodeId === nodeId);

  if (range) {
    return { start: range.startLine, end: range.endLine };
  }

  return null;
}

/**
 * Compute a minimal diff between two YAML strings
 */
export function computeDiff(before: string, after: string): { line: number; before: string; after: string }[] {
  const beforeLines = before.split('\n');
  const afterLines = after.split('\n');
  const diffs: { line: number; before: string; after: string }[] = [];

  const maxLines = Math.max(beforeLines.length, afterLines.length);

  for (let i = 0; i < maxLines; i++) {
    const beforeLine = beforeLines[i] ?? '';
    const afterLine = afterLines[i] ?? '';

    if (beforeLine !== afterLine) {
      diffs.push({
        line: i + 1,
        before: beforeLine,
        after: afterLine
      });
    }
  }

  return diffs;
}
