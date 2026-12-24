import { useEffect, useRef, useState } from 'react'
import { faqs as localFaqs, getDemoReply, greeting } from './demoData.js'
import { loadFaqsFromSupabase } from './supabaseClient.js'
import './App.css'

function App() {
  const [faqs, setFaqs] = useState(localFaqs)
  const [faqSource, setFaqSource] = useState('local')
  const [messages, setMessages] = useState([{ from: 'bot', text: greeting }])
  const [draft, setDraft] = useState('')
  const chatEndRef = useRef(null)

  // Try to load the FAQ cards from Supabase once. If that isn't set up yet,
  // the local demo FAQs stay on screen.
  useEffect(() => {
    loadFaqsFromSupabase().then((rows) => {
      if (rows) {
        setFaqs(rows)
        setFaqSource('supabase')
      }
    })
  }, [])

  // Keep the newest message in view.
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages])

  function ask(text) {
    const clean = text.trim()
    if (!clean) return
    setMessages((current) => [
      ...current,
      { from: 'user', text: clean },
      { from: 'bot', text: getDemoReply(clean, faqs) },
    ])
    setDraft('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    ask(draft)
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="logo" aria-hidden="true">S</span>
          <span className="brand-name">Sahaay</span>
        </div>
        <span className="demo-badge">Demo data</span>
      </header>

      <main>
        <section className="hero">
          <h1>Help, when you need it.</h1>
          <p>
            Sahaay is a customer-support demo. Pick a common question or type your
            own, and see how a support chat could work.
          </p>
        </section>

        <section className="faq" aria-labelledby="faq-title">
          <div className="faq-header">
            <h2 id="faq-title">Common questions</h2>
            <span className={`source-tag ${faqSource}`}>
              {faqSource === 'supabase' ? 'Loaded from Supabase' : 'Local demo data'}
            </span>
          </div>
          <div className="faq-grid">
            {faqs.map((faq) => (
              <button
                key={faq.id}
                type="button"
                className="faq-card"
                onClick={() => ask(faq.question)}
              >
                <span className="faq-question">{faq.question}</span>
                <span className="faq-hint">Ask in chat →</span>
              </button>
            ))}
          </div>
        </section>

        <section className="chat" aria-labelledby="chat-title">
          <div className="chat-header">
            <h2 id="chat-title">Chat with Sahaay Bot</h2>
            <span className="chat-note">Scripted replies, not live AI</span>
          </div>

          <ul className="messages" aria-live="polite">
            {messages.map((message, index) => (
              <li key={index} className={`message ${message.from}`}>
                {message.text}
              </li>
            ))}
            <li ref={chatEndRef} aria-hidden="true" />
          </ul>

          <form className="composer" onSubmit={handleSubmit}>
            <label htmlFor="message" className="visually-hidden">
              Your message
            </label>
            <input
              id="message"
              type="text"
              placeholder="Type your question…"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
            />
            <button type="submit" disabled={!draft.trim()}>
              Send
            </button>
          </form>
        </section>
      </main>

      <footer className="footer">
        Classroom demo. All names, orders and answers are fictional.
      </footer>
    </div>
  )
}

export default App
