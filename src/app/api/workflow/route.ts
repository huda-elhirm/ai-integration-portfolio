import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function callClaude(prompt: string, systemPrompt?: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
    system: systemPrompt ?? 'You are a research analyst. Be concise.',
  })
  return message.content[0].type === 'text' ? message.content[0].text : ''
}

export async function POST(req: NextRequest) {
    const {topic} = await req.json()

    //Step 1: Analyse the topic.
    const analysis = await callClaude(
        'In 2-3 sentences, analyse the key dimensions of this topic: "${topic}".'
    )

    //Step 2: Generate key questions (uses Step 1 output)
    const questions = await callClaude(
        `Based on the following analysis : "${analysis}"
         Generate 3 critical researchquestions about this topic "${topic}". 
         Number them 1-3.`)

    //Step 3: Produce the brief (uses both outputs)
    const brief = await callClaude(
        `Topic: "${topic}"
         Analysis: ${analysis}
         Key Questions: ${questions}

        Write a concise 150-word research brief that a non-expert could understand.`,
            'You are a science communicator. Be clear, structured, and engaging.'
    )

    return NextResponse.json({
        steps: [
            {title: 'Topic Analysis', content: analysis},
            {title: 'Key Research Questions', content: questions},
            {title: 'Research Brief', content: brief}
        ]
    })
}      
