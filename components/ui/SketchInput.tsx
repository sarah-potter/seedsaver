import { wobblySm } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";

interface SketchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function SketchInput({ label, error, className, id, ...props }: SketchInputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="font-body text-base text-[var(--color-pencil)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "h-12 w-full border-2 border-[var(--color-pencil)] bg-white px-4 font-body text-[var(--color-pencil)] placeholder:text-[var(--color-pencil)]/40",
          "focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/20",
          className
        )}
        style={{ borderRadius: wobblySm }}
        {...props}
      />
      {error && <p className="text-sm text-[var(--color-danger-500)]">{error}</p>}
    </div>
  );
}

interface SketchTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function SketchTextarea({ label, error, className, id, ...props }: SketchTextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="font-body text-base text-[var(--color-pencil)]">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={cn(
          "min-h-24 w-full border-2 border-[var(--color-pencil)] bg-white px-4 py-3 font-body text-[var(--color-pencil)] placeholder:text-[var(--color-pencil)]/40",
          "focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/20",
          className
        )}
        style={{ borderRadius: wobblySm }}
        {...props}
      />
      {error && <p className="text-sm text-[var(--color-danger-500)]">{error}</p>}
    </div>
  );
}

interface SketchSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function SketchSelect({ label, error, className, id, children, ...props }: SketchSelectProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="font-body text-base text-[var(--color-pencil)]">
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={cn(
          "h-12 w-full border-2 border-[var(--color-pencil)] bg-white px-4 font-body text-[var(--color-pencil)]",
          "focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/20",
          className
        )}
        style={{ borderRadius: wobblySm }}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-[var(--color-danger-500)]">{error}</p>}
    </div>
  );
}
