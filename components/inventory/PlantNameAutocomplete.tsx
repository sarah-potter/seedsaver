"use client";

import { useMemo } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import type { PlantSpecies } from "@/types/database";

const DATALIST_ID = "plant-species-list";

function matchesQuery(plant: PlantSpecies, query: string): boolean {
  const q = query.toLowerCase();
  if (plant.common_name.toLowerCase().includes(q)) return true;
  if (plant.botanical_name.toLowerCase().includes(q)) return true;
  return plant.aliases.some((alias) => alias.toLowerCase().includes(q));
}

function findPlantByValue(plants: PlantSpecies[], value: string): PlantSpecies | undefined {
  const v = value.trim().toLowerCase();
  if (!v) return undefined;

  return plants.find(
    (plant) =>
      plant.common_name.toLowerCase() === v ||
      plant.botanical_name.toLowerCase() === v ||
      plant.aliases.some((alias) => alias.toLowerCase() === v)
  );
}

interface PlantNameAutocompleteProps {
  plants: PlantSpecies[];
  commonName: string;
  onCommonNameChange: (value: string) => void;
  onPlantSelect: (plant: PlantSpecies) => void;
  required?: boolean;
}

export function PlantNameAutocomplete({
  plants,
  commonName,
  onCommonNameChange,
  onPlantSelect,
  required,
}: PlantNameAutocompleteProps) {
  const filteredPlants = useMemo(() => {
    const q = commonName.trim();
    if (!q) return plants;
    return plants.filter((plant) => matchesQuery(plant, q));
  }, [plants, commonName]);

  const tryResolve = (value: string) => {
    const plant = findPlantByValue(plants, value);
    if (plant) {
      onPlantSelect(plant);
    }
  };

  return (
    <>
      <SketchInput
        label="Plant name"
        name="common_name"
        list={DATALIST_ID}
        value={commonName}
        onChange={(e) => {
          const value = e.target.value;
          onCommonNameChange(value);
          tryResolve(value);
        }}
        onBlur={(e) => tryResolve(e.target.value)}
        required={required}
        autoComplete="off"
      />
      <datalist id={DATALIST_ID}>
        {filteredPlants.flatMap((plant) => [
          <option
            key={`${plant.id}-common`}
            value={plant.common_name}
            label={plant.botanical_name}
          />,
          <option
            key={`${plant.id}-botanical`}
            value={plant.botanical_name}
            label={plant.common_name}
          />,
        ])}
      </datalist>
    </>
  );
}
