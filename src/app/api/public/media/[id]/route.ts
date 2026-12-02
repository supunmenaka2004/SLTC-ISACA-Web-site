import { NextResponse } from "next/server";
import { getDb } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await getDb();
    const asset = db.media.find((m) => m.id === id);

    if (!asset) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    if (asset.dataUrl) {
      const matches = asset.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const buffer = Buffer.from(matches[2], "base64");
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            "Content-Type": asset.mimeType || matches[1],
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    }

    if (asset.url && !asset.url.startsWith("/api/public/media/")) {
      return NextResponse.redirect(new URL(asset.url, request.url));
    }

    return NextResponse.json({ error: "Media binary unavailable" }, { status: 404 });
  } catch (error) {
    console.error("Serve media error:", error);
    return NextResponse.json({ error: "Failed to load media asset" }, { status: 500 });
  }
}
