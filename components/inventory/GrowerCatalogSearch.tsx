"use client";

import { useState, useEffect, useRef } from "react";
import { SketchSelect } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { searchCatalogAction } from "@/lib/actions/catalog";
import { wobblySm, shadows } from "@/lib/design-tokens";
import type { Grower, CatalogEntry, Variety } from "@/types/database";
import { Search, Loader2 } from "lucide-react";

interface GrowerCatalogSearchProps {
  growers: Grower[];
  initialGrowerId?: string;
  initialVariety?: string;
  onSelectEntry: (entry: CatalogEntry & { varieties: Variety; growers: Grower }) => void;
  onManualVarietyChange: (variety: string) => void;
}

export function GrowerCatalogSearch({
  growers,
  initialGrowerId = "",
  initialVariety = "",
  onSelectEntry,
  onManualVarietyChange,
}: GrowerCatalogSearchProps) {
  const [growerId, setGrowerId] = useState(initialGrowerId);
  const [query, setQuery] = useState(initialVariety);
  const [results, setResults] = useState<(CatalogEntry & { varieties: Variety; growers: Grower })[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async () => {
    if (!growerId || !query.trim()) return;
    setIsSearching(true);
    setOpen(true);
    try {
      const data = await searchCatalogAction(growerId, query);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="col-span-full grid gap-4 md:grid-cols-2" ref={containerRef}>
      <SketchSelect
        label="Source / Grower"
        value={growerId}
        onChange={(e) => setGrowerId(e.target.value)}
      >
        <option value="">— Unknown / Saved —</option>
        {growers.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </SketchSelect>

      <div className="relative flex flex-col gap-1">
        <label className="font-body text-base text-[var(--color-pencil)]">Variety</label>
        <div className="flex gap-2">
          <input
            type="text"
            className="h-12 w-full border-2 border-[var(--color-pencil)] bg-white px-4 font-body text-[var(--color-pencil)] placeholder:text-[var(--color-pencil)]/40 focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/20"
            style={{ borderRadius: wobblySm }}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              onManualVarietyChange(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="e.g. Ellagance Purple"
          />
          {growerId && (
            <SketchButton
              type="button"
              onClick={handleSearch}
              className="h-12 w-12 shrink-0 p-0 flex items-center justify-center"
              aria-label="Search catalog"
            >
              {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
            </SketchButton>
          )}
        </div>

        {open && results.length > 0 && (
          <ul
            className="absolute top-full z-20 mt-1 max-h-64 w-full overflow-y-auto border-2 border-[var(--color-pencil)] bg-white"
            style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          >
            {results.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className="flex w-full flex-col px-4 py-3 text-left font-body hover:bg-[var(--color-postit)] border-b border-[var(--color-pencil)]/10 last:border-0"
                  onClick={() => {
                    onSelectEntry(entry);
                    setOpen(false);
                    setQuery(entry.varieties.variety_name);
                  }}
                >
                  <span className="font-heading text-base font-bold">{entry.product_name}</span>
                  <span className="text-sm text-[var(--color-pencil)]/70">
                    {entry.varieties.common_name} · {entry.varieties.variety_name}
                  </span>
                  {entry.germination_rate_pct && (
                    <span className="mt-1 inline-block bg-[var(--color-postit)] px-2 py-0.5 text-xs border border-[var(--color-pencil)]/20 rounded">
                      {entry.germination_rate_pct}% germ
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
        
        {open && !isSearching && results.length === 0 && query.trim() && growerId && (
          <div
            className="absolute top-full z-20 mt-1 w-full border-2 border-[var(--color-pencil)] bg-white p-4 text-center font-body text-sm text-[var(--color-pencil)]/70"
            style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          >
            <p>Not found in {growers.find(g => g.id === growerId)?.name} catalog.</p>
            <p className="mt-1 text-xs">We&apos;ll save it as a manual entry for now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
