"use client"; // <- This marks the file as a Client component ( runs in browser)
// vs Sever Component (runs on node.js). Think JSP vs Servlet.

import { useState, useRef, useEffect } from "react";

//useRef : Mutable Box that doesn't trigger re-renders.(final holder object that holds a value across renders without
//causing UI updates when it changes.Commomnly used to get a direct handle on a DOM element,
//like document.getElementById() but the React way.)
//-> Instance field that when changed does nothing - just silently holds a value or a DOM pointer.

//TypeScript interface - like a java record or DTO.
interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  //useState : ReactiveMutableState ( A private field with a setter that automatically re-renders the UI when it changes)
  //-> Instance field that, when changed, tells react to redraw the UI.

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [provider, setProvider] = useState<"llama" | "mixtral">("llama");
  const bottomRef = useRef<HTMLDivElement>(null);

  //useEffect : Lifecycle & Side Effects. (combo of @PostConstruct, an event listener, and a clean up hook, ALL IN ONE.
  //It runs after the component renders and can re-run when specific values change.)
  //The "dependency array" is what controls when it runs, "omitted" -> after every render,
  // "[]" -> once on mount ~ postconstruct, "[X]" -> after every render where X has changed since the last render.
  //->"Run this code when X changes" , X is whatever you put in the []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || isStreaming) return;

    const userMessages: Message = { role: "user", content: input };
    const newMessages = [...messages, userMessages];

    setMessages(newMessages);
    setInput("");
    setIsStreaming(true);

    // Add an empty assistant message that we'll fill in as tokens arrive
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, provider }),
      });

      // Read the SSE stream.
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;

            try {
              const { text } = JSON.parse(data);
              // Append token to the last message (the assistant's)
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1].content += text;
                return updated;
              });
            } catch {}
          }
        }
      }
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto p-4">
      <h1 className="text-2xl font-semibold mb-4">AI Assistant</h1>

      {/* Provider toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setProvider("llama")}
          className={`px-4 py-1 rounded-full text-sm ${
            provider === "llama" ? "bg-blue-600 text-white" : "border"
          }`}
        >
          LLaMA 3.3 ⚡
        </button>
        <button
          onClick={() => setProvider("mixtral")}
          className={`px-4 py-1 rounded-full text-sm ${
            provider === "mixtral" ? "bg-purple-600 text-white" : "border"
          }`}
        >
          Llama 4 Scout 🧠
        </button>
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg max-w-[80%] ${
              msg.role === "user"
                ? "bg-blue-100 ml-auto text-right"
                : "bg-gray-100"
            }`}
          >
            <p className="text-m text-blue-800 mb-1">
              {msg.role === "user" ? "You" : provider === "llama" ? "LLaMA" : "Mixtral"}
            </p>
            <p className="whitespace-pre-wrap text-black">{msg.content}</p>
            {/* Blinking cursor while streaming */}
            {isStreaming && i === messages.length - 1 && (
              <span className="animate-pulse">▊</span>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask LLaMA or Mixtral anything..."
          disabled={isStreaming}
          className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={sendMessage}
          disabled={isStreaming}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {isStreaming ? "Streaming…" : "Send"}
        </button>
      </div>
    </div>
  );
}