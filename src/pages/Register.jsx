import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Info } from 'lucide-react'
import AuthFormLayout from '../components/auth/AuthFormLayout.jsx'
import FormField from '../components/auth/FormField.jsx'
import PasswordInput from '../components/auth/PasswordInput.jsx'
import { registerCustomer } from '../services/authService.js'
import useAuth from '../hooks/useAuth.js'
import { validateRegistration } from '../utils/authValidation.js'
export default function Register(){
  const [values,setValues]=useState({name:'',email:'',phone:'',address:'',password:'',confirmPassword:'',terms:false});const [errors,setErrors]=useState({});const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);const {startDemo}=useAuth();const navigate=useNavigate()
  const update=(key,value)=>setValues(current=>({...current,[key]:value}))
  const submit = async event => {
    event.preventDefault()
    if (busy) return
    const next = validateRegistration(values)
    if (!values.address.trim()) next.address = 'Enter your address.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    setNotice('')
    try {
      const { name, email, phone, address, password } = values
      await registerCustomer({ name: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim(), password })
      navigate('/login')
    } catch (error) {
      setNotice(error.response?.status === 409 ? 'This email is already registered.' : error.userMessage)
    } finally { setBusy(false) }
  }
  return <AuthFormLayout kind="register"><span className="eyebrow">JOIN FIXKART</span><h1>Create Your FixKart Account</h1><p className="auth-intro">Set up your details for future account services.</p><form className="auth-form register-form" onSubmit={submit} noValidate>
    <FormField id="register-name" label="Full name" type="text" autoComplete="name" maxLength={90} required value={values.name} onChange={event=>update('name',event.target.value)} error={errors.name}/>
    <FormField id="register-email" label="Email address" type="email" autoComplete="email" maxLength={120} required value={values.email} onChange={event=>update('email',event.target.value)} error={errors.email}/>
    <FormField id="register-phone" label="Phone number" type="tel" autoComplete="tel" maxLength={20} placeholder="07X XXX XXXX" required value={values.phone} onChange={event=>update('phone',event.target.value)} error={errors.phone}/>
    <FormField id="register-address" label="Address" autoComplete="street-address" required maxLength={500} value={values.address} onChange={event=>update('address',event.target.value)} error={errors.address}/>
    <PasswordInput id="register-password" label="Password" value={values.password} onChange={event=>update('password',event.target.value)} error={errors.password}/>
    <PasswordInput id="register-confirm" label="Confirm password" value={values.confirmPassword} onChange={event=>update('confirmPassword',event.target.value)} error={errors.confirmPassword}/>
    <div><label className="auth-checkbox terms-check"><input type="checkbox" checked={values.terms} onChange={event=>update('terms',event.target.checked)}/>I accept the account terms.</label>{errors.terms&&<small role="alert" className="auth-error">{errors.terms}</small>}</div>
    <button className="auth-submit secondary" type="submit" disabled={busy}>Create Account <ArrowRight size={16}/></button>{notice&&<p className="auth-notice" role="status"><Info size={16}/>{notice}</p>}
  </form><button className="auth-submit primary" type="button" onClick={()=>{startDemo();navigate('/profile')}}>Explore Demo Account <ArrowRight size={16}/></button><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></AuthFormLayout>
}
