import Link from "next/link";
import { signupAction } from "@/lib/actions";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchInput } from "@/components/ui/SketchInput";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <WobblyCard decoration="tack" className="w-full max-w-md -rotate-1">
          <h1 className="font-heading text-3xl font-bold">Join Seedz</h1>
          <p className="mt-2 font-body text-[var(--color-pencil)]/70">Start cataloging your seed packets</p>

          <form action={signupAction} className="mt-8 space-y-4">
            <SketchInput label="Display name" name="displayName" required autoComplete="name" />
            <SketchInput label="Email" name="email" type="email" required autoComplete="email" />
            <SketchInput label="Password" name="password" type="password" required autoComplete="new-password" />
            {params.error && <p className="text-[var(--color-danger-500)]">{params.error}</p>}
            <SketchButton type="submit" className="w-full">
              Create account
            </SketchButton>
          </form>

          <p className="mt-6 text-center font-body">
            Already have an account?{" "}
            <Link href="/login" className="hover:text-[var(--color-primary-500)] hover:underline decoration-wavy underline-offset-4">
              Log in
            </Link>
          </p>
        </WobblyCard>
      </main>
    </>
  );
}
