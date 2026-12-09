"use client";

import { useState } from "react";

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  onRowClick?: (item: T) => void;
}

export function DataTable<T>({ columns, data, keyField, onRowClick }: DataTableProps<T>) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleRowClick = (item: T, index: number) => {
    setSelectedIndex(selectedIndex === index ? null : index);
    onRowClick?.(item);
  };

  return (
    <table className="w-full">
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={String(col.key)}
              className={`text-label-mono text-muted text-left py-2 px-0 font-medium ${col.className || ""}`}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((item, index) => {
          const isSelected = selectedIndex === index;

          return (
            <tr
              key={`${String(item[keyField])}-${index}`}
              onClick={() => handleRowClick(item, index)}
              className={`cursor-pointer transition-colors ${
                isSelected
                  ? "bg-ember-tint rounded-sm"
                  : "border-b border-line hover:bg-panel/50"
              }`}
            >
              {columns.map((col, idx) => (
                <td
                  key={String(col.key)}
                  className={`py-2.5 ${isSelected ? "first:pl-2 last:pr-2" : "px-0"} ${
                    idx === 0 ? "text-body-strong text-ink" : "text-body text-muted"
                  } ${col.className || ""}`}
                >
                  {col.render ? col.render(item) : String(item[col.key as keyof T] ?? "")}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
