import "server-only";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { Connection, type ConnectionDoc } from "@/lib/db/models/companion-connection";
import { CompanionProfile } from "@/lib/db/models/companion-profile";
import { DirectMessage } from "@/lib/db/models/direct-message";
import { User } from "@/lib/db/models/user";
import { ID_RE } from "@/lib/form-utils";
import { toPublicProfile } from "./queries";
import type { PublicProfile } from "./types";
import { isFrontend, remoteCall } from "@/lib/remote";

// ─── Types the pages use ─────────────────────────────────────────────────────

export type Person = PublicProfile & { userId: string; photoUrl: string | null };

export type RequestItem = {
  id: string;
  person: Person;
  note: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
};

export type ChatSummary = {
  id: string;
  person: Person;
  lastMessage: { body: string; mine: boolean; at: string } | null;
  unread: boolean;
};

export type DirectChatMessage = { id: string; body: string; mine: boolean; createdAt: string };

type Lean<T> = T & { _id: Types.ObjectId };

// ─── Helpers ─────────────────────────────────────────────────────────────────

const other = (c: ConnectionDoc, me: string) => String(String(c.from) === me ? c.to : c.from);

/** The public profile of each user id given, keyed by user id. Suspended accounts are left out. */
async function peopleById(userIds: string[]) {
  const [users, profiles] = await Promise.all([
    User.find({ _id: { $in: userIds }, status: "active" }).select("name").lean(),
    CompanionProfile.find({ user: { $in: userIds }, status: "active" }).lean(),
  ]);
  const names = new Map(users.map((u) => [String(u._id), u.name]));
  const people = new Map<string, Person>();
  for (const p of profiles) {
    const name = names.get(String(p.user));
    if (!name) continue;
    const profile = toPublicProfile(p, name);
    people.set(String(p.user), { ...profile, userId: String(p.user), photoUrl: profile.photos[0]?.url ?? null });
  }
  return people;
}

/** Has `me` got messages they haven't seen yet in this chat? */
function hasUnread(c: Lean<ConnectionDoc>, me: string) {
  const last = c.lastMessage;
  if (!last?.at || String(last.sender) === me) return false;
  const readAt = String(c.from) === me ? c.fromReadAt : c.toReadAt;
  return !readAt || readAt < last.at;
}

/** The accepted connection with this id, if `me` is one of its two people. */
async function myChat(connectionId: string, me: string) {
  if (!ID_RE.test(connectionId)) return null;
  return Connection.findOne({ _id: connectionId, status: "accepted", $or: [{ from: me }, { to: me }] }).lean();
}

/** Remember that `me` has seen this chat up to now. */
async function markRead(c: Lean<ConnectionDoc>, me: string) {
  const field = String(c.from) === me ? "fromReadAt" : "toReadAt";
  await Connection.updateOne({ _id: c._id }, { [field]: new Date() });
}

// ─── Queries ─────────────────────────────────────────────────────────────────

/** Requests waiting for my answer, and the ones I've sent. Newest first. */
export async function getRequests(userId: string): Promise<{ incoming: RequestItem[]; sent: RequestItem[] }> {
  if (isFrontend()) return remoteCall("companion/connections.getRequests", [userId]);
  await connectDB();
  const [incoming, sent] = await Promise.all([
    Connection.find({ to: userId, status: "pending" }).sort({ createdAt: -1 }).limit(100).lean(),
    Connection.find({ from: userId, status: { $in: ["pending", "declined"] } }).sort({ createdAt: -1 }).limit(100).lean(),
  ]);
  const people = await peopleById([...incoming, ...sent].map((c) => other(c, userId)));

  const toItem = (c: Lean<ConnectionDoc>): RequestItem | null => {
    const person = people.get(other(c, userId));
    if (!person) return null;
    return {
      id: String(c._id),
      person,
      note: c.note ?? "",
      status: c.status as RequestItem["status"],
      createdAt: c.createdAt.toISOString(),
    };
  };
  return {
    incoming: incoming.map(toItem).filter((r) => r !== null),
    sent: sent.map(toItem).filter((r) => r !== null),
  };
}

/** Everyone I can chat with, the most recent conversation first. */
export async function getChatList(userId: string): Promise<ChatSummary[]> {
  if (isFrontend()) return remoteCall("companion/connections.getChatList", [userId]);
  await connectDB();
  const chats = await Connection.find({ status: "accepted", $or: [{ from: userId }, { to: userId }] })
    .sort({ "lastMessage.at": -1, respondedAt: -1 })
    .limit(200)
    .lean();
  const people = await peopleById(chats.map((c) => other(c, userId)));

  return chats.flatMap((c) => {
    const person = people.get(other(c, userId));
    if (!person) return [];
    const last = c.lastMessage;
    return [
      {
        id: String(c._id),
        person,
        lastMessage: last?.at
          ? { body: last.body ?? "", mine: String(last.sender) === userId, at: last.at.toISOString() }
          : null,
        unread: hasUnread(c, userId),
      },
    ];
  });
}

/** One chat with its latest messages, or null if it isn't mine (or isn't accepted). Marks it read. */
export async function openChat(
  connectionId: string,
  userId: string,
): Promise<{ id: string; person: Person; messages: DirectChatMessage[] } | null> {
  if (isFrontend()) return remoteCall("companion/connections.openChat", [connectionId, userId]);
  await connectDB();
  const chat = await myChat(connectionId, userId);
  if (!chat) return null;
  const person = (await peopleById([other(chat, userId)])).get(other(chat, userId));
  if (!person) return null;

  const [messages] = await Promise.all([listDirectMessages(connectionId, userId), markRead(chat, userId)]);
  return { id: String(chat._id), person, messages: messages ?? [] };
}

/**
 * Messages in a chat, oldest first: the latest 200, or only those after `after`
 * when the chat page polls for new ones. Null if the chat isn't mine.
 */
export async function listDirectMessages(
  connectionId: string,
  userId: string,
  after?: Date,
): Promise<DirectChatMessage[] | null> {
  if (isFrontend()) return remoteCall("companion/connections.listDirectMessages", [connectionId, userId, after]);
  await connectDB();
  const chat = await myChat(connectionId, userId);
  if (!chat) return null;

  const query = { connection: chat._id, ...(after ? { createdAt: { $gt: after } } : {}) };
  const messages = await DirectMessage.find(query)
    .sort({ createdAt: after ? 1 : -1 })
    .limit(200)
    .lean();
  if (!after) messages.reverse();
  // New messages arrived while they were looking: they've seen them.
  if (after && messages.length) await markRead(chat, userId);

  return messages.map((m) => ({
    id: String(m._id),
    body: m.body,
    mine: String(m.sender) === userId,
    createdAt: m.createdAt.toISOString(),
  }));
}

/**
 * Counts for the Companion tab bar. Null when the user's profile isn't live yet,
 * so the tab bar stays hidden during sign-up.
 */
export async function getCompanionBadges(userId: string): Promise<{ requests: number; unread: number } | null> {
  if (isFrontend()) return remoteCall("companion/connections.getCompanionBadges", [userId]);
  await connectDB();
  const live = await CompanionProfile.exists({ user: userId, status: "active", "selfie.status": "verified" });
  if (!live) return null;

  const [requests, chats] = await Promise.all([
    Connection.countDocuments({ to: userId, status: "pending" }),
    Connection.find({ status: "accepted", $or: [{ from: userId }, { to: userId }], "lastMessage.at": { $exists: true } })
      .select("from to lastMessage fromReadAt toReadAt")
      .lean(),
  ]);
  return { requests, unread: chats.filter((c) => hasUnread(c, userId)).length };
}
