// ==============================================
// Inbox Client — 3-Column Polymorphic Layout
// ==============================================

"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import {
  getConversationsAction,
  getMessagesAction,
  sendMessageAction,
} from "@/app/actions/inbox-actions";
import { generateChatInsightsAction } from "@/app/actions/dashboard-actions";
import { cn, truncate } from "@/lib/utils";
import {
  MessageSquare,
  Send,
  Brain,
  Loader2,
  Inbox,
  Sparkles,
  ChevronRight,
} from "lucide-react";

interface ConversationItem {
  _id?: { toString(): string };
  participants: { toString(): string }[];
  lastMessage: string | null;
  lastMessageAt: Date | null;
}

interface MessageItem {
  _id?: { toString(): string };
  senderId: { toString(): string };
  content: string;
  createdAt: Date;
}

export default function InboxClient({ userId }: { userId: string }) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConvoId, setActiveConvoId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [insights, setInsights] = useState<{
    bullets: string[];
    agreements: string[];
  } | null>(null);
  const [isSending, startSend] = useTransition();
  const [isLoadingInsights, startInsights] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations on mount
  useEffect(() => {
    async function load() {
      const convos = await getConversationsAction();
      setConversations(convos as ConversationItem[]);
    }
    load();
  }, []);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConvoId) return;
    async function loadMessages() {
      const msgs = await getMessagesAction(activeConvoId!);
      setMessages(msgs as MessageItem[]);
    }
    loadMessages();
    setInsights(null);
  }, [activeConvoId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    if (!newMessage.trim() || !activeConvoId) return;
    startSend(async () => {
      const msg = await sendMessageAction(activeConvoId, newMessage.trim());
      setMessages((prev) => [...prev, msg as MessageItem]);
      setNewMessage("");

      // Auto-generate insights every 5 messages
      const totalMessages = messages.length + 1;
      if (totalMessages % 5 === 0 && totalMessages > 0) {
        generateInsights([...messages, msg as MessageItem]);
      }
    });
  }

  function generateInsights(msgs: MessageItem[]) {
    startInsights(async () => {
      const textArray = msgs.map(
        (m) => `${m.senderId === userId ? "Me" : "Them"}: ${m.content}`,
      );
      const result = await generateChatInsightsAction(textArray);
      setInsights(result);
    });
  }

  const activeConvo = conversations.find(
    (c) => c._id?.toString() === activeConvoId,
  );

  return (
    <div className="flex h-screen bg-zinc-950">
      {/* Column 1: Conversation List */}
      <div className="w-80 border-r border-zinc-800/50 flex flex-col">
        <div className="p-4 border-b border-zinc-800/50">
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-400" />
            Inbox
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-6 text-center">
              <Inbox className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
              <p className="text-xs text-zinc-500">No conversations yet.</p>
            </div>
          ) : (
            conversations.map((convo) => {
              const participantIds = convo.participants.map((p) =>
                p.toString(),
              );
              const otherId = participantIds.find((p) => p !== userId);
              return (
                <button
                  key={convo._id?.toString()}
                  onClick={() => setActiveConvoId(convo._id?.toString() || "")}
                  className={cn(
                    "w-full p-4 text-left border-b border-zinc-800/30 transition-all",
                    activeConvoId === convo._id?.toString()
                      ? "bg-purple-600/10 border-l-2 border-l-purple-500"
                      : "hover:bg-zinc-900/50",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-zinc-200 truncate">
                      User {otherId?.slice(-6)}
                    </span>
                    <ChevronRight className="w-3 h-3 text-zinc-600" />
                  </div>
                  {convo.lastMessage && (
                    <p className="text-xs text-zinc-500 mt-0.5 truncate">
                      {truncate(convo.lastMessage, 50)}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Column 2: Message Thread */}
      <div className="flex-1 flex flex-col">
        {!activeConvoId ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
              <p className="text-sm text-zinc-500">
                Select a conversation to start messaging.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {messages.map((msg) => {
                const isMe = msg.senderId.toString() === userId;
                return (
                  <div
                    key={msg._id?.toString()}
                    className={cn(
                      "flex",
                      isMe ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-md px-4 py-2.5 rounded-2xl text-sm",
                        isMe
                          ? "bg-purple-600 text-white rounded-br-md"
                          : "bg-zinc-800 text-zinc-200 rounded-bl-md",
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-zinc-800/50">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Type a message…"
                  className="flex-1 px-4 py-3 bg-zinc-900/60 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                />
                <button
                  onClick={handleSend}
                  disabled={isSending || !newMessage.trim()}
                  className="p-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-all disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Column 3: Groq Insights Panel */}
      <div className="w-72 border-l border-zinc-800/50 flex flex-col">
        <div className="p-4 border-b border-zinc-800/50">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-400" />
            Groq Insights
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!activeConvoId ? (
            <p className="text-xs text-zinc-600 text-center mt-8">
              Select a conversation to see AI insights.
            </p>
          ) : insights ? (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Key Points
                </h3>
                <ul className="space-y-2">
                  {insights.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="text-xs text-zinc-300 flex items-start gap-2"
                    >
                      <Sparkles className="w-3 h-3 text-purple-400 flex-shrink-0 mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              {insights.agreements.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Agreements
                  </h3>
                  <ul className="space-y-2">
                    {insights.agreements.map((a, i) => (
                      <li
                        key={i}
                        className="text-xs text-emerald-400 flex items-start gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 mt-1" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center mt-8">
              <p className="text-xs text-zinc-600 mb-3">
                AI insights appear automatically every 5 messages.
              </p>
              {messages.length >= 3 && (
                <button
                  onClick={() => generateInsights(messages)}
                  disabled={isLoadingInsights}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-600/15 border border-purple-500/20 text-purple-300 hover:bg-purple-600/25 transition-all disabled:opacity-50 flex items-center gap-1.5 mx-auto"
                >
                  {isLoadingInsights ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Brain className="w-3 h-3" />
                  )}
                  Generate Insights
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
