import { NextResponse } from "next/server";
import { getDb, getDbRevisionAsync } from "@/server/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const revision = await getDbRevisionAsync();

    if (searchParams.get("check") === "1") {
      const checkRes = NextResponse.json({ revision });
      checkRes.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
      return checkRes;
    }

    const db = await getDb();

    // Only return PUBLISHED articles to the public site
    const publishedNews = db.news
      .filter((a) => a.status === "PUBLISHED")
      .sort((a, b) => new Date(b.publishedAt || b.publishedDate).getTime() - new Date(a.publishedAt || a.publishedDate).getTime());

    // Only non-archived committee members
    const committee = db.committee
      .filter((m) => !m.archived)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    // Only non-archived, visible team members
    const team = (db.team || [])
      .filter((t) => !t.archived && t.visible !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    // Only non-archived projects
    const projects = db.projects
      .filter((p) => !p.archived)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const { googleSheetsWebhookUrl: _hiddenWebhook, ...publicSiteSettings } = db.siteSettings;

    const response = NextResponse.json({
      revision,
      theme: db.theme,
      siteSettings: publicSiteSettings,
      homepage: db.homepage,
      aboutContent: db.aboutContent,
      team,
      committee,
      projects,
      news: publishedNews,
      newsCategories: db.newsCategories,
    });

    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    return response;
  } catch (error) {
    console.error("Public site-data fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch site data" }, { status: 500 });
  }
}
