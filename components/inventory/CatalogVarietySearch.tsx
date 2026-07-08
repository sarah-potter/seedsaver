"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { searchCatalogAction } from "@/lib/actions/catalog";
import { wobblySm, shadows } from "@/lib/design-tokens";
import type { Grower, CatalogEntry, Variety } from "@/types/database";
import { Loader2 } from "lucide-react";

export type CatalogEntryWithRelations = CatalogEntry & { varieties: Variety; growers: Grower };

interface CatalogVarietySearchProps {
  commonName: string;
  growerId: string;
  growerName: string;
  varietyName: string;
  onVarietyNameChange: (value: string) => void;
  onSelectEntry: (entry: CatalogEntryWithRelations) => void;
  disabled?: boolean;
}

function normalizeEntry(entry: CatalogEntry & { varieties: Variety | Variety[]; growers: Grower | Grower[] }): CatalogEntryWithRelations | null {
  const variety = Array.isArray(entry.varieties) ? entry.varieties[0] : entry.varieties;
  const grower = Array.isArray(entry.growers) ? entry.growers[0] : entry.growers;
  if (!variety?.variety_name || !grower?.name) return null;
  return { ...entry, varieties: variety, growers: grower };
}

export function CatalogVarietySearch({
  commonName,
  growerId,
  growerName,
  varietyName,
  onVarietyNameChange,
  onSelectEntry,
  disabled,
}: CatalogVarietySearchProps) {
  const [results, setResults] = useState<CatalogEntryWithRelations[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const runSearch = useCallback(
    async (query: string) => {
      if (!growerId || !query.trim()) {
        setResults([]);
        return;
      }
      setIsSearching(true);
      setOpen(true);
      try {
        const data = await searchCatalogAction(growerId, query, commonName.trim() || undefined);
        setResults(
          data
            .map((entry) => normalizeEntry(entry))
            .filter((entry): entry is CatalogEntryWithRelations => entry !== null)
        );
      } catch (err) {
        console.error(err);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [growerId, commonName]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!growerId || !varietyName.trim() || varietyName.trim().length < 2) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(() => {
      runSearch(varietyName);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [varietyName, growerId, commonName, runSearch]);

  const handleSelect = (entry: CatalogEntryWithRelations) => {
    onSelectEntry(entry);
    setOpen(false);
    setResults([]);
  };

  const showResults = open && results.length > 0;
  const showEmpty =
    open && !isSearching && results.length === 0 && varietyName.trim().length >= 2 && growerId;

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
          if (varietyName.trim().length >= 2) setOpen(true);
        }}
        disabled={disabled}
        placeholder={disabled ? "Select a plant and source first" : "e.g. Ellagance Purple"}
        autoComplete="off"
      />

      {isSearching && (
        <div className="flex items-center gap-2 font-body text-sm text-[var(--color-pencil)]/60">
          <Loader2 className="h-4 w-4 animate-spin" />
          Searching {growerName} catalog…
        </div>
      )}

      {showResults && (
        <ul
          className="absolute top-full z-20 mt-1 max-h-64 w-full overflow-y-auto border-2 border-[var(--color-pencil)] bg-white"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          role="listbox"
        >
          {results.map((entry) => (
            <li key={entry.id} role="option">
              <button
                type="button"
                className="flex w-full flex-col px-4 py-3 text-left font-body hover:bg-[var(--color-postit)] border-b border-[var(--color-pencil)]/10 last:border-0"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(entry)}
              >
                <span className="font-heading text-base font-bold">{entry.product_name}</span>
                <span className="text-sm text-[var(--color-pencil)]/70">
                  {entry.varieties.common_name} · {entry.varieties.variety_name}
                </span>
                {entry.germination_rate_pct != null && (
                  <span className="mt-1 inline-block w-fit bg-[var(--color-postit)] px-2 py-0.5 text-xs border border-[var(--color-pencil)]/20 rounded">
                    {entry.germination_rate_pct}% germ
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {showEmpty && (
        <div
          className="absolute top-full z-20 mt-1 w-full border-2 border-[var(--color-pencil)] bg-white p-4 text-center font-body text-sm text-[var(--color-pencil)]/70"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
        >
          <p>Not in our {growerName} catalog yet.</p>
          <p className="mt-1 text-xs">You can still enter the variety manually.</p>
        </div>
      )}
    </div>
  );
}
