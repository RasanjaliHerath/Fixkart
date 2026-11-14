import { Link } from 'react-router-dom'
import { ArrowRight, PackageOpen } from 'lucide-react'
export default function AccountEmptyState({title,description,action,to,icon:Icon=PackageOpen}){return <div className="account-empty"><span><Icon size={24}/></span><h2>{title}</h2><p>{description}</p>{action&&<Link className="account-button primary" to={to}>{action}<ArrowRight size={15}/></Link>}</div>}
