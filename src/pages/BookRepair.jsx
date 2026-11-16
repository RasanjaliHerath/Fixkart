import RepairHeroVideo from '../components/common/RepairHeroVideo.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, Clock3, ImagePlus, MapPin, ShieldCheck, Smartphone, Sparkles, Trash2, Wrench } from 'lucide-react'
import Container from '../components/common/Container.jsx'
import { devices } from '../data/devices.js'
import useAuth from '../hooks/useAuth.js'
import useAdminDemo from '../hooks/useAdminDemo.js'
import { repairServices } from '../data/repairServices.js'
import { createRepairBooking } from '../services/repairService.js'
import { getSriLankaToday, validateRepairImage, validateRepairStep } from '../utils/repairValidation.js'
import { getOfferStatus } from '../utils/offerUtils.js'
import '../styles/repair-offers.css'

const steps = ['Device', 'Problem', 'Appointment', 'Review']
const brands = ['Samsung', 'Apple', 'Xiaomi', 'Oppo', 'Vivo', 'Huawei', 'Realme', 'Other']
const times = ['9:00 AM – 11:00 AM', '11:00 AM – 1:00 PM', '2:00 PM – 4:00 PM', '4:00 PM – 6:00 PM']
const initial = { brand: '', customBrand: '', model: '', service: '', age: '', deviceInfo: '', problem: '', started: '', working: '', repaired: '', name: '', email: '', phone: '', date: '', time: '', contact: 'Email', notes: '', consent: false }

function Field({ label, error, children, required }) { return <label className="repair-field"><span>{label}{required && <b aria-hidden="true"> *</b>}</span>{children}{error && <small role="alert">{error}</small>}</label> }
function RepairServiceCards({ selected, onSelect }) { return <div className="repair-service-grid">{repairServices.map(({ id, title, description, Icon }) => <motion.button type="button" whileHover={{ y: -3 }} className={`repair-service-card ${selected === id ? 'selected' : ''}`} key={id} onClick={() => onSelect(id)} aria-pressed={selected === id}><span className="repair-service-icon"><Icon size={20} /></span><span className="repair-service-name">{title}</span><span className="repair-service-description">{description}</span><span className="repair-service-bottom">Quote after assessment {selected === id ? <Check size={16} /> : <span>Select</span>}</span></motion.button>)}</div> }

export default function BookRepair() {
  const heroRef = useRef(null)
  const [heroVideoReady, setHeroVideoReady] = useState(false)
  const { customer, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const draft = location.state?.repairDraft
  const pending = useRef(false)
  const { offers } = useAdminDemo()
  const [params] = useSearchParams()
  const validService = repairServices.some((service) => service.id === params.get('service')) ? params.get('service') : ''
  const requestedOffer = offers.find((item) => item.id === params.get('offer') && item.type === 'Repair Service Promotion' && item.service === validService && getOfferStatus(item) === 'active')
  const [data, setData] = useState(() => ({ ...initial, service: validService, ...draft?.data }))
  const offer = requestedOffer?.service === data.service ? requestedOffer : null
  const [step, setStep] = useState(draft?.step ?? 0)
  const [errors, setErrors] = useState({})
  const [photos, setPhotos] = useState([])
  const photoUrls = useRef(new Set())
  const [photoError, setPhotoError] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    const urls = photoUrls.current
    return () => { urls.forEach(url => URL.revokeObjectURL(url)); urls.clear() }
  }, [])
  const hasDraft = Boolean(data.service !== validService || Object.entries(data).some(([key, value]) => key !== 'service' && value !== initial[key]) || photos.length)
  useEffect(() => {
    if (!hasDraft || confirmation) return undefined
    const warnBeforeLeaving = (event) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [hasDraft, confirmation])
  const selectedService = repairServices.find((service) => service.id === data.service)
  const today = useMemo(() => getSriLankaToday(), [])
  const set = (key, value) => setData((current) => ({ ...current, [key]: value }))
  const formData = { ...data, name: customer?.id ? customer.name : "", email: customer?.id ? customer.email : "" }
  const next = () => {
    if (step === 2 && !customer?.id) {
      navigate('/login', { state: { from: location, returnState: { repairDraft: { data, step } } } })
      return
    }
    const nextErrors = validateRepairStep(step, formData); setErrors(nextErrors); if (!Object.keys(nextErrors).length) setStep((current) => Math.min(3, current + 1)) }
  const submit = async (event) => {
    event.preventDefault()
    if (pending.current || loading || step !== 3) return
    if (!customer?.id) {
      navigate('/login', { state: { from: location, returnState: { repairDraft: { data, step } } } })
      return
    }
    setSubmitError('')
    const nextErrors = validateRepairStep(2, formData)
    if (Object.keys(nextErrors).length) { setStep(2); setErrors(nextErrors); return }
    pending.current = true
    setSaving(true)
    try {
      const brand = data.brand === 'Other' ? data.customBrand.trim() : data.brand
      const deviceModel = `${brand} ${data.model.trim()}`.trim()
      const fault = [selectedService?.title, data.problem.trim(), data.deviceInfo.trim() && `Device information: ${data.deviceInfo.trim()}`, `Preferred appointment: ${data.date}, ${data.time}. Contact by ${data.contact}`, data.notes.trim() && `Customer note: ${data.notes.trim()}`].filter(Boolean).join(' — ')
      if (deviceModel.length > 120 || fault.length > 1000) {
        setSubmitError("Shorten the device model to 120 characters and the combined request details to 1,000 characters.")
        return
      }
      const saved = await createRepairBooking({ phone: data.phone.trim(), deviceModel, fault }, photos.map(photo => photo.file))
      clearPhotos()
      setConfirmation({ ...saved, reference: String(saved.id), backendSaved: true })
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/login', { state: { from: location, returnState: { repairDraft: { data, step } } } })
        return
      }
      setSubmitError(error.userMessage || 'The repair request could not be sent. Your form details are still here; try again.') } finally { pending.current = false; setSaving(false) }
  }
  const choosePhoto = event => {
    const files = Array.from(event.target.files)
    event.target.value = ''
    const issue = photos.length + files.length > 3 ? 'Choose up to three photos.' : files.map(validateRepairImage).find(Boolean)
    setPhotoError(issue || '')
    if (issue) return
    const added = files.map(file => {
      const url = URL.createObjectURL(file)
      photoUrls.current.add(url)
      return { file, url }
    })
    setPhotos(current => [...current, ...added])
  }
  const removePhoto = url => {
    URL.revokeObjectURL(url)
    photoUrls.current.delete(url)
    setPhotos(current => current.filter(photo => photo.url !== url))
    setPhotoError('')
  }
  const clearPhotos = () => {
    photoUrls.current.forEach(url => URL.revokeObjectURL(url))
    photoUrls.current.clear()
    setPhotos([])
    setPhotoError('')
  }
  const reset = () => { clearPhotos(); setData(initial); setStep(0); setErrors({}); setConfirmation(null); setSubmitError('') }

  return <div className="repair-page">
    <Container><nav className="ro-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} /><span>Book Repair</span></nav></Container>
    <section ref={heroRef} className={`repair-hero ${heroVideoReady ? "has-video" : ""}`}><RepairHeroVideo heroRef={heroRef} onReady={setHeroVideoReady}/><Container className="repair-hero-grid"><motion.div className="repair-hero-copy" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}><span className="ro-eyebrow"><Wrench size={14} /> FIXKART REPAIR REQUESTS</span><h1>Your Phone Deserves <em>Expert Care.</em></h1><p>Tell us what is wrong with your device and request a convenient repair appointment with FixKart.</p><div className="ro-actions"><a className="ro-button primary" href="#repair-form">Book a Repair <ArrowRight size={16} /></a><a className="ro-button secondary" href="#repair-services">Explore Repair Services</a></div><div className="repair-hero-note"><ShieldCheck size={17} /> Sign in to submit and track your repair request.</div></motion.div><motion.div className="repair-hero-art" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .5 }} aria-label="Illustration of a phone and repair tools" role="img"><div className="repair-art-orbit" /><div className="repair-phone"><div className="repair-phone-camera" /><Smartphone size={115} strokeWidth={1.1} /><span>FIXKART</span></div><span className="repair-tool repair-tool-one"><Wrench size={23} /></span><span className="repair-tool repair-tool-two"><Sparkles size={22} /></span><span className="repair-art-caption">CARE FOR YOUR DEVICE</span></motion.div></Container></section>
    <Container>
      <section className="repair-how section-pad"><div className="ro-section-title"><span className="ro-eyebrow">A SIMPLE PROCESS</span><h2>How it works</h2><p>Share a few details so the service team can review your request.</p></div><div className="repair-how-grid">{[['01','Select Your Device','Tell us the brand and model.','smart'],['02','Describe the Problem','Share what your phone is doing.','problem'],['03','Choose Your Preferred Date','Request a date and time window.','calendar'],['04','Submit Your Request','The team can review your details.','send']].map(([num,title,desc,icon])=><div className="repair-how-item" key={num}><span className="repair-how-number">{num}</span><span className="repair-how-icon">{icon === 'calendar' ? <CalendarDays /> : icon === 'problem' ? <Wrench /> : icon === 'send' ? <Check /> : <Smartphone />}</span><strong>{title}</strong><p>{desc}</p></div>)}</div></section>
      <section className="repair-services-section section-pad" id="repair-services"><div className="ro-section-title"><span className="ro-eyebrow">REPAIR SERVICES</span><h2>What does your device need?</h2><p>Select a service to prefill your request. Final pricing follows assessment.</p></div><RepairServiceCards selected={data.service} onSelect={(service) => { set('service', service); setErrors((current) => ({ ...current, service: '' })) }} /><p className="repair-price-note">All services: <strong>Quote after assessment</strong> · No fixed repair prices are shown.</p></section>
      <section className="booking-section section-pad" id="repair-form"><div className="ro-section-title"><span className="ro-eyebrow">REPAIR BOOKING</span><h2>Tell us a little more</h2><p>Your details stay editable as you move through the request.</p></div>
        {confirmation ? <BookingConfirmation booking={confirmation} onReset={reset} /> : <div className="repair-form-shell"><div className="booking-progress" aria-label={`Step ${step + 1} of 4: ${steps[step]}`} role="group">{steps.map((label, index)=><button type="button" key={label} className={`booking-progress-step ${index === step ? 'current' : ''} ${index < step ? 'complete' : ''}`} onClick={() => index < step && setStep(index)} aria-current={index === step ? 'step' : undefined} disabled={index > step}><span>{index < step ? <Check size={15} /> : index + 1}</span><b>{label}</b></button>)}</div>
          <p className="repair-draft-note">Your form details are kept when you sign in.</p>
          <form onSubmit={submit} noValidate>
            <AnimatePresence mode="wait"><motion.div key={step} className="repair-step-content" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: .18 }}>
              {step === 0 && <><div className="repair-step-heading"><span>STEP 1</span><h3>Device information</h3><p>Which device would you like us to look at?</p></div><div className="repair-fields two"><Field label="Phone brand" required error={errors.brand}><select value={data.brand} onChange={(e)=>{set('brand',e.target.value);set('model','')}}><option value="">Choose a brand</option>{brands.map((brand)=><option key={brand}>{brand}</option>)}</select></Field>{data.brand === 'Other' ? <Field label="Enter phone brand" required error={errors.brand}><input value={data.customBrand} onChange={(e)=>set('customBrand',e.target.value)} placeholder="Your phone brand" /></Field> : null}<Field label="Phone model" required error={errors.model}><input list="repair-models" value={data.model} onChange={(e)=>set('model',e.target.value)} placeholder="e.g. Galaxy A54" /><datalist id="repair-models">{devices.filter((device)=>!data.brand || device.brand.toLowerCase() === data.brand.toLowerCase()).map((device)=><option key={device.id} value={device.name} />)}</datalist></Field><Field label="Repair service" required error={errors.service}><select value={data.service} onChange={(e)=>set('service',e.target.value)}><option value="">Choose a service</option>{repairServices.map((service)=><option key={service.id} value={service.id}>{service.title}</option>)}</select></Field><Field label="Device age (optional)"><select value={data.age} onChange={(e)=>set('age',e.target.value)}><option value="">Select age</option><option>Less than 1 year</option><option>1–2 years</option><option>2–4 years</option><option>More than 4 years</option><option>Not sure</option></select></Field><Field label="Additional device information"><textarea value={data.deviceInfo} onChange={(e)=>set('deviceInfo',e.target.value)} placeholder="Storage, variant or anything else that may help" rows="3" /></Field></div>{offer && <p className="repair-promo-ref"><Sparkles size={15} /> Demo promotion reference: <strong>{offer.id}</strong> · Eligibility and final cost subject to assessment.</p>}</>}
              {step === 1 && <><div className="repair-step-heading"><span>STEP 2</span><h3>Problem details</h3><p>Describe the issue in your own words. Add up to three photos of the issue.</p></div><div className="repair-fields"><Field label="Describe your problem" required error={errors.problem}><textarea value={data.problem} onChange={(e)=>set('problem',e.target.value)} rows="5" placeholder="What happened? What have you noticed?" /></Field><div className="repair-fields two"><Field label="When did the problem start?"><select value={data.started} onChange={(e)=>set('started',e.target.value)}><option value="">Select (optional)</option><option>Today</option><option>In the last week</option><option>More than a week ago</option><option>Not sure</option></select></Field><Field label="Is the device still working?"><select value={data.working} onChange={(e)=>set('working',e.target.value)}><option value="">Choose</option><option>Yes</option><option>No</option><option>Partially</option></select></Field><Field label="Has it been repaired before?"><select value={data.repaired} onChange={(e)=>set('repaired',e.target.value)}><option value="">Choose</option><option>Yes</option><option>No</option><option>Not sure</option></select></Field></div><div className="repair-photo-field"><span>Device photos (optional)</span>
                {photos.map(photo => <div key={photo.url} className="repair-photo-preview"><img src={photo.url} alt="Selected repair photo"/><span>{photo.file.name}</span><button disabled={saving} type="button" aria-label="Remove photo" onClick={() => removePhoto(photo.url)}><Trash2 size={17}/></button></div>)}
                {photos.length < 3 && <label className="repair-upload"><ImagePlus size={20}/><span>Add photos <small>JPG, PNG or WebP · up to 5 MB each</small></span><input multiple type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto}/></label>}
                {photoError && <small role="alert">{photoError}</small>}</div></div></>}
              {step === 2 && <><div className="repair-step-heading"><span>STEP 3</span><h3>Contact and appointment</h3><p>These are preferred contact details and an appointment request.</p></div><div className="repair-fields two"><Field label="Full name" required error={errors.name}><input autoComplete="name" value={formData.name} readOnly placeholder="Your name" /></Field><Field label="Email address" required error={errors.email}><input type="email" autoComplete="email" value={formData.email} readOnly placeholder="you@example.com" /></Field><Field label="Phone number" required error={errors.phone}><input type="tel" autoComplete="tel" value={data.phone} onChange={(e)=>set('phone',e.target.value)} placeholder="07X XXX XXXX or +94 7X XXX XXXX" /></Field><Field label="Preferred contact method"><select value={data.contact} onChange={(e)=>set('contact',e.target.value)}><option>Email</option><option>Phone</option></select></Field><Field label="Preferred repair date" required error={errors.date}><input type="date" min={today} value={data.date} onChange={(e)=>set('date',e.target.value)} /></Field><Field label="Preferred time window" required error={errors.time}><select value={data.time} onChange={(e)=>set('time',e.target.value)}><option value="">Choose a preferred window</option>{times.map((time)=><option key={time}>{time}</option>)}</select></Field><p className="repair-time-hint"><Clock3 size={15}/> Example preferred time windows only. Availability will be confirmed by the service team.</p><Field label="Additional notes (optional)"><textarea value={data.notes} onChange={(e)=>set('notes',e.target.value)} rows="3" placeholder="Anything else you would like us to know" /></Field><label className="repair-consent"><input type="checkbox" checked={data.consent} onChange={(e)=>set('consent',e.target.checked)} /><span>I agree to send my contact and request details to FixKart.</span></label>{errors.consent && <small className="repair-error" role="alert">{errors.consent}</small>}</div></>}
              {step === 3 && <><div className="repair-step-heading"><span>STEP 4</span><h3>Review your request</h3><p>Check the details before submitting them to FixKart.</p></div><div className="repair-review"><ReviewGroup title="Device information" edit={()=>setStep(0)}><ReviewRow label="Device" value={`${data.brand === 'Other' ? data.customBrand : data.brand} ${data.model}`} /><ReviewRow label="Repair service" value={selectedService?.title || '—'} /><ReviewRow label="Device age" value={data.age || 'Not provided'} /><ReviewRow label="Details" value={data.deviceInfo || 'Not provided'} /></ReviewGroup><ReviewGroup title="Problem details" edit={()=>setStep(1)}><ReviewRow label="Problem" value={data.problem} /><ReviewRow label="Still working" value={data.working || 'Not provided'} /><ReviewRow label="Repaired before" value={data.repaired || 'Not provided'} /><ReviewRow label="Photo" value={photos.length ? photos.map(photo => photo.file.name).join(', ') : 'Not provided'} /></ReviewGroup><ReviewGroup title="Contact and preference" edit={()=>setStep(2)}><ReviewRow label="Customer" value={formData.name} /><ReviewRow label="Email" value={formData.email} /><ReviewRow label="Phone" value={data.phone} /><ReviewRow label="Preferred contact" value={data.contact} /><ReviewRow label="Preferred date" value={data.date} /><ReviewRow label="Preferred time" value={data.time} /><ReviewRow label="Notes" value={data.notes || 'Not provided'} /></ReviewGroup></div><p className="repair-confirmation-notice">Your appointment preference is included in the request details. Selected photos are saved with your request.</p></>}
            </motion.div></AnimatePresence>
            <div className="repair-form-actions">{step > 0 && <button type="button" className="ro-button secondary" onClick={()=>{setStep((current)=>current-1);setErrors({})}}><ArrowLeft size={16}/> Back</button>}{step < 3 ? <button type="button" className="ro-button primary" disabled={loading} onClick={next}>{step === 2 && !customer?.id ? "Sign in to continue" : "Continue"} <ArrowRight size={16}/></button> : <button type="submit" className="ro-button primary" disabled={saving || loading}>{saving ? 'Saving…' : 'Submit Repair Request'} <Check size={16}/></button>}</div>{submitError && <p role="alert" className="repair-error">{submitError}</p>}
          </form></div>}
      </section>
      <section className="repair-tracking section-pad"><div className="repair-tracking-icon"><MapPin size={23}/></div><div><span className="ro-eyebrow">AFTER SUBMISSION</span><h2>Keep your booking ID handy</h2><p>Follow the status of your request in My Repairs.</p></div><Link className="ro-button secondary" to="/profile/repairs">My Repairs <ArrowRight size={15}/></Link></section>
      <section className="repair-faq section-pad"><div className="ro-section-title"><span className="ro-eyebrow">GOOD TO KNOW</span><h2>Repair request FAQs</h2></div><div className="repair-faq-grid">{[['How do I request a repair?','Select a service, complete the four request steps and submit the request from your customer account.'],['Is my preferred date automatically confirmed?','No. Your selected date and time are preferences only. The service team must accept an appointment.'],['Can I change my repair request?','Contact the service team with your booking ID to request a change.'],['How is the repair price determined?','The final price is not set here. A quote would follow assessment; no fixed repair pricing is represented in this demo.'],['Can I track my repair status?','Check the latest status in My Repairs.'],['What happens after submitting a request?','FixKart saves the request as pending for the service team.']].map(([q,a])=><details className="repair-faq-item" key={q}><summary>{q}<ChevronRight size={17}/></summary><p>{a}</p></details>)}</div></section>
    </Container>
  </div>
}

function ReviewGroup({ title, edit, children }) { return <section className="repair-review-group"><header><h4>{title}</h4><button type="button" onClick={edit}>Edit</button></header>{children}</section> }
function ReviewRow({ label, value }) { return <div className="repair-review-row"><span>{label}</span><strong>{value}</strong></div> }
function BookingConfirmation({ booking, onReset }) { return <motion.div className="repair-confirmation-card" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }}><span className="repair-confirmation-check"><Check size={30}/></span><span className="ro-eyebrow">BACKEND REQUEST SAVED</span><h3>Repair Request Received</h3><p>The backend confirmed and saved your repair request.</p><div className="repair-reference">BOOKING ID <strong>{booking.id}</strong></div><div className="repair-confirmation-grid"><ReviewRow label="Device model" value={booking.deviceModel} /><ReviewRow label="Reported fault" value={booking.fault} /><ReviewRow label="Current status" value={booking.status} /><ReviewRow label="Submitted" value={booking.bookingDate ? new Date(booking.bookingDate).toLocaleString() : 'Just now'} /></div><p className="repair-confirmation-notice">The service team will confirm appointment availability.</p><div className="repair-confirmation-actions"><button className="ro-button secondary" type="button" onClick={onReset}>Book Another Repair</button><Link className="ro-text-link" to="/">Back to Home</Link></div></motion.div> }
