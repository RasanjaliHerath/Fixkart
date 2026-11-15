import { useEffect, useMemo, useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import DataTable from '../../components/admin/DataTable.jsx'
import RepairDetails from '../../components/admin/RepairDetails.jsx'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import { deleteRepairBooking, getAllRepairBookings, updateRepairStatus } from '../../services/repairService.js'

const statuses = ['PENDING', 'UNDER_REVIEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
const nextStatuses = {
  PENDING: ['IN_PROGRESS', 'CANCELLED'],
  UNDER_REVIEW: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
}

export default function Repairs() {
  const { notify } = useAdminDemo()
  const [bookings, setBookings] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  const [search, setSearch] = useState(''); const [filter, setFilter] = useState('all'); const [details, setDetails] = useState(null); const [deleting, setDeleting] = useState(null); const [savingId, setSavingId] = useState(null)
  const load = async () => { setLoading(true); setError(''); try { setBookings(await getAllRepairBookings()) } catch (err) { setError(err.userMessage || 'Repair bookings could not be loaded.') } finally { setLoading(false) } }
  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [])
  const filtered = useMemo(() => bookings.filter((item) => (filter === 'all' || item.status === filter) && `${item.id} ${item.customerName} ${item.email} ${item.deviceModel} ${item.fault}`.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => Date.parse(b.bookingDate) - Date.parse(a.bookingDate)), [bookings, filter, search])
  const changeStatus = async (booking, next) => {
    setSavingId(booking.id)
    try {
      const saved = await updateRepairStatus(booking.id, next, booking.status)
      setBookings((current) => current.map((item) => item.id === saved.id ? saved : item)); if (details?.id === saved.id) setDetails(saved)
      await load()
      notify(`Repair booking #${saved.id} updated.`)
    } catch (err) {
      if (err.response?.status === 409) {
        setDetails(null)
        await load()
        notify('The repair status changed or the transition is no longer allowed. Review the refreshed list.')
      } else notify(err.userMessage || 'Repair status could not be updated.')
    }
    finally { setSavingId(null) }
  }
  const remove = async () => {
    try { await deleteRepairBooking(deleting.id); setBookings((current) => current.filter((item) => item.id !== deleting.id)); notify(`Repair booking #${deleting.id} deleted.`); setDeleting(null) }
    catch (err) { notify(err.userMessage || 'Repair booking could not be deleted.') }
  }
  const columns = [
    { label: 'Booking ID', key: 'id', render: (item) => <strong>#{item.id}</strong> },
    { label: 'Customer', key: 'customerName', render: (item) => <span>{item.customerName}<small className="admin-cell-sub">{item.email}</small></span> },
    { label: 'Phone', key: 'phone' },
    { label: 'Date', key: 'bookingDate', render: item => new Date(item.bookingDate).toLocaleString() },
    { label: 'Device model', key: 'deviceModel' },
    { label: 'Fault', key: 'fault', render: (item) => <span title={item.fault}>{item.fault.length > 50 ? `${item.fault.slice(0, 50)}…` : item.fault}</span> },
    { label: 'Status', key: 'status', render: (item) => <select aria-label={`Update status for repair ${item.id}`} value={item.status} disabled={savingId !== null || !nextStatuses[item.status]?.length} onChange={(event) => changeStatus(item, event.target.value)}>{[item.status, ...(nextStatuses[item.status] || [])].map(status => <option key={status}>{status}</option>)}</select> },
    { label: 'Actions', key: 'actions', render: (item) => <span className="admin-row-actions"><button aria-label={`View booking ${item.id}`} onClick={() => setDetails(item)}>View</button><button aria-label={`Delete booking ${item.id}`} onClick={() => setDeleting(item)}><Trash2 size={15}/></button></span> },
  ]
  return <div className="admin-page-content"><header className="admin-page-heading"><div><span className="admin-eyebrow">SERVICE MANAGEMENT</span><h1>Repair Bookings</h1><p>Booking records and status updates are saved in the backend.</p></div><button className="admin-button secondary" onClick={load} disabled={loading}>Refresh</button></header>
    <section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={16}/><input aria-label="Search backend repair bookings" placeholder="Search customer, device or fault" value={search} onChange={(event) => setSearch(event.target.value)}/></label><select aria-label="Filter repair status" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><span className="admin-record-count">{filtered.length} bookings</span></div>
      {loading ? <p role="status">Loading backend repair bookings…</p> : error ? <p role="alert" className="admin-form-error">{error}</p> : <DataTable rows={filtered} rowKey={(item) => item.id} columns={columns} empty="No backend repair bookings match this search."/>}
    </section>{details&&<RepairDetails booking={details} onClose={() => setDetails(null)}/ >}{deleting&&<ConfirmDialog title={`Delete repair booking #${deleting.id}?`} description="This permanently removes this booking record from the backend." confirmLabel="Delete booking" onCancel={() => setDeleting(null)} onConfirm={remove}/>}
  </div>
}
