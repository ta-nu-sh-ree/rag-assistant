import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

const BACKEND = 'https://rag-assistant-16s7.onrender.com'

const MODE_LABELS = {
  research: 'Research Papers',
  exam: 'Exam Preparation',
  hr: 'HR Documents',
  general: 'General Documents',
}

const SUGGESTED = {
  research: [
    "What is the main contribution of this paper?",
    "What methodology was used?",
    "What were the key findings?",
    "What are the limitations mentioned?",
  ],
  exam: [
    "What are the important topics in this syllabus?",
    "List the key concepts I should study.",
    "What are the most likely exam questions?",
    "Summarize this chapter in simple terms.",
  ],
  hr: [
    "What is the notice period mentioned?",
    "What are the leave policies?",
    "What benefits are included?",
    "What are the key terms of this document?",
  ],
  general: [
    "What is this document about?",
    "Summarize the key points.",
    "What are the main sections?",
    "What conclusions are drawn?",
  ],
}

function formatAnswer(text) {
  const lines = text.split('\n').filter(line => line.trim() !== '')
  return (
    <div className="flex flex-col gap-2">
      {lines.map((line, i) => {
        if (/^\d+[\.\)]/.test(line.trim())) {
          return (
            <div key={i} className="flex gap-2">
              <span className="text-gray-400 font-mono text-xs mt-0.5 shrink-0">
                {line.trim().match(/^\d+[\.\)]/)[0]}
              </span>
              <span className="text-sm text-gray-700 leading-relaxed">
                {line.trim().replace(/^\d+[\.\)]\s*/, '')}
              </span>
            </div>
          )
        }
        if (/^[-•*]/.test(line.trim())) {
          return (
            <div key={i} className="flex gap-2">
              <span className="text-gray-300 mt-1.5 shrink-0">—</span>
              <span className="text-sm text-gray-700 leading-relaxed">
                {line.trim().replace(/^[-•*]\s*/, '')}
              </span>
            </div>
          )
        }
        if (/\*\*/.test(line)) {
          const parts = line.split(/\*\*(.*?)\*\*/g)
          return (
            <p key={i} className="text-sm text-gray-700 leading-relaxed">
              {parts.map((part, j) =>
                j % 2 === 1
                  ? <strong key={j} className="font-semibold text-gray-900">{part}</strong>
                  : part
              )}
            </p>
          )
        }
        return (
          <p key={i} className="text-sm text-gray-700 leading-relaxed">
            {line}
          </p>
        )
      })}
    </div>
  )
}

export default function ToolPage({ onBack, mode }) {
  const [files, setFiles] = useState([])
  const [activeFile, setActiveFile] = useState(null)
  const [chats, setChats] = useState({})
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [rejection, setRejection] = useState(null)
  const fileInputRef = useRef()
  const bottomRef = useRef()

  const messages = activeFile ? (chats[activeFile] || []) : []
  const suggested = SUGGESTED[mode] || SUGGESTED.general

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleUpload(e) {
    const selected = Array.from(e.target.files)
    if (files.length + selected.length > 5) {
      alert('Maximum 5 PDFs allowed.')
      return
    }
    setUploading(true)
    setRejection(null)
    for (const file of selected) {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('mode', mode)
      try {
        const res = await axios.post(`${BACKEND}/upload`, formData)
        if (res.data.error) {
          setRejection({
            filename: file.name,
            message: res.data.error,
            detected: res.data.detected,
            suggestion: res.data.suggestion
          })
        } else {
          setFiles(prev => [...prev, file.name])
          setActiveFile(file.name)
          setRejection(null)
        }
      } catch {
        alert(`Failed to upload ${file.name}. Is the backend running?`)
      }
    }
    setUploading(false)
  }

  async function handleAsk(q) {
    const text = q || question
    if (!text.trim() || !activeFile) return

    const userMsg = { role: 'user', text }
    setChats(prev => ({
      ...prev,
      [activeFile]: [...(prev[activeFile] || []), userMsg]
    }))
    setQuestion('')
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('question', text)
      formData.append('mode', mode)
      formData.append('filename', activeFile)
      const res = await axios.post(`${BACKEND}/query`, formData)
      const aiMsg = { role: 'ai', text: res.data.answer }
      setChats(prev => ({
        ...prev,
        [activeFile]: [...(prev[activeFile] || []), aiMsg]
      }))
    } catch {
      const errMsg = { role: 'ai', text: 'Error reaching backend. Is it running?' }
      setChats(prev => ({
        ...prev,
        [activeFile]: [...(prev[activeFile] || []), errMsg]
      }))
    }
    setLoading(false)
  }

  return (
    <div className="h-screen bg-white flex flex-col">

      {/* Top bar */}
      <div className="border-b border-gray-100 px-6 py-3 flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-700 transition">
          ← Back
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
            {MODE_LABELS[mode]}
          </span>
          {activeFile && (
            <span className="text-sm font-medium text-gray-700">
              — {activeFile.replace('.pdf', '')}
            </span>
          )}
        </div>
        <span className="text-xs text-gray-300">{files.length}/5 PDFs</span>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left panel */}
        <div className="w-64 border-r border-gray-100 flex flex-col p-4 gap-3">
          <button
            onClick={() => fileInputRef.current.click()}
            disabled={uploading || files.length >= 5}
            className="w-full border-2 border-dashed border-gray-200 rounded-xl py-5 text-center text-sm text-gray-400 hover:border-gray-400 hover:text-gray-600 transition cursor-pointer disabled:opacity-40"
          >
            {uploading ? 'Validating & uploading...' : '+ Upload PDF'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            multiple
            className="hidden"
            onChange={handleUpload}
          />

          {rejection && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs text-red-600 leading-relaxed">
              <p className="font-semibold mb-1">Document rejected</p>
              <p className="mb-2">{rejection.message}</p>
              <button
                onClick={() => setRejection(null)}
                className="text-red-400 hover:text-red-600 underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {files.length === 0 && !rejection ? (
            <p className="text-xs text-gray-300 text-center mt-6 leading-relaxed">
              Upload a PDF to start chatting with it
            </p>
          ) : (
            <div className="flex flex-col gap-1 mt-1">
              {files.length > 0 && (
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
                  Documents
                </p>
              )}
              {files.map((name, i) => (
                <button
                  key={i}
                  onClick={() => setActiveFile(name)}
                  className={`text-left px-3 py-2.5 rounded-lg text-xs truncate transition border ${
                    activeFile === name
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'text-gray-600 border-transparent hover:bg-gray-50 hover:border-gray-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col">

          <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-5">

            {!activeFile && (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <p className="text-sm text-gray-400">No document selected</p>
                <p className="text-xs text-gray-300">
                  Upload a {MODE_LABELS[mode]} PDF from the left panel
                </p>
              </div>
            )}

            {activeFile && messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-5">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    {activeFile.replace('.pdf', '')}
                  </p>
                  <p className="text-xs text-gray-400">Ask anything about this document</p>
                </div>
                <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
                  {suggested.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleAsk(q)}
                      className="text-left text-xs text-gray-500 border border-gray-200 rounded-xl px-4 py-3 hover:border-gray-400 hover:text-gray-700 transition leading-relaxed"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'user' ? (
                  <div className="bg-gray-900 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm max-w-md leading-relaxed">
                    {msg.text}
                  </div>
                ) : (
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-5 py-4 max-w-2xl shadow-sm">
                    {formatAnswer(msg.text)}
                    <div className="mt-3 pt-3 border-t border-gray-50 flex items-center gap-2">
                      <span className="text-xs text-gray-300">Source: {activeFile}</span>
                      <button
                        onClick={() => navigator.clipboard.writeText(msg.text)}
                        className="ml-auto text-xs text-gray-300 hover:text-gray-500 transition"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
                  <div className="flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{animationDelay:'0ms'}} />
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{animationDelay:'150ms'}} />
                    <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{animationDelay:'300ms'}} />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 px-6 py-4 flex gap-3">
            <input
              type="text"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAsk()}
              placeholder={activeFile ? `Ask about ${activeFile.replace('.pdf', '')}...` : 'Select a document first...'}
              disabled={!activeFile}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-300"
            />
            <button
              onClick={() => handleAsk()}
              disabled={loading || !activeFile}
              className="bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-gray-700 transition disabled:opacity-40"
            >
              Ask
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}