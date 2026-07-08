"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { lookupCatalogUrlAction } from "@/lib/actions";
import { wobblySm, shadows } from "@/lib/design-tokens";

export function CatalogUrlImportLink() {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [isPending, startTransition] = useTransition();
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

  const handleImport = () => {
    if (!url.trim()) return;
    const formData = new FormData();
    formData.set("url", url.trim());
    startTransition(() => {
      lookupCatalogUrlAction(formData);
    });
  };

  return (
    <div ref={containerRef} className="relative mt-4 border-t-2 border-dashed border-[var(--color-pencil)]/20 pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="font-body text-sm text-[var(--color-pencil)]/60 hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4"
      >
        Have a product page link? Import automatically
      </button>

      {open && (
        <div
          className="absolute bottom-full left-0 z-30 mb-2 w-full max-w-md border-2 border-[var(--color-pencil)] bg-white p-4"
          style={{ borderRadius: wobblySm, boxShadow: shadows.standard }}
        >
          <p className="mb-3 font-body text-sm text-[var(--color-pencil)]/70">
            Paste a product URL from any seed vendor and we&apos;ll pull in the details.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <SketchInput
                label="Product URL"
                name="catalog_import_url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://…"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleImport();
                  }
                }}
              />
            </div>
            <SketchButton
              type="button"
              onClick={handleImport}
              disabled={isPending || !url.trim()}
              className="h-12 shrink-0 px-4 text-base"
            >
              {isPending ? "Importing…" : "Import"}
            </SketchButton>
          </div>
        </div>
      )}
    </div>
  );
}
