"use client";

import { useRef } from "react";
import { Check, Plus, X, type LucideIcon } from "lucide-react";

/** Editor for one of the "what you get" lists shown in the package page price box. */
export function ListInput({
  title,
  description,
  icon: Icon,
  items,
  placeholder,
  suggestions,
  onChange,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  items: string[];
  placeholder?: string;
  suggestions: string[];
  onChange: (items: string[]) => void;
}) {
  const focusIndex = useRef<number | null>(null);
  const filled = items.map((s) => s.trim()).filter(Boolean);
  const unused = suggestions.filter((s) => !filled.some((f) => f.toLowerCase() === s.toLowerCase()));

  function insertAfter(index: number) {
    focusIndex.current = index + 1;
    onChange([...items.slice(0, index + 1), "", ...items.slice(index + 1)]);
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border">
      <div className="flex items-start gap-3 border-b border-border bg-muted/40 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="flex-1 p-4">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
            No items yet, so customers see no list here.
          </p>
        ) : (
          <ol className="space-y-2">
            {items.map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-5 shrink-0 text-right text-xs font-semibold text-muted-foreground">
                  {i + 1}.
                </span>
                <input
                  ref={(el) => {
                    if (el && focusIndex.current === i) {
                      el.focus();
                      focusIndex.current = null;
                    }
                  }}
                  className="admin-input"
                  aria-label={`${title} item ${i + 1}`}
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
                  aria-label={`Remove ${title} item ${i + 1}`}
                  title="Remove"
                  onClick={() => onChange(items.filter((_, j) => j !== i))}
                  className="shrink-0 rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ol>
        )}

        <button
          type="button"
          onClick={() => insertAfter(items.length - 1)}
          className="mt-3 flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/20"
        >
          <Plus className="h-4 w-4" /> Write your own item
        </button>

        {unused.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground">Or click to add a common one:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {unused.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  // Blank rows are dropped so the suggestion doesn't land after an empty line
                  onClick={() => onChange([...items.filter((s) => s.trim()), suggestion])}
                  className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs hover:border-primary hover:text-primary"
                >
                  <Plus className="h-3 w-3" /> {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-muted/20 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Customer will see
        </p>
        {filled.length === 0 ? (
          <p className="mt-2 text-xs italic text-muted-foreground">Nothing</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {filled.map((item, i) => (
              <li key={i} className="flex items-center gap-2 text-xs">
                <Check className="h-3.5 w-3.5 shrink-0 text-green-600" />
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
