import { useEffect, useRef, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { sriLankaDistricts } from '../../data/sriLankaDistricts.js'
import { getAddresses, saveAddress, deleteAddress, setDefaultAddress } from '../../services/addressService.js'
import { phoneIsValid } from '../../utils/repairValidation.js'
import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth.js'
import AddressCard from '../../components/account/AddressCard.jsx'
const blank={label:'Home',recipient:'',phone:'',address1:'',address2:'',city:'',district:'',postalCode:''}
export default function Addresses() {
  const { customer } = useAuth()
  return customer?.id ? <AddressBook key={customer.id}/> : <section className="account-subpage">
    <h2>Address Book</h2><Link to="/login">Sign in to manage saved addresses</Link>
  </section>
}

function AddressBook() {
  const [addresses, setAddresses] = useState(null)
  const [failure, setFailure] = useState(null)
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  useEffect(() => {
    let active = true
    getAddresses().then(rows => { if (active) setAddresses(rows) })
      .catch(error => { if (active) setFailure(error) })
    return () => { active = false }
  }, [])
  const[form,setForm]=useState(null);const[errors,setErrors]=useState({});const[message,setMessage]=useState('');const[deleting,setDeleting]=useState(null)
  const update=(key,value)=>setForm(current=>({...current,[key]:value}))
  const openForm=(entry=null)=>{setForm(entry?{...entry}: {...blank});setErrors({});setMessage('')}
  const validate=()=>{const next={};if(!form.recipient.trim())next.recipient='Enter a recipient name.';if(!phoneIsValid(form.phone))next.phone='Enter a valid Sri Lankan phone number.';if(!form.address1.trim())next.address1='Enter the first address line.';if(!form.city.trim())next.city='Enter a city or town.';if(!form.district)next.district='Choose a district.';return next}
  const change = async (action, success, close) => {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setFailure(null)
    setMessage('')
    try {
      await action()
      close?.()
      setMessage(success)
      try { setAddresses(await getAddresses()) }
      catch (error) { setAddresses(null); setFailure(error) }
    } catch (error) { setFailure(error) }
    finally { pending.current = false; setBusy(false) }
  }
  const submit = event => {
    event.preventDefault()
    const next = validate()
    if (form.postalCode && !/^\d{1,12}$/.test(form.postalCode)) next.postalCode = 'Enter a numeric postal code.'
    setErrors(next)
    if (Object.keys(next).length) return
    change(() => saveAddress(form), 'Address saved.', () => setForm(null))
  }
  const makeDefault = id => change(() => setDefaultAddress(id), 'Default address updated.')
  const confirmDelete = () => change(() => deleteAddress(deleting.id), 'Address removed.', () => setDeleting(null))
  return <section className="account-subpage"><header className="account-section-heading address-page-head"><div><span className="eyebrow">DELIVERY PREFERENCES</span><h2>Address Book</h2><p>Manage your saved delivery addresses.</p></div>{addresses&&!form&&<button className="account-button primary" onClick={()=>openForm()}><Plus size={16}/>Add Address</button>}</header>
    {!addresses && !failure && <p role="status">Loading addresses…</p>}
    {failure && <p role="alert">{failure.response?.status === 401 ? <><Link to="/login">Sign in again</Link> to access your addresses.</> :
      failure.response?.status === 400 ? 'Check the address fields and try again.' : failure.userMessage || 'Addresses could not be loaded.'}</p>}
    {message&&<p className="account-inline-message" role="status"><Check size={15}/>{message}</p>}
    {form&&<form className="address-form account-panel" onSubmit={submit} noValidate><header><div><span className="eyebrow">ADDRESS</span><h3>{form.id?'Edit address':'Add an address'}</h3></div><button type="button" className="icon-button" aria-label="Close address form" onClick={()=>setForm(null)}><X size={18}/></button></header><div className="address-fields"><label>Address label<select value={form.label} onChange={event=>update('label',event.target.value)}><option>Home</option><option>Office</option><option>Other</option></select></label><label>Recipient name *<input value={form.recipient} maxLength={90} onChange={event=>update('recipient',event.target.value)} aria-invalid={Boolean(errors.recipient)}/>{errors.recipient&&<small className="auth-error">{errors.recipient}</small>}</label><label>Phone number *<input type="tel" autoComplete="tel" maxLength={20} value={form.phone} onChange={event=>update('phone',event.target.value)} aria-invalid={Boolean(errors.phone)}/>{errors.phone&&<small className="auth-error">{errors.phone}</small>}</label><label>Address line 1 *<input value={form.address1} maxLength={140} onChange={event=>update('address1',event.target.value)} aria-invalid={Boolean(errors.address1)}/>{errors.address1&&<small className="auth-error">{errors.address1}</small>}</label><label>Address line 2<input value={form.address2||''} maxLength={140} onChange={event=>update('address2',event.target.value)}/></label><label>City / Town *<input value={form.city} maxLength={80} onChange={event=>update('city',event.target.value)} aria-invalid={Boolean(errors.city)}/>{errors.city&&<small className="auth-error">{errors.city}</small>}</label><label>District *<select value={form.district} onChange={event=>update('district',event.target.value)} aria-invalid={Boolean(errors.district)}><option value="">Choose a district</option>{sriLankaDistricts.map(district=><option key={district}>{district}</option>)}</select>{errors.district&&<small className="auth-error">{errors.district}</small>}</label><label>Postal code<input value={form.postalCode||''} inputMode="numeric" aria-invalid={Boolean(errors.postalCode)} maxLength={12} onChange={event=>update('postalCode',event.target.value)}/>{errors.postalCode&&<small className="auth-error">{errors.postalCode}</small>}</label></div><footer><button type="button" className="account-button secondary" onClick={()=>setForm(null)}>Cancel</button><button type="submit" className="account-button primary" disabled={busy}>Save Address</button></footer></form>}
    {addresses && !addresses.length&&!form?<div className="account-empty"><span><Plus size={24}/></span><h2>No Saved Addresses</h2><p>Add a delivery address to your account.</p><button className="account-button primary" onClick={()=>openForm()}><Plus size={15}/>Add Address</button></div>:addresses?.length>0&&<div className="address-grid">{addresses.map(address=><AddressCard key={address.id} address={address} disabled={busy} onEdit={openForm} onDefault={makeDefault} onDelete={setDeleting}/>)}</div>}
    {deleting&&<div className="account-modal-backdrop" role="presentation"><section className="account-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="address-delete-title" aria-describedby="address-delete-copy"><span className="eyebrow">REMOVE ADDRESS</span><h3 id="address-delete-title">Delete {deleting.label} address?</h3><p id="address-delete-copy">This removes the saved address from your account.</p><footer><button className="account-button secondary" onClick={()=>setDeleting(null)}>Keep Address</button><button className="account-button danger" onClick={confirmDelete} disabled={busy}>Delete Address</button></footer></section></div>}
  </section>}
