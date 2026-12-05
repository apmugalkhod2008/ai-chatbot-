import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { message } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { reply: "Error: GEMINI_API_KEY is missing" },
        { status: 500 }
      );
    }

    const res = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }],
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { reply: `API Error: ${data.error?.message || "Failed"}` },
        { status: 500 }
      );
    }

    const replyText =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "No response text.";
    return NextResponse.json({ reply: replyText });
  } catch (error) {
    return NextResponse.json(
      { reply: `Server Error: ${error.message}` },
      { status: 500 }
    );
  }
}
