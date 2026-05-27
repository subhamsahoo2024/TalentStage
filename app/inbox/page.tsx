// ==============================================
// Polymorphic Inbox Hub — /inbox
// ==============================================

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import InboxClient from "@/components/inbox-client";

export const metadata = {
  title: "Inbox — TalentStage",
  description: "Unified communication hub.",
};

export default async function InboxPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth");

  return <InboxClient userId={session.user.id} />;
}
