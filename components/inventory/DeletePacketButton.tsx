"use client";

import { Trash2 } from "lucide-react";
import { deleteSeedPacketAction } from "@/lib/actions";

export function DeletePacketButton({ packetId }: { packetId: string }) {
  return (
    <form
      action={deleteSeedPacketAction}
      onSubmit={(e) => {
        if (!confirm("Delete this packet? This can't be undone.")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="packetId" value={packetId} />
      <button
        type="submit"
        className="flex h-12 items-center gap-1.5 font-body text-lg text-[var(--color-danger-500)] hover:underline decoration-wavy underline-offset-4"
      >
        <Trash2 className="h-5 w-5" strokeWidth={2.5} />
        Delete
      </button>
    </form>
  );
}
