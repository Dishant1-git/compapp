import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectChat } from "@/components/companion/direct-chat";
import { requireUser } from "@/lib/auth/dal";
import { openChat } from "@/lib/companion/connections";

export const metadata: Metadata = {
  title: "Chat",
};

export default async function ChatPage({ params }: PageProps<"/companion/chats/[id]">) {
  const { id } = await params;
  const viewer = await requireUser(`/companion/chats/${id}`);
  // Only the two people of an accepted connection get in.
  const chat = await openChat(id, viewer.id);
  if (!chat) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-0 sm:px-4 sm:py-6">
      <DirectChat chatId={chat.id} person={chat.person} initial={chat.messages} />
    </div>
  );
}
