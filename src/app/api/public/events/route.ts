import { getDbRevision, subscribeDbRevision } from "@/server/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const sendRevision = (revision: number) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ revision })}\n\n`));
        } catch {
          cleanup();
        }
      };

      // Send initial revision immediately on connect
      sendRevision(getDbRevision());

      const unsubscribe = subscribeDbRevision((revision) => {
        sendRevision(revision);
      });

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          cleanup();
        }
      }, 25000);

      cleanup = () => {
        unsubscribe();
        clearInterval(heartbeat);
        try {
          controller.close();
        } catch {}
      };

      request.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
