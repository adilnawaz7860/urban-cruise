"use client";

import { useRef } from "react";
import { Plus, X } from "lucide-react";

export function ListInput({
  label,
  items,
  placeholder,
  onChange,
}: {
  label: string;
  items: string[];
  placeholder?: string;
  onChange: (items: string[]) => void;
}) {
  const focusIndex = useRef<number | null>(null);

  function insertAfter(index: number) {
    focusIndex.current = index + 1;
    onChange([...items.slice(0, index + 1), "", ...items.slice(index + 1)]);
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <input
              ref={(el) => {
                if (el && focusIndex.current === i) {
                  el.focus();
                  focusIndex.current = null;
                }
              }}
              className="admin-input"
              aria-label={`${label} item ${i + 1}`}
              placeholder={placeholder}
              value={item}
              onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))}
              onKeyDown={(e) => {
                // Enter adds the next item instead of submitting the form
                if (e.key === "Enter") {
                  e.preventDefault();
                  insertAfter(i);
                }
              }}
            />
            <button
              type="button"
              aria-label={`Remove ${label} item ${i + 1}`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="shrink-0 rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <X className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => insertAfter(items.length - 1)}
        className="mt-2 flex items-center gap-1.5 rounded-full border border-dashed border-border px-3 py-1.5 text-sm font-medium text-primary hover:border-primary hover:bg-primary/5"
      >
        <Plus className="h-4 w-4" /> Add item
      </button>
    </div>
  );
}
