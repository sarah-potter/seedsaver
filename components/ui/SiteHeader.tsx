import Link from "next/link";
import { Sprout } from "lucide-react";
import { SketchButton } from "./SketchButton";

interface SiteHeaderProps {
  user?: { display_name: string; username: string } | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  return (
    <header className="border-b-2 border-dashed border-[#2d2d2d]/30 px-6 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center border-2 border-[#2d2d2d] bg-[#fff9c4] -rotate-2 group-hover:rotate-1 transition-transform duration-100"
            style={{ borderRadius: "255px 15px 225px 15px / 15px 225px 15px 255px" }}>
            <Sprout className="h-5 w-5 text-[#2d2d2d]" strokeWidth={2.5} />
          </div>
          <span className="font-heading text-2xl font-bold text-[#2d2d2d]">Seedz</span>
        </Link>

        <nav className="flex items-center gap-3 font-body text-lg">
          <Link href="/growers" className="hover:underline decoration-wavy decoration-[#ff4d4d] underline-offset-4">
            Growers
          </Link>
          {user ? (
            <>
              <Link href="/inventory" className="hover:underline decoration-wavy decoration-[#ff4d4d] underline-offset-4">
                My Packets
              </Link>
              <Link href={`/u/${user.username}`} className="hover:underline decoration-wavy decoration-[#ff4d4d] underline-offset-4">
                @{user.username}
              </Link>
              <SketchButton href="/profile" variant="secondary" className="h-10 px-4 text-base">
                Profile
              </SketchButton>
            </>
          ) : (
            <>
              <SketchButton href="/login" variant="secondary" className="h-10 px-4 text-base">
                Log in
              </SketchButton>
              <SketchButton href="/signup" className="h-10 px-4 text-base">
                Sign up
              </SketchButton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
