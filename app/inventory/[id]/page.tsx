import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { PacketDetail } from "@/components/inventory/PacketDetail";
import { PhotoUpload } from "@/components/inventory/PhotoUpload";
import { getCurrentUserProfile, getPacketById } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { deleteSeedPacketAction } from "@/lib/actions";
import { SketchButton } from "@/components/ui/SketchButton";

export default async function PacketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const packet = await getPacketById(id);
  if (!packet) notFound();

  const isOwner = user?.id === packet.user_id;
  const isPublic = packet.visibility === "profile_visible";

  if (!isOwner && !isPublic) notFound();

  const profile = user ? await getCurrentUserProfile() : null;

  return (
    <>
      <SiteHeader user={profile} />
      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-[800px]">
          <Link
            href={isOwner ? "/inventory" : "/"}
            className="font-body hover:text-[var(--color-primary-500)] hover:underline hover:decoration-wavy underline-offset-4"
          >
            ← Back
          </Link>
          <div className="mt-6">
            <PacketDetail packet={packet} isOwner={isOwner} />
          </div>
          {isOwner && (
            <div className="mt-8 flex justify-end gap-4">
              <form action={deleteSeedPacketAction}>
                <input type="hidden" name="packetId" value={packet.id} />
                <button type="submit" className="flex h-12 items-center font-body text-lg text-[var(--color-danger-500)] hover:underline decoration-wavy underline-offset-4">
                  Delete packet
                </button>
              </form>
              <SketchButton href={`/inventory/${packet.id}/edit`}>
                Edit packet
              </SketchButton>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
