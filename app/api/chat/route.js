import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { message } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { reply: "Error: GEMINI_API_KEY is missing in Vercel Environment Variables." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
    });

    return NextResponse.json({ reply: response.text });
  } catch (error) {
    console.error("GEMINI ERROR:", error);
    return NextResponse.json(
      { reply: `AI Error: ${error.message || "Failed to connect"}` },
      { status: 500 }
    );
  }
}
