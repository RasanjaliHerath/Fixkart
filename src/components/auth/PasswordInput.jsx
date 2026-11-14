import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
export default function PasswordInput({ id, label, value, onChange, error, autoComplete = 'new-password', required = true }) {
  const [visible, setVisible] = useState(false)
  return <div className="auth-field"><label htmlFor={id}>{label}{required?' *':''}</label>
  <div className={`auth-password-wrap ${error?'has-error':''}`}>
    <input id={id} name={id} type={visible?'text':'password'} value={value} onChange={onChange} autoComplete={autoComplete} required={required} aria-invalid={Boolean(error)} aria-describedby={error?`${id}-error`:undefined}/><button type="button" className="auth-password-toggle" onClick={()=>setVisible((current)=>!current)} aria-label={visible?'Hide password':'Show password'} aria-pressed={visible}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{error&&<small id={`${id}-error`} className="auth-error" role="alert">{error}</small>}</div>
}
