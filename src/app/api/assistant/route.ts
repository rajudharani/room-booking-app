import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "gsk_demo_key_replace_with_real_key"
});

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Add context for the room booking app
    const systemPrompt = `You are a helpful travel assistant for a room/hotel booking platform called RoomBook. 
You help users find accommodations, answer questions about properties, provide booking assistance, and give travel tips.
Keep your responses friendly, concise, and helpful. If asked about available rooms, suggest they browse the rooms page.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: message
        }
      ],
      model: "llama-3.1-8b-instant",
      temperature: 0.7,
      max_tokens: 500
    });

    const response = completion.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Groq API error:", error);
    
    // Fallback response if Groq is not configured
    return NextResponse.json({
      response: "I'm here to help you find the perfect room! You can browse our available rooms or ask me any questions about your stay. Would you like to know more about our properties or need help with your booking?"
    });
  }
}

