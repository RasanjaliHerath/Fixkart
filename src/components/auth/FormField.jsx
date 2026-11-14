export default function FormField({ id, label, error, ...props }) {
  return <div className="auth-field"><label htmlFor={id}>{label}{props.required?' *':''}</label><input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error?`${id}-error`:undefined} {...props}/>{error&&<small id={`${id}-error`} className="auth-error" role="alert">{error}</small>}</div>
}
