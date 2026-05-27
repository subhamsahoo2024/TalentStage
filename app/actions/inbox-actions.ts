// ==============================================
// Inbox Server Actions
// ==============================================

"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// ---------- Get or Create Conversation ----------

export async function getOrCreateConversationAction(otherUserId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const myId = session.user.id;

  // Try to find existing conversation
  const existing = await prisma.conversation.findFirst({
    where: {
      AND: [
        { participantIds: { has: myId } },
        { participantIds: { has: otherUserId } },
      ],
    },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  if (existing) return existing;

  // Create new
  const conversation = await prisma.conversation.create({
    data: {
      participantIds: [myId, otherUserId],
    },
    include: { messages: true },
  });

  return conversation;
}

// ---------- Get Conversations ----------

export async function getConversationsAction() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return prisma.conversation.findMany({
    where: { participantIds: { has: session.user.id } },
    include: {
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { lastMessageAt: "desc" },
  });
}

// ---------- Get Messages ----------

export async function getMessagesAction(conversationId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });
}

// ---------- Send Message ----------

export async function sendMessageAction(
  conversationId: string,
  content: string
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: session.user.id,
      content,
    },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: {
      lastMessage: content,
      lastMessageAt: new Date(),
    },
  });

  revalidatePath("/inbox");
  return message;
}
