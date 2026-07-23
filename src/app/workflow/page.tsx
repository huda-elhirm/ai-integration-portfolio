"use client";
import { useState } from "react";

interface Step {
  title: string;
  content: string;
}

export default function WorkflowPage() {
  const [topic, setTopic] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [loading, setLoading] = useState(false);

  async function runWorkflow() {
    setLoading(true);
    setSteps([]);
    try {
      const res = await fetch("/api/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      setSteps(data.steps);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-2">Research Brief Workflow</h1>
      <p className="text-gray-500 mb-6 text-sm">
        3 sequential Claude calls — each builds on the last
      </p>

      <div className="flex gap-2 mb-8">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. quantum computing in logistics"
          className="flex-1 border rounded-lg px-3 py-2"
          onKeyDown={(e) => e.key === "Enter" && runWorkflow()}
        />
        <button
          onClick={runWorkflow}
          disabled={loading || !topic}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Running…" : "Run Workflow"}
        </button>
      </div>

      {/* Step cards — appear as each step completes */}
      <div className="space-y-4">
        {steps.map((step, i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <h2 className="font-medium">{step.title}</h2>
            </div>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {step.content}
            </p>
          </div>
        ))}

        {loading && (
          <div className="border rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
            <div className="h-3 bg-gray-100 rounded w-full mb-2" />
            <div className="h-3 bg-gray-100 rounded w-4/5" />
          </div>
        )}
      </div>
    </div>
  );
}
