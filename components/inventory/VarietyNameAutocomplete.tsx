"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { wobblySm, shadows } from "@/lib/design-tokens";
import { getVarietiesByPlantAction } from "@/lib/actions/catalog";

interface VarietyNameAutocompleteProps {
  commonName: string;
  varietyName: string;
  onVarietyNameChange: (value: string) => void;
  required?: boolean;
}

export function VarietyNameAutocomplete({
  commonName,
  varietyName,
  onVarietyNameChange,
  required,
}: VarietyNameAutocompleteProps) {
  const [varieties, setVarieties] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (commonName.trim()) {
      getVarietiesByPlantAction(commonName).then(setVarieties);
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVarieties([]);
    }
  }, [commonName]);

  const filtered = useMemo(() => {
    const q = varietyName.trim().toLowerCase();
    if (!q) return varieties;
    return varieties.filter((v) => v.toLowerCase().includes(q));
  }, [varieties, varietyName]);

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

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1">
      <SketchInput
        label="Variety"
        name="variety_name"
        value={varietyName}
        onChange={(e) => {
          onVarietyNameChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (filtered.length > 0) setOpen(true);
        }}
        required={required}
        autoComplete="off"
      />
      {showSuggestions && (
        <ul
          className="absolute top-full z-20 mt-1 max-h-48 w-full overflow-y-auto border-2 border-[var(--color-pencil)] bg-white"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          role="listbox"
        >
          {filtered.map((v) => (
            <li key={v} role="option" aria-selected="false">
              <button
                type="button"
                className="flex w-full px-4 py-2 text-left font-body hover:bg-[var(--color-postit)]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onVarietyNameChange(v);
                  setOpen(false);
                }}
              >
                {v}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
