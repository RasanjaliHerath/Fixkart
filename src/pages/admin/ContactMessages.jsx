import { ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Clock, Inbox, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'
import api from '../../services/api.js'
import './ContactMessages.css'

const statuses = { UNREAD: 'Unread', READ: 'Read', RESOLVED: 'Resolved' }
const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function MessageCard({ message, saving, onUpdate, expanded, onToggle }) {
  const initials = message.name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase()
  const dateLabel = date.format(new Date(message.submittedAt))

  return (
    <details className="inbox-message" open={expanded} onToggle={event => onToggle(message.id, event.currentTarget.open)}>
      <summary>
        <span className="inbox-avatar" aria-hidden="true">{initials || '?'}</span>
        <span className="inbox-message-copy">
          <strong>{message.subject}</strong>
          <span>{message.name}</span>
          {message.message && <span className="inbox-preview">{message.message}</span>}
        </span>
        <span className="inbox-message-meta">
          <time dateTime={message.submittedAt}>{dateLabel}</time>
          <span className="inbox-badge" data-status={message.status}>{statuses[message.status]}</span>
        </span>
        <ChevronDown className="inbox-chevron" size={18} aria-hidden="true" />
      </summary>
      {expanded && <div className="inbox-details">
        <dl>
          <div><dt>Sender</dt><dd>{message.name}</dd></div>
          <div><dt>Email</dt><dd>{message.email}</dd></div>
          <div><dt>Subject</dt><dd>{message.subject}</dd></div>
          <div><dt>Received</dt><dd><time dateTime={message.submittedAt}>{dateLabel}</time></dd></div>
        </dl>
        <h3>Message</h3>
        <p className="inbox-body">{message.message}</p>
        <label className="inbox-status-control">Status
          <select value={message.status} disabled={saving} onChange={event => onUpdate(message.id, event.target.value)}>
            {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>}
    </details>
  )
}

export default function ContactMessages() {
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [revision, refresh] = useState(0)
  const [result, setResult] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState([])
  const [selected, setSelected] = useState([])
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState('')
  // The API accepts one status at a time. Pending combines unread and read on the loaded page.
  const serverStatus = status === 'PENDING' ? '' : status
  const key = [serverStatus, page, revision].join(':')
  const data = result?.key === key ? result.data : null
  const loadError = result?.key === key ? result.error : ''
  useEffect(() => {
    let active = true
    api.get('/admin/contact-messages', { params: { page, status: serverStatus || undefined } })
      .then(({ data }) => {
        if (!active) return
        if (!data.content.length && page > 0) setPage(Math.max(0, data.totalPages - 1))
        else setResult({ key, data })
      })
      .catch(err => { if (active) setResult({ key, error: err.userMessage || 'Messages could not be loaded.' }) })
    return () => { active = false }
  }, [key, page, serverStatus])

  async function update(id, next) {
    setSaving(true)
    setError('')
    try {
      await api.patch('/admin/contact-messages/' + id + '/status', { status: next })
      refresh(value => value + 1)
    } catch (err) { setError(err.userMessage || 'The message status could not be updated.') }
    finally { setSaving(false) }
  }

  async function deleteMessages() {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const { ids, bulk } = deleting
      if (bulk) await api.post('/admin/contact-messages/bulk-delete', { ids })
      else await api.delete('/admin/contact-messages/' + ids[0])
      setSelected(current => current.filter(id => !ids.includes(id)))
      setExpanded(current => current.filter(id => !ids.includes(id)))
      setNotice(bulk ? 'Selected messages removed from the inbox.' : 'Message removed from the inbox.')
      refresh(value => value + 1)
    } catch (err) {
      setError(err.userMessage || 'Messages could not be deleted.')
    } finally {
      setSaving(false)
      setDeleting(null)
    }
  }

  function toggle(id, open) {
    setExpanded(current => current.includes(id) === open ? current
      : open ? [...current, id] : current.filter(value => value !== id))
  }

  function changeStatus(value) {
    setSelected([])
    setStatus(value)
    setPage(0)
  }

  const term = query.trim().toLowerCase()
  const messages = data?.content || []
  const resolved = messages.filter(message => message.status === 'RESOLVED').length
  const visible = messages.filter(message => (status !== 'PENDING' || message.status !== 'RESOLVED') &&
    [message.name, message.email, message.subject].some(value => value.toLowerCase().includes(term)))
  const selectedIds = visible.filter(message => selected.includes(message.id)).map(message => message.id)

  return (
    <div className="admin-page-content admin-inbox">
      <header className="admin-page-heading">
        <div><h1>Contact Messages</h1><p>Manage customer inquiries and support requests.</p></div>
      </header>
      {data && <section className="inbox-metrics" aria-label="Message counts for this page">
        {[[Inbox, 'Total Messages', messages.length], [Clock, 'Pending Messages', messages.length - resolved], [CircleCheck, 'Resolved Messages', resolved]]
          .map(([Icon, label, count]) => (
            <div className="admin-panel inbox-stat" key={label}>
              <span className="inbox-avatar"><Icon size={20} aria-hidden="true" /></span>
              <span><small>This Page</small>{label}<strong>{count}</strong></span>
            </div>
          ))}
      </section>}
      <section className="admin-panel inbox-panel" aria-labelledby="inbox-title">
        <div className="inbox-toolbar">
          <div><h2 id="inbox-title">Inbox</h2><p id="inbox-search-scope">Search and Pending apply to the current page.</p></div>
          <div className="inbox-filters">
            <label className="inbox-search">
              <Search size={16} aria-hidden="true" />
              <input type="search" aria-label="Search this page by name, email, or subject" aria-describedby="inbox-search-scope"
                placeholder="Search this page" value={query} onChange={event => { setSelected([]); setQuery(event.target.value) }} />
            </label>
            <select aria-label="Filter by status" aria-describedby="inbox-search-scope" value={status}
              onChange={event => changeStatus(event.target.value)}>
              <option value="">All</option>
              <option value="PENDING">Pending (this page)</option>
              <option value="RESOLVED">Resolved</option>
              <option value="UNREAD">Unread</option>
              <option value="READ">Read</option>
            </select>
          </div>
        </div>
        {notice && <p role="status">{notice}</p>}
        {selectedIds.length > 0 && <button type="button" disabled={saving} className="admin-button danger-outline inbox-delete-selected"
          onClick={() => setDeleting({ ids: selectedIds, bulk: true })}>
          <Trash2 size={15} aria-hidden="true" /> Delete Selected ({selectedIds.length})
        </button>}
        {error && <p className="inbox-error" role="alert">{error}</p>}
        {loadError ? (
          <div className="inbox-state">
            <p role="alert">{loadError}</p>
            <button type="button" className="admin-button secondary" onClick={() => refresh(value => value + 1)}>Try again</button>
          </div>
        ) : !data ? (
          <p className="inbox-state" role="status">Loading messages…</p>
        ) : !visible.length ? (
          <div className="inbox-state">
            <Inbox size={25} aria-hidden="true" />
            <strong>{term ? 'No search results on this page' : status ? 'No matching messages on this page' : 'No messages yet'}</strong>
            {(query || status) && <button type="button" className="admin-button secondary" onClick={() => {
              setQuery('')
              changeStatus('')
            }}>Clear filters</button>}
          </div>
        ) : (
          <div className="inbox-list">
            {visible.map(message => <div className="inbox-manage-row" key={message.id}>
              <div className="inbox-message-actions">
                <label><input type="checkbox" aria-label={`Select message: ${message.subject}`} checked={selected.includes(message.id)}
                  disabled={saving} onChange={event => {
                    const checked = event.target.checked
                    setSelected(current => checked ? [...current, message.id] : current.filter(id => id !== message.id))
                  }} /> Select</label>
                <button type="button" className="admin-button danger-outline" disabled={saving} aria-label={`Delete message: ${message.subject}`}
                  onClick={() => setDeleting({ ids: [message.id], bulk: false })}><Trash2 size={15} aria-hidden="true" /> Delete</button>
              </div>
              <MessageCard message={message} saving={saving} onUpdate={update}
                expanded={expanded.includes(message.id)} onToggle={toggle} />
            </div>)}
          </div>
        )}
        <nav className="inbox-pagination" aria-label="Message pages">
          <button type="button" className="admin-button secondary" disabled={!page || saving} onClick={() => { setSelected([]); setPage(value => value - 1) }}>
            <ChevronLeft size={16} aria-hidden="true" /> Previous
          </button>
          <span aria-live="polite">Page {page + 1}{data?.totalPages > 0 ? ' of ' + data.totalPages : ''}</span>
          <button type="button" className="admin-button secondary" disabled={!data || data.last || saving} onClick={() => { setSelected([]); setPage(value => value + 1) }}>
            Next <ChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      </section>
      {deleting && <ConfirmDialog title={`Delete ${deleting.ids.length} ${deleting.ids.length === 1 ? 'message' : 'messages'}?`}
        description="The selected contact messages will be permanently removed."
        confirmLabel={deleting.bulk ? 'Delete Selected' : 'Delete Message'}
        onCancel={() => setDeleting(null)} onConfirm={deleteMessages} />}
    </div>
  )
}
