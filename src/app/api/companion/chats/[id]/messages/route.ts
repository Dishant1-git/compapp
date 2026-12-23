import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/dal";
import { listDirectMessages } from "@/lib/companion/connections";

/** New one-to-one messages since `?after=<ISO date>`. Polled by the chat page. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/companion/chats/[id]/messages">) {
  const viewer = await getCurrentUser();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const afterParam = request.nextUrl.searchParams.get("after");
  const after = afterParam ? new Date(afterParam) : undefined;
  if (after && Number.isNaN(+after)) return NextResponse.json({ error: "Bad date" }, { status: 400 });

  const { id } = await ctx.params;
  const messages = await listDirectMessages(id, viewer.id, after);
  // Gone means unmatched or blocked: the page stops polling and says so.
  if (!messages) return NextResponse.json({ error: "Chat not available" }, { status: 404 });

  return NextResponse.json({ messages }, { headers: { "Cache-Control": "no-store" } });
}
