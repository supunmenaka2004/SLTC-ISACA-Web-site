import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, saveDb } from "@/server/db";
import { getSession, logAudit } from "@/server/auth";

const DEFAULT_PROJECT_IMAGES = [
  "/hacking_workshop.jpg",
  "/cyber_summit.jpg",
  "/it_audit.jpg",
];

export async function GET() {
  try {
    const db = await getDb();
    const publishedNews = (db.news || [])
      .filter((a) => a.status === "PUBLISHED")
      .sort(
        (a, b) =>
          new Date(b.publishedAt || b.publishedDate).getTime() -
          new Date(a.publishedAt || a.publishedDate).getTime()
      )
      .slice(0, 3)
      .map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        publishedDate: a.publishedDate,
        excerpt: a.excerpt,
        image: a.image,
        imageAlt: a.imageAlt,
        author: a.author,
        publisher: a.publisher,
        readingTimeMinutes: a.readingTimeMinutes,
        linkUrl: `/cyber-news/${a.id}`,
      }));

    const currentProjectSlides = (db.projects || [])
      .filter((p) => !p.archived)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((p, idx) => ({
        id: `home-${p.id}`,
        title: p.name,
        category: p.category || "Project",
        status: p.status === "Completed" ? "Completed" : p.status === "Coming Soon" ? "Coming Soon" : "Upcoming",
        date: p.status === "Coming Soon" ? "Coming Soon" : p.status || "Upcoming",
        location: "",
        description: p.description,
        image: p.image || DEFAULT_PROJECT_IMAGES[idx % DEFAULT_PROJECT_IMAGES.length],
      }));

    return NextResponse.json({
      homepage: db.homepage,
      defaultNewsPreviewItems: publishedNews,
      currentProjectSlides,
    });
  } catch (error) {
    console.error("Get homepage config error:", error);
    return NextResponse.json({ error: "Failed to load homepage configuration" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Super Admin privileges required" }, { status: 403 });
    }

    const body = await request.json();
    const db = await getDb();

    const nextHomepage: Record<string, unknown> = {
      ...db.homepage,
      ...body,
    };
    for (const [k, v] of Object.entries(nextHomepage)) {
      if (v === null) {
        delete nextHomepage[k];
      }
    }
    db.homepage = nextHomepage as unknown as typeof db.homepage;

    await saveDb(db);
    revalidatePath("/");

    await logAudit(
      { userId: session.userId, userName: session.name, userRole: session.role },
      "UPDATE_HOMEPAGE",
      "HOMEPAGE_CONFIG",
      { heroTitle: db.homepage.heroTitle }
    );

    return NextResponse.json({ success: true, homepage: db.homepage });
  } catch (error) {
    console.error("Update homepage config error:", error);
    return NextResponse.json({ error: "Failed to update homepage configuration" }, { status: 500 });
  }
}
