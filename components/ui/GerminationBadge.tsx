import { wobblySm, colors } from "@/lib/design-tokens";
import { formatGerminationRate } from "@/lib/utils";

interface GerminationBadgeProps {
  rate: number | null | undefined;
  growerName?: string;
  testDate?: string | null;
  className?: string;
}

export function GerminationBadge({ rate, growerName, testDate, className }: GerminationBadgeProps) {
  if (rate == null) return null;

  return (
    <div
      className={className}
      style={{
        borderRadius: wobblySm,
        backgroundColor: colors.postIt,
        border: "2px dashed var(--color-pencil)",
        padding: "6px 10px",
      }}
    >
      <span className="font-heading text-sm font-bold text-[var(--color-pencil)]">
        {formatGerminationRate(rate)} germ
      </span>
      {growerName && (
        <span className="block font-body text-xs text-[var(--color-pencil)]/70">
          from {growerName}
          {testDate && ` · tested ${new Date(testDate).toLocaleDateString()}`}
        </span>
      )}
    </div>
  );
}

interface SwapBadgeProps {
  className?: string;
}

export function SwapBadge({ className }: SwapBadgeProps) {
  return (
    <span
      className={className}
      style={{
        borderRadius: wobblySm,
        backgroundColor: colors.accent,
        color: "white",
        border: "2px solid var(--color-pencil)",
        padding: "2px 8px",
        fontSize: "0.75rem",
        fontWeight: 700,
        display: "inline-block",
        transform: "rotate(-2deg)",
      }}
    >
      swap!
    </span>
  );
}
