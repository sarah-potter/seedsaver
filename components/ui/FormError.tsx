import { wobblySm } from "@/lib/design-tokens";

export function FormError({ message }: { message: string }) {
  return (
    <div
      className="border-2 border-[var(--color-danger-500)] bg-[var(--color-danger-500)]/10 px-4 py-3 font-body text-[var(--color-danger-500)]"
      style={{ borderRadius: wobblySm }}
      role="alert"
    >
      {message}
    </div>
  );
}
