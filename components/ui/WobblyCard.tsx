import { wobbly, wobblyMd, shadows, colors } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

type Decoration = "none" | "tape" | "tack";

interface WobblyCardProps {
  children: React.ReactNode;
  className?: string;
  decoration?: Decoration;
  postIt?: boolean;
  style?: React.CSSProperties;
  rotation?: string;
  interactive?: boolean;
}

export function WobblyCard({
  children,
  className,
  decoration = "none",
  postIt = false,
  style,
  rotation,
  interactive = true,
}: WobblyCardProps) {
  return (
    <div
      className={cn(
        "relative border-2 border-[var(--color-pencil)] bg-white p-6 transition-transform duration-100",
        interactive && "hover:rotate-1",
        rotation,
        className
      )}
      style={{
        borderRadius: wobblyMd,
        boxShadow: shadows.subtle,
        backgroundColor: postIt ? colors.postIt : colors.white,
        ...style,
      }}
    >
      {decoration === "tape" && (
        <div
          className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-1 bg-[var(--color-muted)]/80 border border-[var(--color-pencil)]/20"
          aria-hidden
        />
      )}
      {decoration === "tack" && (
        <div
          className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[var(--color-danger-500)] border-2 border-[var(--color-pencil)]"
          aria-hidden
        />
      )}
      {children}
    </div>
  );
}

interface WobblyCardSmProps {
  children: React.ReactNode;
  className?: string;
  rotation?: string;
}

export function WobblyCardSm({ children, className, rotation }: WobblyCardSmProps) {
  return (
    <div
      className={cn(
        "relative border-2 border-[var(--color-pencil)] bg-white p-4 transition-transform duration-100",
        rotation,
        className
      )}
      style={{
        borderRadius: wobbly,
        boxShadow: shadows.subtle,
      }}
    >
      {children}
    </div>
  );
}
