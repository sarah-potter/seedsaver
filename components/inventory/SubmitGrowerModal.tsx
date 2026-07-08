"use client";

import { useState } from "react";
import { SketchInput } from "@/components/ui/SketchInput";
import { SketchButton } from "@/components/ui/SketchButton";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { suggestGrowerAction } from "@/lib/actions/growers";
import type { Grower } from "@/types/database";

interface SubmitGrowerModalProps {
  initialName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (grower: Grower) => void;
}

export function SubmitGrowerModal({ initialName, isOpen, onClose, onSuccess }: SubmitGrowerModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    try {
      const grower = await suggestGrowerAction(formData);
      onSuccess(grower as Grower);
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to submit vendor.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-md">
        <WobblyCard decoration="tack" className="bg-[#faf8f5]">
          <h2 className="font-heading text-xl font-bold">Add Missing Vendor</h2>
          <p className="mt-2 font-body text-sm text-[var(--color-pencil)]/80">
            Can&apos;t find them in the list? Add them here. They&apos;ll be available for you instantly and added to the global catalog after review.
          </p>
          
          {error && <p className="mt-2 font-body text-sm font-bold text-[var(--color-danger-500)]">{error}</p>}
          
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <SketchInput
              label="Vendor Name"
              name="name"
              defaultValue={initialName}
              required
            />
            <SketchInput
              label="Website (optional)"
              name="website"
              placeholder="e.g. https://..."
            />
            <SketchInput
              label="Location (optional)"
              name="location"
              placeholder="e.g. Mansfield, MO"
            />
            
            <div className="mt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="font-body hover:underline hover:decoration-wavy hover:text-[var(--color-primary-500)] underline-offset-4"
              >
                Cancel
              </button>
              <SketchButton type="submit" disabled={loading}>
                {loading ? "Saving..." : "Add Vendor"}
              </SketchButton>
            </div>
          </form>
        </WobblyCard>
      </div>
    </div>
  );
}
