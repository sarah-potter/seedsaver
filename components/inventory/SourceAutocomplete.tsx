"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { wobblySm, shadows } from "@/lib/design-tokens";
import type { Grower } from "@/types/database";

interface SourceAutocompleteProps {
  growers: Grower[];
  value: string;
  onChange: (value: string) => void;
  onGrowerSelect: (grower: Grower | null) => void;
}

export function SourceAutocomplete({
  growers,
  value,
  onChange,
  onGrowerSelect,
}: SourceAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return growers;
    return growers.filter((g) => g.name.toLowerCase().includes(q));
  }, [growers, value]);

  const showSuggestions = open && filtered.length > 0;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (grower: Grower) => {
    onChange(grower.name);
    onGrowerSelect(grower);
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
        label="Source / Grower"
        value={value}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        placeholder="e.g. Johnny's, Seed Savers, or a friend"
        autoComplete="off"
      />
      {showSuggestions && (
        <ul
          className="absolute top-full z-20 mt-1 max-h-48 w-full overflow-y-auto border-2 border-[#2d2d2d] bg-white"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          role="listbox"
        >
          {filtered.map((g) => (
            <li key={g.id} role="option">
              <button
                type="button"
                className="flex w-full flex-col px-4 py-2 text-left font-body hover:bg-[#fff9c4]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(g)}
              >
                <span className="font-heading text-base font-bold">{g.name}</span>
                {g.location && <span className="text-sm text-[#2d2d2d]/60">{g.location}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
