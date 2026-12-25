import { useEffect, useRef, useState } from 'react'
import Celebration from './Celebration.jsx'
import { faqs as localFaqs, getDemoReply, greeting } from './demoData.js'
import { loadFaqsFromSupabase } from './supabaseClient.js'
import './App.css'

const OWNER_NAME = 'Arnab'
const ALL = 'All'
const STACKED_LAYOUT = '(max-width: 860px)'
// Keep this key in step with the early script in index.html.
const THEME_KEY = 'sahaay-theme'
const THEMES = [
  { id: 'dark', label: 'Dark' },
  { id: 'gray', label: 'Gray' },
  { id: 'light', label: 'Light' },
]

function readSavedTheme() {
  const current = document.documentElement.dataset.theme
  return THEMES.some((theme) => theme.id === current) ? current : 'dark'
}

function App() {
  const [faqs, setFaqs] = useState(localFaqs)
  const [faqSource, setFaqSource] = useState('local')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(ALL)
  const [messages, setMessages] = useState([{ from: 'bot', text: greeting }])
  const [draft, setDraft] = useState('')
  const [celebrating, setCelebrating] = useState(false)
  const [theme, setTheme] = useState(readSavedTheme)
  const chatRef = useRef(null)
  const messagesRef = useRef(null)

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

  // Apply the chosen colour theme to the whole page and remember it.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  }, [theme])

  // Keep the newest message in view, without moving the page itself.
  useEffect(() => {
    const list = messagesRef.current
    list.scrollTop = list.scrollHeight
  }, [messages])

  const categories = [ALL, ...new Set(faqs.map((faq) => faq.category))]
  const term = search.trim().toLowerCase()
  const visibleFaqs = faqs.filter(
    (faq) =>
      (category === ALL || faq.category === category) &&
      `${faq.question} ${faq.answer}`.toLowerCase().includes(term),
  )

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

  function askFromCard(question) {
    ask(question)
    // On small screens the chat sits below the cards, so bring it into view.
    if (window.matchMedia(STACKED_LAYOUT).matches) {
      chatRef.current.scrollIntoView({ block: 'start' })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    ask(draft)
  }

  return (
    <>
      <header className="header">
        <div className="brand">
          <span className="logo" aria-hidden="true">S</span>
          <span className="brand-name">Sahaay</span>
        </div>
        <div className="header-actions">
          <div
            className="theme-switch"
            role="radiogroup"
            aria-label="Colour theme"
            style={{ '--active': THEMES.findIndex((item) => item.id === theme) }}
          >
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={theme === item.id}
                onClick={() => setTheme(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="name-button"
            aria-haspopup="dialog"
            onClick={() => setCelebrating(true)}
          >
            {OWNER_NAME}
          </button>
        </div>
      </header>

      <section className="hero inner">
        <span className="eyebrow">Smart support desk</span>
        <h1>
          Help, <span className="gradient-text">when you need it.</span>
        </h1>
        <p>
          Sahaay is a customer-support demo. Pick a common question or type your
          own, and see how a support chat could work.
        </p>
      </section>

      <main className="workspace inner">
        <section className="faq" aria-labelledby="faq-title">
          <div className="faq-header">
            <h2 id="faq-title">Common questions</h2>
            <span className={`source-tag ${faqSource}`}>
              {faqSource === 'supabase' ? 'Loaded from Supabase' : 'Local demo data'}
            </span>
          </div>

          <label htmlFor="faq-search" className="visually-hidden">
            Search questions
          </label>
          <input
            id="faq-search"
            className="search"
            type="search"
            placeholder="Search questions"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="filters" role="group" aria-label="Filter by category">
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>

          {visibleFaqs.length > 0 ? (
            <div className="faq-grid">
              {visibleFaqs.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  className="faq-card"
                  onClick={() => askFromCard(faq.question)}
                >
                  <span className="faq-question">{faq.question}</span>
                  <span className="faq-category">{faq.category}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="empty">No questions match. Try another word or category.</p>
          )}
        </section>

        <section ref={chatRef} className="chat" aria-labelledby="chat-title">
          <div className="chat-header">
            <h2 id="chat-title">Chat with Sahaay Bot</h2>
            <span className="chat-note">Scripted replies, not live AI</span>
          </div>

          <ul ref={messagesRef} className="messages" aria-live="polite">
            {messages.map((message, index) => (
              <li key={index} className={`message ${message.from}`}>
                {message.text}
              </li>
            ))}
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

      <footer className="footer inner">
        Classroom demo. All names, orders and answers are fictional.
      </footer>

      {celebrating && (
        <Celebration name={OWNER_NAME} onClose={() => setCelebrating(false)} />
      )}
    </>
  )
}

export default App
