import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { ArrowRight, ShieldAlert } from 'lucide-react'
import Logo from '../common/Logo.jsx'
import useAdminAuth from '../../hooks/useAdminAuth.js'
import '../../styles/admin.css'

export default function AdminGate() {
  const { isAuthenticated, loading, error, login } = useAdminAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  if (isAuthenticated) return <Outlet />
  const submit = async (event) => {
    event.preventDefault()
    if (await login(username.trim(), password)) setPassword('')
  }
  return <main className="admin-entry motion-page"><section className="admin-entry-card">
    <Logo/><span className="admin-demo-tag"><ShieldAlert size={15}/>BACKEND ADMIN ACCESS</span>
    <h1>FixKart Admin</h1><p>Sign in with the administrator credentials configured on the Spring Boot backend.</p>
    <form className="admin-auth-form" onSubmit={submit}>
      <label>Administrator username<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} /></label>
      <label>Administrator password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p role="alert" className="admin-auth-error">{error}</p>}
      <button className="admin-primary-button" type="submit" disabled={loading}>{loading ? 'Verifying…' : 'Sign in to Admin'} <ArrowRight size={16}/></button>
    </form>
    <Link to="/">Back to Store</Link><small>Backend authorization is checked on every protected request.</small>
  </section></main>
}
