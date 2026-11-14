import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import DataTable from '../../components/admin/DataTable.jsx'
import { getAdminCustomers } from '../../services/adminService.js'

const columns = [
  { label: 'Name', key: 'name' }, { label: 'Email', key: 'email' },
  { label: 'Phone', key: 'phone' }, { label: 'Address', key: 'address' },
  { label: 'Orders', key: 'orders' }, { label: 'Repairs', key: 'repairs' },
]

export default function Customers() {
  const [result, setResult] = useState(null)
  const [query, setQuery] = useState('')
  useEffect(() => {
    let active = true
    getAdminCustomers().then(rows => { if (active) setResult({ rows }) })
      .catch(error => { if (active) setResult({ error }) })
    return () => { active = false }
  }, [])
  const rows = result?.rows?.filter(customer =>
    (customer.name + ' ' + customer.email).toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="admin-page-content">
    <header className="admin-page-heading"><div><span className="admin-eyebrow">CUSTOMER OVERVIEW</span><h1>Customers</h1></div></header>
    <section className="admin-panel">
      <div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input aria-label="Search customers" placeholder="Search name or email" value={query} onChange={event => setQuery(event.target.value)}/></label></div>
      {!result ? <p role="status">Loading customers…</p> : result.error ? <p role="alert">{result.error.userMessage}</p> :
        <DataTable rows={rows} rowKey={item => item.id} columns={columns} empty="No customers match this search." />}
    </section>
  </div>
}
