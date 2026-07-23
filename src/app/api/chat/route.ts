/* import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest } from "next/server";
//import { text } from "stream/consumers";

//Instantiate the client - like @Autotwired AnthropicClient in Spring
/* const anthropic = new Anthropic ({
    apiKey: process.env.ANTHROPIC_API_KEY,
})

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
}) 

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  //Parse the JSON body - like @RequestBody in Spring
  //const { messages, provider = "claude" } = await req.json();

  const { messages, provider = "gemini-flash" } = await req.json();
  // Gemini uses a different message format than Claude/OpenAI
  // We need to convert { role, content } → { role, parts: [{ text }] }
  // Also Gemini uses 'model' instead of 'assistant' for the AI role

  const history = messages
    .slice(0, -1)
    .map((m: { role: string; content: string }) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const lastMessage = messages[messages.length - 1].content;

  const modelName =
    provider === "gemini-pro"
      ? "gemini-2.0-flash" // slower, more powerful
      : "gemini-2.0-flash-lite"; // faster, free tier friendly

  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction:
      "You are a helpful AI assistant in a portfolio demo application.",
  });
  //Create a streaming response using the Web Streams API
  //Think of this as a Java OutputStream that we write to incrementally

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      try {
        //--- Claude path ---
        /* if (provider === 'claude') {
                   
                    const claudeStream = await anthropic.messages.stream({
                        model: 'claude-sonnet-4-6',
                        max_tokens: 1024,
                        messages: messages, //array of {role: 'user'|'assitant', content: string}
                        system: 'You are a helpful AI assitant in a portfolio demo application.',
                    })
                    //as each texte chunk arrives, push it into the browser
                    for await (const chunk of claudeStream) {
                        if(
                            chunk.type === 'content_block_delta' &&
                            chunk.delta.type === 'text_delta'
                        ) {
                            //SSE (Server-Sent Events) format_ "data: {text}\n\n"
                            const ssePayload = 'data: ${JSON.stringify({text: chunk.delta.text})}\n\n'
                            controller.enqueue(encoder.encode(ssePayload))
                        }
                    } */

        //--- Groq Path ---
        /*if (provider === "groq") {
          const groqStream = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile", // free, very capable
            messages: messages,
            stream: true,
          });
          //as each texte chunk arrives, push it into the browser
          for await (const chunk of groqStream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`),
              );
            }
          }
        } else {
          //--- OpenAI path ---
          /*  const openaiStream = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: messages,
            stream: true,
          });
          for await (const chunk of openaiStream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) {
              const ssePayload =
                "data: ${JSON.stringify({text: chunk.delta})}\n\n";
              controller.enqueue(encoder.encode(ssePayload));
            }
          } */
          //--- Gemini path ---
          /*const chat = model.startChat({ history });
          
          const results = await chat.sendMessageStream(lastMessage);

          for await (const chunk of results.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })} \n\n`),
              );
            }
          }
        }

        //Signal end of stream
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (error) {
        console.error("Error in streaming response:", error);
        controller.error(error);
      }
    },
  });

  //Return the stream as an SSE response
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
 */

import Groq from 'groq-sdk'
import { NextRequest } from 'next/server'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  // provider = 'llama' or 'mixtral', default to llama
  const { messages, provider = 'llama' } = await req.json()

  const modelName = provider === 'mixtral'
    ? 'meta-llama/llama-4-scout-17b-16e-instruct'  // ✅ current
    : 'llama-3.3-70b-versatile'  // fast, very capable

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()

      try {
        const groqStream = await groq.chat.completions.create({
          model: modelName,
          messages: messages,
          stream: true,
        })

        for await (const chunk of groqStream) {
          const text = chunk.choices[0]?.delta?.content ?? ''
          if (text) {
            controller.enqueue(encoder.encode(
              `data: ${JSON.stringify({ text })}\n\n`
            ))
          }
        }

        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()

      } catch (error) {
        console.error('Error in streaming response:', error)
        controller.error(error)
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}















