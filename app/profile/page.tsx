import { SiteHeader } from "@/components/ui/SiteHeader";
import { WobblyCard } from "@/components/ui/WobblyCard";
import { SketchButton } from "@/components/ui/SketchButton";
import { SketchInput, SketchTextarea } from "@/components/ui/SketchInput";
import { getCurrentUserProfile } from "@/lib/queries";
import { updateProfileAction, logoutAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ onboarding?: string; error?: string }>;
}) {
  const profile = await getCurrentUserProfile();
  if (!profile) redirect("/login");

  const params = await searchParams;
  const isOnboarding = params.onboarding === "1";

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[1600px]">
          <WobblyCard decoration={isOnboarding ? "tape" : "none"}>
            <h1 className="font-heading text-3xl font-bold">
              {isOnboarding ? "Set up your profile" : "Edit profile"}
            </h1>
            {isOnboarding && (
              <p className="mt-2 font-body text-[var(--color-pencil)]/70">
                Pick a username — this is how other gardeners will find your catalog.
              </p>
            )}

            <form action={updateProfileAction} className="mt-8 space-y-4">
              <SketchInput
                label="Username"
                name="username"
                defaultValue={profile.username}
                required
                pattern="[a-z0-9_-]+"
                title="Lowercase letters, numbers, hyphens, underscores"
              />
              <SketchInput
                label="Display name"
                name="display_name"
                defaultValue={profile.display_name}
                required
              />
              <SketchInput
                label="Location"
                name="location"
                defaultValue={profile.location ?? ""}
                placeholder="e.g. Portland, OR"
              />
              <SketchInput
                label="USDA zone"
                name="usda_zone"
                defaultValue={profile.usda_zone ?? ""}
                placeholder="e.g. 8b"
              />
              <SketchTextarea
                label="Bio"
                name="bio"
                defaultValue={profile.bio ?? ""}
                placeholder="Tell fellow gardeners about your garden…"
              />
              {params.error && <p className="text-[var(--color-danger-500)]">{params.error}</p>}
              <SketchButton type="submit" className="w-full">
                Save profile
              </SketchButton>
            </form>

            <form action={logoutAction} className="mt-6">
              <SketchButton type="submit" variant="secondary" className="w-full">
                Log out
              </SketchButton>
            </form>
          </WobblyCard>
        </div>
      </main>
    </>
  );
}
