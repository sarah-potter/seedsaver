"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { SubmitGrowerModal } from "@/components/inventory/SubmitGrowerModal";
import { wobblySm, shadows } from "@/lib/design-tokens";
import type { Grower } from "@/types/database";

interface SourceAutocompleteProps {
  growers: Grower[];
  value: string;
  onChange: (value: string) => void;
  onGrowerSelect: (grower: Grower | null) => void;
}

const SPECIAL_SOURCES = [
  { id: "foraged", name: "Foraged", isSpecial: true as const },
  { id: "personal_harvest", name: "Personal Harvest", isSpecial: true as const },
];

export function SourceAutocomplete({
  growers,
  value,
  onChange,
  onGrowerSelect,
}: SourceAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    const all = [...SPECIAL_SOURCES, ...growers];
    if (!q) return all;
    return all.filter((item) => item.name.toLowerCase().includes(q));
  }, [growers, value]);

  const showSuggestions = open && (filtered.length > 0 || value.trim().length > 0);
  const showAddPrompt = open && value.trim().length > 0 && filtered.length === 0;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item: Grower | typeof SPECIAL_SOURCES[0]) => {
    onChange(item.name);
    if ("isSpecial" in item && item.isSpecial) {
      onGrowerSelect(null);
    } else {
      onGrowerSelect(item as Grower);
    }
    setOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    setOpen(true);

    // Auto-match if exact
    const exact = growers.find((g) => g.name.toLowerCase() === val.trim().toLowerCase());
    onGrowerSelect(exact || null);
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1">
      <SketchInput
        label="Where did you get these seeds?"
        value={value}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        placeholder="e.g. Baker Creek, Foraged, or a friend"
        autoComplete="off"
      />
      {showSuggestions && (
        <ul
          className="absolute top-full z-20 mt-1 max-h-48 w-full overflow-y-auto border-2 border-[var(--color-pencil)] bg-white"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          role="listbox"
        >
          {filtered.map((item) => (
            <li key={item.id} role="option" aria-selected="false">
              <button
                type="button"
                className="flex w-full flex-col px-4 py-2 text-left font-body hover:bg-[var(--color-postit)]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(item)}
              >
                <span className="font-heading text-base font-bold">{item.name}</span>
              </button>
            </li>
          ))}
          {showAddPrompt && (
            <li role="option" aria-selected="false">
              <button
                type="button"
                className="flex w-full flex-col px-4 py-3 text-left font-body hover:bg-[var(--color-postit)]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setOpen(false);
                  setModalOpen(true);
                }}
              >
                <span className="font-heading text-base font-bold italic text-[var(--color-pencil)]">
                  + Suggest new vendor: &quot;{value}&quot;
                </span>
                <span className="text-sm text-[var(--color-pencil)]/60">Click to add them to the system</span>
              </button>
            </li>
          )}
        </ul>
      )}
      <SubmitGrowerModal
        initialName={value}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={(g) => {
          // Mutate the array directly here or just let the parent know.
          // In a real app we might rely on the server revalidation to update `growers`
          // But to be instantly optimistic, we can just call handleSelect.
          handleSelect(g);
        }}
      />
    </div>
  );
}
