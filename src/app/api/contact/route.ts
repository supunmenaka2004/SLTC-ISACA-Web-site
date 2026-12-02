import { NextResponse } from "next/server";
import crypto from "crypto";
import { getDb, saveDb } from "@/server/db";
import { getSession } from "@/server/auth";
import { ContactMessage } from "@/server/db/schema";

/**
 * Forward contact inquiry payload to a configured Google Apps Script Web App URL
 * so submissions append directly to the organization's Google Sheet.
 */
async function syncInquiryToGoogleSheet(webhookUrl: string, inquiry: ContactMessage): Promise<boolean> {
  const trimmed = webhookUrl.trim();
  if (!trimmed.startsWith("https://")) return false;

  try {
    const res = await fetch(trimmed, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: inquiry.id,
        submittedAt: inquiry.createdAt,
        name: inquiry.name,
        email: inquiry.email,
        studentId: inquiry.studentId || "",
        subject: inquiry.subject || "",
        message: inquiry.message,
        status: inquiry.status,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return false;
    const text = await res.text();
    try {
      const parsed = JSON.parse(text);
      return parsed?.status === "ok" || parsed?.success === true;
    } catch {
      console.warn("Google Sheets webhook returned non-JSON response (check Apps Script deployment access = Anyone)");
      return false;
    }
  } catch (err) {
    console.warn("Google Sheets webhook sync warning:", err);
    return false;
  }
}

// Public message submission
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, studentId, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Name, email, and message are required fields" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const db = await getDb();
    const newMessage: ContactMessage = {
      id: `msg-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      name: name.trim().slice(0, 100),
      email: email.trim().toLowerCase().slice(0, 120),
      studentId: studentId ? studentId.trim().slice(0, 30) : undefined,
      subject: subject ? subject.trim().slice(0, 200) : undefined,
      message: message.trim().slice(0, 2000),
      status: "unread",
      createdAt: new Date().toISOString(),
    };

    db.messages.unshift(newMessage);
    await saveDb(db);

    const webhookUrl =
      db.siteSettings?.googleSheetsWebhookUrl?.trim() ||
      process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

    let syncedToSheet = false;
    if (webhookUrl) {
      syncedToSheet = await syncInquiryToGoogleSheet(webhookUrl, newMessage);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Inquiry received successfully",
        id: newMessage.id,
        syncedToSheet,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Public contact submit error:", error);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}

// Admin message retrieval
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const query = searchParams.get("q")?.toLowerCase();

    const db = await getDb();
    let messages = db.messages;

    if (status && status !== "all") {
      messages = messages.filter((m) => m.status === status);
    }

    if (query) {
      messages = messages.filter(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.email.toLowerCase().includes(query) ||
          m.message.toLowerCase().includes(query) ||
          (m.studentId && m.studentId.toLowerCase().includes(query))
      );
    }

    const unreadCount = db.messages.filter((m) => m.status === "unread").length;

    return NextResponse.json({
      messages,
      unreadCount,
      totalCount: db.messages.length,
    });
  } catch (error) {
    console.error("Admin fetch messages error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}
