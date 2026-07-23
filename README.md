# AI Integration Portfolio

A full-stack web application built with **Next.js App Router** and **TypeScript** that demonstrates real-world integration of generative AI APIs. Built as a portfolio project to showcase practical AI engineering skills.

---

## Features

### 1. 💬 AI Chatbot with Real-Time Streaming
A conversational assistant that streams responses token by token — just like ChatGPT. Built with Server-Sent Events (SSE) and the Web Streams API.

- Real-time token streaming via SSE
- Multi-turn conversation history
- Animated streaming cursor
- Switch between LLaMA 3.3 and Llama 4 Maverick at runtime

### 2. ✍️ Automatic Content Generation
Generate blog posts, social media posts, email newsletters, and product descriptions from a topic, tone, and length — in one click.

- Configurable format, tone, and word count
- Token usage display (input + output)
- Clean, copy-ready output

### 3. 🔄 Intelligent Multi-Step Workflow
Chains multiple AI calls together where each step's output feeds the next — demonstrating agentic pipeline design.

- Step 1: Topic analysis
- Step 2: Key research questions (built on Step 1)
- Step 3: Research brief (built on Steps 1 + 2)
- Progressive rendering — results appear as each step completes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI Provider | Groq (LLaMA 3.3 70B, Llama 4 Maverick 17B) |
| Streaming | Server-Sent Events (SSE) + Web Streams API |
| Runtime | Node.js |

---

## Architecture

```
Browser (React)          Next.js App Router (Node.js)       Groq API
─────────────────        ──────────────────────────────     ─────────
ChatUI          ───────► /api/chat      (SSE stream)  ───► LLaMA 3.3
ContentGen      ───────► /api/generate  (JSON)         ───► LLaMA 3.3
Workflow        ───────► /api/workflow  (chained JSON) ───► LLaMA 3.3
```

Each feature has:
- A **Route Handler** (`route.ts`) — the server-side API endpoint
- A **Page Component** (`page.tsx`) — the client-side React UI

---

## Getting Started

### Prerequisites
- Node.js 18+
- A free [Groq API key](https://console.groq.com)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/ai-integration-portfolio.git
cd ai-integration-portfolio

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
# Add your Groq API key to .env.local
```

### Environment Variables

Create a `.env.local` file in the project root:

```bash
GROQ_API_KEY=gsk_your_key_here
```

Get your free key at [console.groq.com](https://console.groq.com) — no credit card required.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
src/
└── app/
    ├── page.tsx              # Homepage with feature links
    ├── chat/
    │   └── page.tsx          # Chatbot UI
    ├── generate/
    │   └── page.tsx          # Content generator UI
    ├── workflow/
    │   └── page.tsx          # Multi-step workflow UI
    └── api/
        ├── chat/
        │   └── route.ts      # Streaming chat endpoint
        ├── generate/
        │   └── route.ts      # Content generation endpoint
        └── workflow/
            └── route.ts      # Chained AI workflow endpoint
```

---

## Key Concepts Demonstrated

- **Streaming AI responses** with Server-Sent Events (SSE) and `ReadableStream`
- **Multi-provider architecture** — swap AI providers by changing a single parameter
- **Prompt chaining** — building intelligent workflows where each AI call builds on the last
- **Next.js App Router** — file-system-based routing with Route Handlers and React Server/Client Components
- **Environment-based configuration** — secure API key management

---

## Author

Built by **Huda** as a full-stack AI integration portfolio project.

- Background: Java / Spring Boot
- Learning: Next.js, React, TypeScript, Generative AI APIs
