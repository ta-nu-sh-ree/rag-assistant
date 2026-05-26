const MODES = [
  {
    key: "research",
    title: "Research Papers",
    tag: "Active",
    desc: "Summarize findings, compare methodologies, extract key results from academic papers.",
    accepts: "IEEE papers, journal articles, academic studies"
  },
  {
    key: "exam",
    title: "Exam Preparation",
    tag: "Active",
    desc: "Turn your syllabus, notes, and question banks into a Q&A session.",
    accepts: "Syllabus, study notes, question banks"
  },
  {
    key: "hr",
    title: "HR Documents",
    tag: "Active",
    desc: "Query company policies, offer letters, handbooks, and internal documents.",
    accepts: "Offer letters, policies, handbooks"
  },
  {
    key: "general",
    title: "General Documents",
    tag: "New",
    desc: "Assignments, notes, CVs, course material — any document that doesn't fit above.",
    accepts: "Assignments, notes, CVs, anything"
  },
]

export default function LandingPage({ onEnter }) {
  return (
    <div className="min-h-screen bg-white font-sans">

      {/* Nav */}
      <nav className="px-8 py-5 flex items-center justify-between max-w-6xl mx-auto">
        <span className="text-base font-semibold tracking-tight text-gray-900">RAG Assistant</span>
        <button
          onClick={() => onEnter('research')}
          className="text-sm font-medium text-gray-600 hover:text-gray-900 transition border border-gray-200 px-4 py-2 rounded-lg hover:border-gray-400"
        >
          Open Tool →
        </button>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-8 pt-28 pb-20 text-center">
        <div className="inline-block bg-gray-50 border border-gray-200 text-gray-500 text-xs font-medium px-3 py-1 rounded-full mb-8 tracking-wide uppercase">
          4 modes available — all free
        </div>
        <h1 className="text-6xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
          Your documents.<br />
          <span className="text-gray-400">Your answers.</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed">
          Upload any PDF and ask questions in plain English.
          Every answer comes only from your document — no guessing, no hallucinations.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => onEnter('research')}
            className="bg-gray-900 text-white px-7 py-3.5 rounded-xl text-sm font-semibold hover:bg-gray-700 transition shadow-sm"
          >
            Start for free
          </button>
          <span className="text-sm text-gray-400">No account needed</span>
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-4xl mx-auto px-8">
        <div className="border-t border-gray-100" />
      </div>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-8 py-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 text-center mb-12">How it works</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: "01", title: "Select a mode", desc: "Pick the mode that matches your document type from the cards below." },
            { step: "02", title: "Upload your PDF", desc: "AI validates your document matches the selected mode before indexing." },
            { step: "03", title: "Get cited answers", desc: "Ask in plain English. Every answer cites the source page from your document." },
          ].map((item) => (
            <div key={item.step} className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <span className="text-xs font-mono text-gray-300 font-bold">{item.step}</span>
              <h3 className="text-sm font-semibold text-gray-900 mt-3 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mode cards */}
      <section className="max-w-4xl mx-auto px-8 pb-24">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Select a mode to begin</p>
          <p className="text-sm text-gray-400">Click any card to open the tool in that mode</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MODES.map((card) => (
            <button
              key={card.key}
              onClick={() => onEnter(card.key)}
              className={`text-left rounded-2xl p-6 border transition group ${
                card.key === 'research'
                  ? 'border-gray-900 bg-gray-900 hover:bg-gray-800'
                  : card.key === 'general'
                  ? 'border-gray-200 bg-white hover:border-gray-900 hover:bg-gray-50'
                  : 'border-gray-200 bg-white hover:border-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-sm font-semibold ${card.key === 'research' ? 'text-white' : 'text-gray-900'}`}>
                  {card.title}
                </h3>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  card.key === 'research'
                    ? 'bg-white text-gray-900'
                    : card.tag === 'New'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {card.tag}
                </span>
              </div>
              <p className={`text-sm leading-relaxed mb-4 ${card.key === 'research' ? 'text-gray-400' : 'text-gray-500'}`}>
                {card.desc}
              </p>
              <p className={`text-xs ${card.key === 'research' ? 'text-gray-600' : 'text-gray-300'}`}>
                Accepts: {card.accepts}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 px-8 py-6 text-center text-xs text-gray-300 tracking-wide">
        Built with FastAPI · FAISS · sentence-transformers · Groq
      </footer>

    </div>
  )
}