import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Info } from 'lucide-react'
import AuthFormLayout from '../components/auth/AuthFormLayout.jsx'
import FormField from '../components/auth/FormField.jsx'
import PasswordInput from '../components/auth/PasswordInput.jsx'
import useAuth from '../hooks/useAuth.js'
export default function Login() {
  const [notice,setNotice]=useState(''); const [busy,setBusy]=useState(false); const {startDemo,signIn,loading}=useAuth(); const navigate=useNavigate(); const location=useLocation()
  const continueDemo=()=>{startDemo();navigate(location.state?.from?.pathname||'/profile',{replace:true})}
  const submit = async event => {
    event.preventDefault()
    if (busy || loading) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setNotice('')
    try {
      await signIn({ email: String(data.get('login-email')).trim(), password: data.get('login-password') })
      const from = location.state?.from
      navigate(from ? from.pathname + (from.search || '') + (from.hash || '') : '/profile', { replace: true, state: location.state?.returnState })
    } catch (error) {
      setNotice(error.response?.status === 401 ? 'Invalid email or password.' : error.userMessage)
    } finally { setBusy(false) }
  }
  return <AuthFormLayout><span className="eyebrow">YOUR FIXKART ACCOUNT</span><h1>Welcome Back to FixKart</h1><p className="auth-intro">Access your account to manage orders, repairs and saved products.</p><form className="auth-form" onSubmit={submit}>
    <FormField id="login-email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" required/>
    <PasswordInput id="login-password" label="Password" autoComplete="current-password"/>
    <div className="auth-form-options"><Link to="/forgot-password">Forgot password?</Link></div>
    <button className="auth-submit secondary" type="submit" disabled={busy || loading}>Sign In <ArrowRight size={16}/></button>{notice&&<p className="auth-notice" role="status"><Info size={16}/>{notice}</p>}
  </form><div className="auth-divider"><span>OR TRY THE DEMO</span></div><button className="auth-submit primary" type="button" onClick={continueDemo}>Continue as Demo Customer <ArrowRight size={16}/></button><p className="auth-demo-identity">Demo identity: <strong>Demo Customer</strong> · demo@fixkart.example</p><p className="auth-switch">New to FixKart? <Link to="/register">Create an account</Link></p></AuthFormLayout>
}
