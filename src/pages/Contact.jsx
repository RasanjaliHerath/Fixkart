import { useRef, useState } from 'react'
import { ArrowUpRight, Headphones, PackageSearch, Send, ShoppingBag, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../components/common/Container.jsx'
import api from '../services/api.js'

import Reveal from '../components/home/Reveal.jsx'
import photo from '../assets/images/chargersandcbles.webp'
import '../styles/contact.css'

const fields = [
  { name: 'name', label: 'Full Name', maxLength: 120, autoComplete: 'name', placeholder: 'Your name' },
  { name: 'email', label: 'Email Address', maxLength: 190, autoComplete: 'email', placeholder: 'you@example.com' },
  { name: 'subject', label: 'Subject', maxLength: 160, placeholder: 'What can we help with?' },
]

const support = [
  { title: 'Product Questions', description: 'Browse product details and availability.', to: '/shop', Icon: ShoppingBag },
  { title: 'Repair Assistance', description: 'Tell us what’s wrong with your device.', to: '/book-repair', Icon: Wrench },
  { title: 'Track Your Order', description: 'Check the latest status of your order.', to: '/track-order', Icon: PackageSearch },
]
export default function Contact() {
  const pending = useRef(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState(null)

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]))
    if (Object.values(values).some(value => !value)) {
      setResult({ error: 'Complete every field before sending.' })
      return
    }
    pending.current = true
    setSaving(true)
    setResult(null)
    try {
      await api.post('/contact', values)
      form.reset()
      setResult({ success: true })
    } catch (error) {
      setResult({ error: error.response?.status === 429 ? 'Too many messages. Please try again in a few minutes.' : (error.userMessage || 'Your message could not be sent. Please try again.') })
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  return (
    <div className="contact-page">
      <header className="contact-hero">
        <Container>
          <Reveal>
            <span className="eyebrow">FIXKART CUSTOMER SUPPORT</span>
            <h1>Let's Get in Touch.</h1>
            <p>Have a question about a product, order, or repair? Send us a message.</p>
          </Reveal>
        </Container>
      </header>

      <Container>
        <section className="contact-layout" aria-labelledby="contact-message-heading">
          <Reveal className="contact-support-card">
            <img src={photo} alt="" />
            <div className="contact-support-copy">
              <Headphones aria-hidden="true" />
              <h2>How can we help?</h2>
              <p>For order or repair questions, include your order number or booking reference so we can find the right record.</p>
            </div>
          </Reveal>

          <Reveal className="contact-form-card">
            <h2 id="contact-message-heading">Send Us a Message</h2>
            <p>Tell us what you need help with, and we'll get back to you.</p>
            <form onSubmit={submit}>
              <fieldset className="contact-fields" disabled={saving} aria-label="Message details">
                {fields.map(({ name, label, maxLength, autoComplete, placeholder }) => (
                  <label className={name === 'subject' ? 'contact-wide' : undefined} key={name} htmlFor={`contact-${name}`}>
                    {label}
                    <input id={`contact-${name}`} name={name} type={name === 'email' ? 'email' : 'text'}
                      autoComplete={autoComplete} placeholder={placeholder} maxLength={maxLength} required />
                  </label>
                ))}
                <label className="contact-wide" htmlFor="contact-message">
                  Message
                  <textarea id="contact-message" name="message" maxLength={4000} rows={6}
                    placeholder="Share the details of your question." required />
                </label>
                <button className="contact-submit" type="submit">
                  <Send size={17} aria-hidden="true" /> {saving ? 'Sending…' : 'Send Message'}
                </button>
              </fieldset>
              <div className="contact-feedback" role="status">
                {saving && <span className="contact-sr-only">Sending your message.</span>}
                {result?.success && <p>Your message was received.</p>}
              </div>
              {result?.error && <p className="contact-error" role="alert">{result.error}</p>}
            </form>
          </Reveal>
        </section>

        <Reveal className="contact-more">
          <h2>More ways to get help</h2>
          <div className="contact-links">
            {support.map(({ title, description, to, Icon }) => (
              <Link to={to} key={to}>
                <Icon aria-hidden="true" />
                <div><h3>{title}</h3><p>{description}</p></div>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </Reveal>
      </Container>
    </div>
  )
}
