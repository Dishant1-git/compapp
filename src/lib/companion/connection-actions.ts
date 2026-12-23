"use server";

import { getCurrentUser } from "@/lib/auth/dal";
import { connectDB } from "@/lib/db/mongoose";
import { Connection, pairKey } from "@/lib/db/models/companion-connection";
import { CompanionProfile } from "@/lib/db/models/companion-profile";
import { DirectMessage } from "@/lib/db/models/direct-message";
import { User } from "@/lib/db/models/user";
import { ID_RE } from "@/lib/form-utils";
import { notify } from "@/lib/notifications";
import { revalidatePath } from "@/lib/revalidate";
import { firstName } from "@/lib/trips/format";
import type { ActionResult } from "./types";
import { isFrontend, remoteAction } from "@/lib/remote";

const fail = (error: string) => ({ ok: false as const, error });
const SIGNED_OUT = "Your session ended. Refresh the page and log in again.";
const NOT_FOUND = "This request is no longer available.";

const MAX_NOTE = 200;
const MAX_MESSAGE = 1000;

/** Only live, photo-verified profiles can take part. */
const LIVE = { status: "active", "selfie.status": "verified" } as const;

function refreshCompanion() {
  revalidatePath("/companion", "layout");
}

// ─── Asking for permission to chat ───────────────────────────────────────────

/**
 * Ask someone if they'd like to chat. They get a notification and decide; no
 * message can be sent until they accept. Needs an active subscription.
 */
export async function sendRequest(profileId: string, note: string): Promise<ActionResult> {
  if (isFrontend()) return remoteAction("companion/connection-actions.sendRequest", [profileId, note]);
  const viewer = await getCurrentUser();
  if (!viewer) return fail(SIGNED_OUT);
  if (!ID_RE.test(String(profileId))) return fail("This profile is no longer available.");

  await connectDB();
  const [me, them] = await Promise.all([
    CompanionProfile.findOne({ user: viewer.id, ...LIVE }).select("subscription").lean(),
    CompanionProfile.findOne({ _id: profileId, ...LIVE }).select("user").lean(),
  ]);
  if (!me) return fail("Finish your Companion profile first.");
  if (!them || String(them.user) === viewer.id) return fail("This profile is no longer available.");
  if (!me.subscription?.until || me.subscription.until <= new Date()) {
    return fail("Choose a subscription to send requests.");
  }
  const owner = await User.exists({ _id: them.user, status: "active" });
  if (!owner) return fail("This profile is no longer available.");

  const text = String(note ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_NOTE);
  try {
    await Connection.create({
      from: viewer.id,
      to: them.user,
      pair: pairKey(viewer.id, String(them.user)),
      note: text || undefined,
    });
  } catch (error) {
    // The unique `pair` index: these two already have a connection.
    if ((error as { code?: number }).code === 11000) return fail("You've already sent a request to this person.");
    throw error;
  }

  await notify(them.user, {
    title: `${firstName(viewer.name)} would like to chat with you`,
    body: text ? `“${text}”` : "Have a look and decide if you'd like to talk.",
    href: "/companion/requests",
  });
  refreshCompanion();
  return { ok: true };
}

/** Say yes or no to a request I received. Saying yes opens the chat for both. */
export async function answerRequest(connectionId: string, accept: boolean): Promise<ActionResult> {
  if (isFrontend()) return remoteAction("companion/connection-actions.answerRequest", [connectionId, accept]);
  const viewer = await getCurrentUser();
  if (!viewer) return fail(SIGNED_OUT);
  if (!ID_RE.test(String(connectionId))) return fail(NOT_FOUND);

  await connectDB();
  const connection = await Connection.findOneAndUpdate(
    { _id: connectionId, to: viewer.id, status: "pending" },
    { status: accept ? "accepted" : "declined", respondedAt: new Date() },
    { returnDocument: "after" },
  ).lean();
  if (!connection) return fail(NOT_FOUND);

  // A "no" is quiet: the sender only sees it on their Requests page.
  if (accept) {
    await notify(connection.from, {
      title: `${firstName(viewer.name)} accepted your request`,
      body: "You can chat now. Say hello!",
      href: `/companion/chats/${connection._id}`,
    });
  }
  refreshCompanion();
  return { ok: true };
}

/** Take back a request I sent that hasn't been answered yet. */
export async function cancelRequest(connectionId: string): Promise<ActionResult> {
  if (isFrontend()) return remoteAction("companion/connection-actions.cancelRequest", [connectionId]);
  const viewer = await getCurrentUser();
  if (!viewer) return fail(SIGNED_OUT);
  if (!ID_RE.test(String(connectionId))) return fail(NOT_FOUND);

  await connectDB();
  const { deletedCount } = await Connection.deleteOne({ _id: connectionId, from: viewer.id, status: "pending" });
  if (!deletedCount) return fail(NOT_FOUND);
  refreshCompanion();
  return { ok: true };
}

// ─── Chatting ────────────────────────────────────────────────────────────────

/** Send a message in an accepted chat. */
export async function sendDirectMessage(connectionId: string, body: string): Promise<ActionResult> {
  if (isFrontend()) return remoteAction("companion/connection-actions.sendDirectMessage", [connectionId, body]);
  const viewer = await getCurrentUser();
  if (!viewer) return fail(SIGNED_OUT);
  if (!ID_RE.test(String(connectionId))) return fail("This chat is no longer available.");

  const text = String(body ?? "").trim().slice(0, MAX_MESSAGE);
  if (!text) return fail("Write a message first.");

  await connectDB();
  const chat = await Connection.findOne({
    _id: connectionId,
    status: "accepted",
    $or: [{ from: viewer.id }, { to: viewer.id }],
  }).lean();
  if (!chat) return fail("This chat is no longer available.");

  const message = await DirectMessage.create({ connection: chat._id, sender: viewer.id, body: text });
  const mySide = String(chat.from) === viewer.id ? "fromReadAt" : "toReadAt";
  await Connection.updateOne(
    { _id: chat._id },
    { lastMessage: { body: text.slice(0, 120), sender: viewer.id, at: message.createdAt }, [mySide]: message.createdAt },
  );
  return { ok: true };
}

/**
 * Block the other person in a chat or request. They disappear from each other's
 * requests, chats and Discover, for good, and can't ask again.
 */
export async function blockPerson(connectionId: string): Promise<ActionResult> {
  if (isFrontend()) return remoteAction("companion/connection-actions.blockPerson", [connectionId]);
  const viewer = await getCurrentUser();
  if (!viewer) return fail(SIGNED_OUT);
  if (!ID_RE.test(String(connectionId))) return fail(NOT_FOUND);

  await connectDB();
  const { matchedCount } = await Connection.updateOne(
    { _id: connectionId, status: { $ne: "blocked" }, $or: [{ from: viewer.id }, { to: viewer.id }] },
    { status: "blocked", blockedBy: viewer.id },
  );
  if (!matchedCount) return fail(NOT_FOUND);
  refreshCompanion();
  return { ok: true };
}
