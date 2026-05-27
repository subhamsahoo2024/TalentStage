// ==============================================
// Inbox Server Actions
// ==============================================

"use server";

import { getCollection } from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import type { MessageThread, Message } from "@/types";

// ---------- Get or Create Conversation ----------

export async function getOrCreateConversationAction(otherUserId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const myId = new ObjectId(session.user.id);
  const otherUserObjectId = new ObjectId(otherUserId);

  const threadsCollection = await getCollection<MessageThread>("messages");

  // Try to find existing conversation
  const existing = await threadsCollection.findOne({
    participants: { $all: [myId, otherUserObjectId] },
  });

  if (existing) {
    // Get latest messages
    const messagesCollection = await getCollection<Message>("messages");
    const messages = await messagesCollection
      .find({ threadId: existing._id })
      .sort({ createdAt: 1 })
      .toArray();
    return { ...existing, messages };
  }

  // Create new thread
  const threadData = {
    participants: [myId, otherUserObjectId],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const threadResult = await threadsCollection.insertOne(threadData as any);

  return {
    _id: threadResult.insertedId,
    ...threadData,
    messages: [],
  };
}

// ---------- Get Conversations ----------

export async function getConversationsAction() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const threadsCollection = await getCollection<MessageThread>("messages");

  const threads = await threadsCollection
    .find({ participants: new ObjectId(session.user.id) })
    .sort({ lastMessageAt: -1 })
    .toArray();

  return threads;
}

// ---------- Get Messages ----------

export async function getMessagesAction(conversationId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const messagesCollection = await getCollection<Message>("messages");

  return await messagesCollection
    .find({ threadId: new ObjectId(conversationId) })
    .sort({ createdAt: 1 })
    .toArray();
}

// ---------- Send Message ----------

export async function sendMessageAction(
  conversationId: string,
  content: string,
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const messagesCollection = await getCollection<Message>("messages");
  const threadsCollection = await getCollection<MessageThread>("messages");

  const threadObjectId = new ObjectId(conversationId);

  // Get the thread to find recipient
  const thread = await threadsCollection.findOne({ _id: threadObjectId });
  if (!thread) throw new Error("Thread not found");

  const recipientId = thread.participants.find(
    (p) => p.toString() !== session.user!.id,
  );

  // Create message
  const messageData = {
    threadId: threadObjectId,
    senderId: new ObjectId(session.user.id),
    recipientId: recipientId,
    content,
    isSystemMessage: false,
    createdAt: new Date(),
  };

  const messageResult = await messagesCollection.insertOne(messageData as any);

  // Update thread with last message
  await threadsCollection.updateOne(
    { _id: threadObjectId },
    {
      $set: {
        lastMessage: content,
        lastMessageAt: new Date(),
        updatedAt: new Date(),
      },
    },
  );

  revalidatePath("/inbox");
  return { id: messageResult.insertedId.toString(), ...messageData };
}
