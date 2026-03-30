import { NextResponse } from "next/server";
import { getAssistantReply } from "@/lib/plottea-data";

export async function POST(request) {
  const body = await request.json();

  const reply = getAssistantReply({
    bookId: body.bookId,
    chapter: body.chapter,
    message: body.message,
    book: body.book
  });

  return NextResponse.json({ reply });
}
