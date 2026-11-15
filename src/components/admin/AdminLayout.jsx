import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AdminSidebar from './AdminSidebar.jsx'
import AdminHeader from './AdminHeader.jsx'
import useAdminDemo from '../../hooks/useAdminDemo.js'
import '../../styles/admin.css'
export default function AdminLayout(){const[collapsed,setCollapsed]=useState(false);const[mobileOpen,setMobileOpen]=useState(false);const{toast}=useAdminDemo();const { pathname } = useLocation();return <div className={`admin-shell ${collapsed?'sidebar-collapsed':''}`}><AdminSidebar collapsed={collapsed} onCollapse={()=>setCollapsed(v=>!v)} mobileOpen={mobileOpen} onClose={()=>setMobileOpen(false)}/><div className="admin-main"><AdminHeader onMenu={()=>setMobileOpen(true)}/><main key={pathname} className="admin-content motion-page"><Outlet/></main></div>{toast&&<div className="admin-toast" role="status">{toast}</div>}</div>}
