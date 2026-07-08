import Link from "next/link";
import { wobbly, shadows } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary";

interface SketchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  href?: string;
}

const baseClasses =
  "inline-flex h-12 items-center justify-center border-[3px] border-[var(--color-gray-900)] px-6 text-lg font-body transition-all duration-100 disabled:opacity-50";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-[var(--color-paper)] text-[var(--color-gray-900)] shadow-[4px_4px_0px_0px_var(--color-gray-900)] hover:bg-[var(--color-primary-500)] hover:text-[var(--color-gray-50)] hover:shadow-[2px_2px_0px_0px_var(--color-gray-900)] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
  secondary:
    "bg-[var(--color-paper)] text-[var(--color-gray-900)] shadow-[4px_4px_0px_0px_var(--color-gray-900)] hover:bg-[var(--color-secondary-500)] hover:text-[var(--color-gray-900)] hover:shadow-[2px_2px_0px_0px_var(--color-gray-900)] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
};

export function SketchButton({
  variant = "primary",
  className,
  href,
  children,
  ...props
}: SketchButtonProps) {
  const classes = cn(baseClasses, variantClasses[variant], className);
  const style = { borderRadius: wobbly, boxShadow: shadows.standard };

  if (href) {
    return (
      <Link href={href} className={classes} style={style}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} style={style} {...props}>
      {children}
    </button>
  );
}
