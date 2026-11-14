import { useRef, useState } from 'react'
import Container from '../components/common/Container.jsx'
import api from '../services/api.js'

const fields = [['name', 'Full name', 120], ['email', 'Email address', 190], ['subject', 'Subject', 160]]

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
      setResult({ error: error.response?.status === 429 ? 'Too many messages. Please try again in a few minutes.' : error.userMessage })
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  return <Container className="listing-page repair-page">
    <header className="repair-hero-copy"><span className="ro-eyebrow">FIXKART SUPPORT</span><h1>Contact Us</h1>
      <p>Have a question about a product, order, or repair? Send us a message.</p></header>
    <section className="booking-section section-pad"><div className="repair-form-shell">
      <form className="repair-step-content" onSubmit={submit}>
        <fieldset className="repair-fields" disabled={saving}>
          {fields.map(([name, label, maxLength]) => <label className="repair-field" key={name}>{label}
            <input name={name} type={name === 'email' ? 'email' : 'text'} maxLength={maxLength} required/>
          </label>)}
          <label className="repair-field">Message<textarea name="message" maxLength={4000} rows={6} required/></label>
          <button className="ro-button primary" type="submit">{saving ? 'Sending…' : 'Send message'}</button>
        </fieldset>
        {result?.error && <p className="repair-error" role="alert">{result.error}</p>}
        {result?.success && <p role="status">Your message was received.</p>}
      </form>
    </div></section>
  </Container>
}
