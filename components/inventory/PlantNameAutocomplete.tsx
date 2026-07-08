"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { wobblySm, shadows } from "@/lib/design-tokens";
import type { PlantSpecies } from "@/types/database";

function matchesQuery(plant: PlantSpecies, query: string): boolean {
  const q = query.toLowerCase();
  if (plant.common_name.toLowerCase().includes(q)) return true;
  if (plant.botanical_name.toLowerCase().includes(q)) return true;
  return plant.aliases.some((alias) => alias.toLowerCase().includes(q));
}

interface PlantNameAutocompleteProps {
  plants: PlantSpecies[];
  commonName: string;
  onCommonNameChange: (value: string) => void;
  onPlantSelect: (plant: PlantSpecies) => void;
  required?: boolean;
  disabled?: boolean;
}

export function PlantNameAutocomplete({
  plants = [],
  commonName,
  onCommonNameChange,
  onPlantSelect,
  required,
  disabled,
}: PlantNameAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredPlants = useMemo(() => {
    const q = commonName.trim();
    if (!q) return [];
    return plants.filter((plant) => matchesQuery(plant, q));
  }, [plants, commonName]);

  const showSuggestions = open && commonName.trim().length > 0 && filteredPlants.length > 0 && !disabled;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (plant: PlantSpecies) => {
    onPlantSelect(plant);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1">
      <SketchInput
        label="Plant name"
        name="common_name"
        value={commonName}
        onChange={(e) => {
          onCommonNameChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (commonName.trim()) setOpen(true);
        }}
        required={required}
        disabled={disabled}
        autoComplete="off"
      />
      {showSuggestions && (
        <ul
          className="absolute top-full z-20 mt-1 max-h-48 w-full overflow-y-auto border-2 border-[#2d2d2d] bg-white"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
          role="listbox"
        >
          {filteredPlants.map((plant) => (
            <li key={plant.id} role="option">
              <button
                type="button"
                className="flex w-full flex-col px-4 py-2 text-left font-body hover:bg-[#fff9c4]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(plant)}
              >
                <span className="font-heading text-base font-bold">{plant.common_name}</span>
                <span className="text-sm text-[#2d2d2d]/60 italic">{plant.botanical_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
