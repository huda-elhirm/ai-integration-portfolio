import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
    const { topic, format, tone, length} = await req.json()

    const promt = `Generate a ${format} about "${topic}".
                    Tone: ${tone}. Length: approximately ${length} words. 
                    Return ONLY the content no preamble.`

    const message = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        messages: [{role: "user", content: promt}],
    })

    const content = message.content[0].type === 'text' ? message.content[0].text : ''

    return NextResponse.json({ 
        content,
        usage: message.usage, //tokens used - useful in a portfolio
    })


}