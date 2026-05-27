// ==============================================
// Navbar Component — Global Navigation Header
// ==============================================
// Premium dark-mode header with emerald accents.
// Displays branding, navigation links, auth state.

import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { Zap, MessageSquare, Settings, LogOut } from "lucide-react";
import { getCollection } from "@/lib/mongodb";
import { UserProfile } from "@/types";
import { ObjectId } from "mongodb";

export default async function Navbar() {
  const session = await auth();

  let userProfile = null;
  if (session?.user?.id) {
    const profilesCollection = await getCollection<UserProfile>("profiles");
    userProfile = await profilesCollection.findOne({
      _id: new ObjectId(session.user.id),
    });
  }

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950 border-b border-zinc-800 backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Left: Branding */}
        <Link
          href="/"
          className="flex items-center gap-3 hover:opacity-80 transition"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            TalentStage
          </span>
        </Link>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/projects"
            className="text-zinc-400 hover:text-emerald-400 transition font-medium text-sm"
          >
            Marketplace
          </Link>
          {session?.user && (
            <>
              <Link
                href="/dashboard"
                className="text-zinc-400 hover:text-emerald-400 transition font-medium text-sm"
              >
                Dashboard
              </Link>
              <Link
                href="/inbox"
                className="text-zinc-400 hover:text-emerald-400 transition font-medium text-sm"
              >
                Inbox
              </Link>
            </>
          )}
        </div>

        {/* Right: Auth Actions & Profile */}
        <div className="flex items-center gap-4">
          {session?.user ? (
            <>
              {/* Quick Actions */}
              <Link
                href="/inbox"
                className="text-zinc-400 hover:text-emerald-400 transition p-2 hover:bg-zinc-900 rounded-lg"
              >
                <MessageSquare className="w-5 h-5" />
              </Link>

              {/* User Profile Avatar */}
              <Link
                href="/dashboard"
                className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-900 transition group"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center text-xs font-bold text-zinc-950">
                  {userProfile?.fullName?.charAt(0)?.toUpperCase() ||
                    session.user.email?.charAt(0)?.toUpperCase() ||
                    "U"}
                </div>
                <span className="text-sm font-medium text-zinc-300 group-hover:text-white transition hidden sm:inline">
                  {userProfile?.fullName || "Profile"}
                </span>
              </Link>

              {/* Sign Out */}
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
                className="inline"
              >
                <button
                  type="submit"
                  className="text-zinc-400 hover:text-red-400 transition p-2 hover:bg-zinc-900 rounded-lg"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="text-zinc-300 hover:text-white transition font-medium text-sm"
              >
                Sign In
              </Link>
              <Link
                href="/auth"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition shadow-lg shadow-emerald-600/20"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
