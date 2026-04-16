import { NextRequest, NextResponse } from "next/server";

import type { ChatApiResponse } from "@/lib/chat-types";
import { validateChatRequest } from "@/lib/chat-validation";
import { ChatServiceError, requestGroqResponse } from "@/lib/groq";
import fs from "fs";
import path from "path";

function errorResponse(statusCode: number, message: string) {
  return NextResponse.json<ChatApiResponse>(
    {
      status: "error",
      message,
      data: null,
    },
    { status: statusCode },
  );
}

async function loadHelpline(): Promise<{ rawContext: string; contact: string } | null> {
  try {
    const file = path.join(process.cwd(), "public", "helpline.json");
    const raw = fs.readFileSync(file, "utf-8");
    const doc = JSON.parse(raw);

    // Build a compact context string
    const parts: string[] = [];
    if (doc.serviceName) parts.push(`Service: ${doc.serviceName}`);
    if (doc.contact) {
      parts.push(`Contact Phone: ${doc.contact.phone}`);
      parts.push(`Contact Email: ${doc.contact.email}`);
      parts.push(`Support Page: ${doc.contact.supportUrl}`);
    }
    if (doc.availability) {
      parts.push(`Availability: ${doc.availability.hours} (${doc.availability.timezone})`);
    }

    if (Array.isArray(doc.quickAnswers)) {
      parts.push("FAQ:");
      for (const qa of doc.quickAnswers) {
        parts.push(`Q: ${qa.q}\nA: ${qa.a}`);
      }
    }

    const contact = doc.contact?.phone || doc.contact?.email || "support";

    return { rawContext: parts.join("\n"), contact };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "Invalid JSON payload.");
  }

  const validation = validateChatRequest(body);

  if (!validation.ok) {
    return errorResponse(400, validation.error);
  }

  // safely extract optional mode from body
  let mode: "normal" | "context_only" | "qa" | undefined = undefined;
  if (typeof body === "object" && body !== null && "mode" in body) {
    const m = (body as Record<string, unknown>).mode;
    if (m === "normal" || m === "context_only" || m === "qa") {
      mode = m;
    }
  }

  try {
    let contextText: string | undefined;
    let contactFallback: string | undefined;

    if (mode === "context_only" || mode === "qa") {
      const helpline = await loadHelpline();
      if (helpline) {
        contextText = helpline.rawContext;
        contactFallback = helpline.contact;
      }
    }

    const data = await requestGroqResponse({
      message: validation.value.message,
      history: validation.value.history,
      contextText: contextText ?? null,
      contextFallbackContact: contactFallback ?? null,
      mode: mode ?? "normal",
    });

    return NextResponse.json<ChatApiResponse>({
      status: "success",
      message: "AI response generated successfully.",
      data,
    });
  } catch (error) {
    if (error instanceof ChatServiceError) {
      return errorResponse(error.statusCode, error.message);
    }

    console.error("Unexpected chat error", error);
    return errorResponse(500, "Unexpected server error.");
  }
}
