import { useEffect, useState } from 'react'
import api from '../../services/api.js'

const statuses = ['UNREAD', 'READ', 'RESOLVED']

export default function ContactMessages() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [revision, refresh] = useState(0)
  const [result, setResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const key = [status, page, revision].join(':')
  const data = result?.key === key ? result.data : null
  const loadError = result?.key === key ? result.error : ''
  useEffect(() => {
    let active = true
    api.get('/admin/contact-messages', { params: { page, status: status || undefined } })
      .then(response => { if (active) setResult({ key, data: response.data }) })
      .catch(err => { if (active) setResult({ key, error: err.userMessage }) })
    return () => { active = false }
  }, [key, page, status])

  async function update(id, next) {
    setSaving(true)
    setError('')
    try {
      await api.patch('/admin/contact-messages/' + id + '/status', { status: next })
      refresh(value => value + 1)
    } catch (err) { setError(err.userMessage) }
    finally { setSaving(false) }
  }

  return <div className="admin-page-content">
    <header className="admin-page-heading"><h1>Contact Messages</h1></header>
    <section className="admin-panel">
      <label>Filter by status <select value={status} onChange={event => { setStatus(event.target.value); setPage(0) }}>
        <option value="">All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}
      </select></label>
      {(error || loadError) && <p role="alert">{error || loadError}</p>}
      {!loadError && !data && <p role="status">Loading messages…</p>}
      {data && !data.content.length && <p>No messages on this page.</p>}
      {data?.content.map(message => <details className="history-card" key={message.id}>
        <summary>{message.subject} · {message.name} · {message.status}</summary>
        <p>{message.email} · {new Date(message.submittedAt).toLocaleString()}</p>
        <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{message.message}</p>
        <label>Status <select value={message.status} disabled={saving} onChange={event => update(message.id, event.target.value)}>
          {statuses.map(value => <option key={value}>{value}</option>)}
        </select></label>
      </details>)}
      <div className="admin-pagination">
        <button disabled={!page} onClick={() => setPage(value => value - 1)}>Previous</button>
        <span>Page {page + 1}</span>
        <button disabled={!data || data.last} onClick={() => setPage(value => value + 1)}>Next</button>
      </div>
    </section>
  </div>
}
