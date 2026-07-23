'use client'
import { useState } from "react";

export default function GeneratePage() {
    const [form, setForm] = useState({
        topic: "",
        format: "blog post",
        tone: "professional",
        length: 200,
    })
    const [result, setResult] = useState("")
    const [usage, setUsage] = useState<{input_tokens: number, output_tokens: number} | null>(null)
    const [Loading, setLoading] = useState(false)

    async function generate() {
        setLoading(true)
        setResult("")
        try{
            const res = await fetch("/api/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            })
            const data = await res.json()
            setResult(data.content)
            setUsage(data.usage)
        } finally {
            setLoading(false)
        }
    }

    return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-semibold mb-6">Content Generator</h1>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Topic</label>
          <input
            value={form.topic}
            onChange={e => setForm({ ...form, topic: e.target.value })}
            placeholder="e.g. the future of renewable energy"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Format</label>
            <select
              value={form.format}
              onChange={e => setForm({ ...form, format: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option>blog post</option>
              <option>social media post</option>
              <option>email newsletter</option>
              <option>product description</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Tone</label>
            <select
              value={form.tone}
              onChange={e => setForm({ ...form, tone: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option>professional</option>
              <option>casual</option>
              <option>persuasive</option>
              <option>technical</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Length (words)</label>
            <input
              type="number"
              value={form.length}
              onChange={e => setForm({ ...form, length: parseInt(e.target.value) || 0 })}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>
      </div>

      <button
        onClick={generate}
        disabled={Loading || !form.topic}
        className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
      >
        {Loading ? 'Generating…' : 'Generate Content'}
      </button>

      {result && (
        <div className="mt-6">
          <div className="bg-gray-50 border rounded-lg p-4 whitespace-pre-wrap text-sm">
            {result}
          </div>
          {usage && (
            <p className="text-xs text-gray-400 mt-2">
              Tokens used: {usage.input_tokens} input + {usage.output_tokens} output
            </p>
          )}
        </div>
      )}
    </div>
  )
}