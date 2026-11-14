import { Link } from 'react-router-dom'
export default function DashboardSummaryCard({icon:Icon,label,value,to}){const content=<><span className="summary-icon"><Icon size={19}/></span><span><small>{label}</small><strong>{value}</strong></span></>;return to?<Link className="account-summary-card" to={to}>{content}</Link>:<div className="account-summary-card">{content}</div>}
