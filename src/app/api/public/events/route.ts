import { getDbRevisionAsync, getStorageMode, subscribeDbRevision } from "@/server/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  let cleanup = () => {};
  let lastSentRevision = 0;

  const stream = new ReadableStream({
    async start(controller) {
      const sendRevision = (revision: number) => {
        if (revision <= lastSentRevision) return;
        lastSentRevision = revision;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ revision })}\n\n`));
        } catch {
          cleanup();
        }
      };

      const initialRev = await getDbRevisionAsync();
      sendRevision(initialRev);

      const unsubscribe = subscribeDbRevision((revision) => {
        sendRevision(revision);
      });

      const isKv = getStorageMode() === "upstash-kv";
      const kvPollInterval = isKv
        ? setInterval(async () => {
            try {
              const rev = await getDbRevisionAsync();
              sendRevision(rev);
            } catch {}
          }, 3000)
        : null;

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          cleanup();
        }
      }, 25000);

      cleanup = () => {
        unsubscribe();
        if (kvPollInterval) clearInterval(kvPollInterval);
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
