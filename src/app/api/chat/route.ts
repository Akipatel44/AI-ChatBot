import { NextRequest, NextResponse } from "next/server";

import type { ChatApiResponse } from "@/lib/chat-types";
import { validateChatRequest } from "@/lib/chat-validation";
import { ChatServiceError, requestGroqResponse } from "@/lib/groq";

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

  try {
    const data = await requestGroqResponse(validation.value);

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
