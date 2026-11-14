export default function StatusBadge({ status }) {
  const label = status || 'Unknown'
  const classSuffix = String(label).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return <span className={`admin-status status-${classSuffix}`}>{label}</span>
}
