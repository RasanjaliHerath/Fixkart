import { useEffect, useState } from 'react'
import { Archive, RotateCcw, Search } from 'lucide-react'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'
import DataTable from '../../components/admin/DataTable.jsx'
import { getAdminCustomers, setCustomerDeactivated } from '../../services/adminService.js'

const columns = [
  { label: 'Name', key: 'name' }, { label: 'Email', key: 'email' },
  { label: 'Phone', key: 'phone' }, { label: 'Address', key: 'address' },
  { label: 'Orders', key: 'orders' }, { label: 'Repairs', key: 'repairs' },
]

export default function Customers() {
  const [result, setResult] = useState(null)
  const [query, setQuery] = useState('')
  const [deactivated, setDeactivated] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const current = result?.deactivated === deactivated ? result : null
  useEffect(() => {
    let active = true
    getAdminCustomers(deactivated).then(rows => { if (active) setResult({ deactivated, rows }) })
      .catch(error => { if (active) setResult({ deactivated, error }) })
    return () => { active = false }
  }, [deactivated])
  const rows = current?.rows?.filter(customer =>
    (customer.name + ' ' + customer.email).toLowerCase().includes(query.trim().toLowerCase()))
  const actions = { label: 'Actions', key: 'actions', render: customer => (
    <button className={deactivated ? 'admin-button secondary' : 'admin-button danger-outline'} onClick={() => setConfirm(customer)}>
      {deactivated ? <RotateCcw size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />}
      {deactivated ? 'Restore' : 'Deactivate'}
    </button>
  ) }

  async function changeAccountStatus() {
    try {
      await setCustomerDeactivated(confirm.id, !deactivated)
      setResult(current => ({ ...current, rows: current.rows.filter(customer => customer.id !== confirm.id) }))
      setFeedback({ message: deactivated ? 'Customer restored.' : 'Customer deactivated.' })
    } catch (error) {
      setFeedback({ error: error.userMessage || 'The customer could not be updated.' })
    } finally { setConfirm(null) }
  }
  return <div className="admin-page-content">
    <header className="admin-page-heading"><div><span className="admin-eyebrow">CUSTOMER OVERVIEW</span><h1>Customers</h1></div></header>
    <section className="admin-panel">
      <div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input aria-label="Search customers" placeholder="Search name or email" value={query} onChange={event => setQuery(event.target.value)}/></label>
        <select aria-label="Customer account status" value={String(deactivated)} onChange={event => {
          setResult(null)
          setDeactivated(event.target.value === 'true')
        }}><option value="false">Active Customers</option><option value="true">Deactivated Customers</option></select>
      </div>
      {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.error || feedback.message}</p>}
      {!current ? <p role="status">Loading customers…</p> : current.error ? <p role="alert">{current.error.userMessage}</p> :
        <DataTable rows={rows} rowKey={item => item.id} columns={[...columns, actions]} empty="No customers match this search." />}
    </section>
    {confirm && <ConfirmDialog title={`${deactivated ? 'Restore' : 'Deactivate'} ${confirm.name}?`}
      description={deactivated ? 'The customer can sign in again with their existing credentials.' : 'This blocks sign-in and ends customer access. Orders and repair bookings are kept.'}
      confirmLabel={deactivated ? 'Restore Customer' : 'Deactivate Customer'} danger={!deactivated}
      onCancel={() => setConfirm(null)} onConfirm={changeAccountStatus} />}
  </div>
}
