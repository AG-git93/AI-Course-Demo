// DEMO DATA ONLY.
// Everything in this file is made up for a classroom demo.
// There are no real customers, orders or companies here.

export const greeting =
  "Hi, I'm Sahaay Bot, a demo assistant. Ask me something, or pick a question below."

export const faqs = [
  {
    id: 'order',
    question: 'Where is my order?',
    answer:
      'Demo order #DEMO-1042 left our pretend warehouse yesterday and should arrive in 2 to 3 days.',
  },
  {
    id: 'return',
    question: 'How do I return an item?',
    answer:
      'In this demo, returns are free within 30 days. Go to "My Orders", choose the item and press "Return".',
  },
  {
    id: 'address',
    question: 'How do I change my delivery address?',
    answer:
      'You can change the address until the order ships. Open "My Orders", then "Edit delivery address".',
  },
]

// Simple keyword matching: no AI and no internet, just a lookup.
const keywordReplies = [
  { words: ['order', 'track', 'delivery', 'where'], faqId: 'order' },
  { words: ['return', 'refund', 'exchange'], faqId: 'return' },
  { words: ['address', 'move', 'location'], faqId: 'address' },
]

const fallbackReply =
  "Thanks for your message. This is a demo, so I only know the three sample questions. Try asking about an order, a return or an address."

// faqList is whichever FAQs are on screen: from Supabase, or the local ones above.
export function getDemoReply(text, faqList = faqs) {
  const lower = text.toLowerCase()
  const match = keywordReplies.find((rule) =>
    rule.words.some((word) => lower.includes(word)),
  )
  const faq = match && faqList.find((item) => item.id === match.faqId)
  return faq ? faq.answer : fallbackReply
}
