import Link from "next/link";
import { loginAction } from "@/lib/actions";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchInput } from "@/components/ui/SketchInput";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <WobblyCard decoration="tape" className="w-full max-w-md">
          <h1 className="font-heading text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 font-body text-[var(--color-pencil)]/70">Log in to your seed catalog</p>

          <form action={loginAction} className="mt-8 space-y-4">
            {params.redirect && (
              <input type="hidden" name="redirect" value={params.redirect} />
            )}
            <SketchInput label="Email" name="email" type="email" required autoComplete="email" />
            <SketchInput label="Password" name="password" type="password" required autoComplete="current-password" />
            {params.error && <p className="text-[var(--color-danger-500)]">{params.error}</p>}
            <SketchButton type="submit" className="w-full">
              Log in
            </SketchButton>
          </form>

          <p className="mt-6 text-center font-body">
            New here?{" "}
            <Link href="/signup" className="hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4">
              Sign up
            </Link>
          </p>
        </WobblyCard>
      </main>
    </>
  );
}
