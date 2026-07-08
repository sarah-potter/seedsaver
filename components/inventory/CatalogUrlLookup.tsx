import { SketchInput } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { lookupCatalogUrlAction } from "@/lib/actions";

export function CatalogUrlLookup() {
  return (
    <form action={lookupCatalogUrlAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <SketchInput
          label="Have a product link?"
          name="url"
          placeholder="Paste a Johnny's, Baker Creek, or Seed Savers URL…"
        />
      </div>
      <SketchButton type="submit" className="h-12 shrink-0 px-6">
        Look up
      </SketchButton>
    </form>
  );
}
