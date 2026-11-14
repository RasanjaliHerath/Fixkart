import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from 'lucide-react'
import Container from '../components/common/Container.jsx'
import CheckoutProgress from '../components/checkout/CheckoutProgress.jsx'
import CustomerInfoStep from '../components/checkout/CustomerInfoStep.jsx'
import DeliveryStep from '../components/checkout/DeliveryStep.jsx'
import PaymentStep from '../components/checkout/PaymentStep.jsx'
import ReviewOrderStep from '../components/checkout/ReviewOrderStep.jsx'
import OrderSummary from '../components/checkout/OrderSummary.jsx'
import { CartContext } from '../context/CartState.js'
import useAdminDemo from '../hooks/useAdminDemo.js'
import { applyServerQuotes, calculateCart, cartLineKey } from '../utils/cartUtils.js'
import { validateCheckoutStep } from '../utils/checkoutValidation.js'
import useAuth from '../hooks/useAuth.js'
import { getProductById } from '../services/productService.js'
import { quoteOffer } from '../services/promotionService.js'
import useCartQuotes from '../hooks/useCartQuotes.js'
import { submitCheckout } from '../services/orderService.js'
import '../styles/phase5.css'

const checkoutInitial={name:'',email:'',phone:'',address1:'',address2:'',city:'',district:'',postalCode:'',notes:'',payment:'cod'}
export default function Checkout() {
  const { customer, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Container><p role="status">Checking your session…</p></Container>
  if (!customer?.id) return <Container><Link to="/login" state={{ from: location }}>Sign in to check out</Link></Container>
  return <CustomerCheckout key={customer.id} customer={customer} />
}

function CustomerCheckout({ customer }) {
  const [params]=useSearchParams(); const navigate=useNavigate(); const {items,consumeItems}=useContext(CartContext); const {products: cachedProducts,productsLoading,productsError,refreshProducts}=useAdminDemo()
  const buyNow=params.get('scope')==='buy-now'; const requestedLine=params.get('line')||''
  const includedItems=useMemo(()=>buyNow?items.filter((item)=>cartLineKey(item)===requestedLine):items,[buyNow,items,requestedLine])
  const [liveProduct, setLiveProduct] = useState(null)
  const products = useMemo(() => liveProduct ? [liveProduct] : cachedProducts, [liveProduct, cachedProducts])
  useEffect(() => { refreshProducts().catch(() => {}) }, [refreshProducts])
  const base=useMemo(()=>calculateCart(includedItems,undefined,products,true),[includedItems,products]); const [step,setStep]=useState(0); const [values,setValues]=useState({ ...checkoutInitial, name: customer.name, email: customer.email, phone: customer.phone, address1: customer.address }); const [errors,setErrors]=useState({}); const [saving,setSaving]=useState(false); const [error,setError]=useState('')
  const pricing = useCartQuotes(base.lines, includedItems.length === 1 && !productsLoading && !productsError)
  const [review, setReview] = useState(null)
  const line = base.lines[0]
  const reviewKey = line ? line.product.id + ':' + line.quantity : ''
  const reviewedQuotes = review?.key === reviewKey ? [review.quote] : pricing.quotes
  const calculation = applyServerQuotes(base, reviewedQuotes)
  const set=(key,value)=>setValues((current)=>({...current,[key]:value}))
  const next=()=>{const nextErrors=validateCheckoutStep(step,values);setErrors(nextErrors);if(!Object.keys(nextErrors).length)setStep((current)=>Math.min(3,current+1))}
  const pending = useRef(false)
  const retry = useRef(null)
  const placeOrder = async event => {
    event.preventDefault()
    if (pending.current || step !== 3 || includedItems.length !== 1) return
    const deliveryErrors = validateCheckoutStep(1, values)
    if (Object.keys(deliveryErrors).length) {
      setErrors(deliveryErrors)
      setStep(1)
      return
    }
    const item = includedItems[0]
    const deliveryAddress = [values.address1, values.address2, values.city, values.district, values.postalCode, values.notes]
      .map(value => value.trim()).filter(Boolean).join(', ')
    if (deliveryAddress.length > 500) {
      setError('Use 500 characters or fewer for the full delivery address and notes.')
      return
    }
    const payload = { productId: Number(item.id), quantity: item.quantity, deliveryAddress }
    const signature = JSON.stringify(payload)
    if (retry.current?.signature !== signature) {
      if (productsLoading || productsError || !reviewedQuotes || calculation.warnings.length) {
        setError('Resolve catalog or stock issues before placing your order.')
        return
      }

    }
    pending.current = true
    setSaving(true)
    setError('')
    try {
      if (retry.current?.signature !== signature) {
        const current = await getProductById(item.id)
        setLiveProduct(current)
        if (current.stock < payload.quantity) {
          setError('There is insufficient stock. Review your cart.')
          return
        }
        const latest = await quoteOffer(item.id, payload.quantity)
        if (Number(latest.totalPrice) !== Number(reviewedQuotes[0].totalPrice)) {
          setReview({ key: reviewKey, quote: latest })
          setError('The total changed. Review the updated amount before placing your order.')
          return
        }
        retry.current = { signature, key: crypto.randomUUID(), reviewedTotal: latest.totalPrice }
      }
      const receipt = await submitCheckout({ ...payload, requestKey: retry.current.key,
        reviewedTotal: retry.current.reviewedTotal })
      let cartWarning
      try { consumeItems([{ lineKey: cartLineKey(item), quantity: payload.quantity }]) }
      catch { cartWarning = 'Your order was saved. Review your cart because it could not be updated.' }
      refreshProducts().catch(() => {})
      navigate('/order-confirmation/' + receipt.id, { replace: true, state: { cartWarning } })
    } catch (err) {
      const status = err.response?.status
      if (status === 409) {
        const reviewed = retry.current?.reviewedTotal
        retry.current = null
        const current = await getProductById(item.id).catch(() => null)
        if (current) {
          setLiveProduct(current)
          const latest = await quoteOffer(item.id, payload.quantity).catch(() => null)
          if (latest && Number(latest.totalPrice) !== Number(reviewed)) {
            setReview({ key: reviewKey, quote: latest })
            setError('The total changed. Review the updated amount before placing your order.')
            return
          }
        }
      }
      setError(status === 401 ? 'Your session expired. Sign in again to continue.' :
        status === 409 ? 'This order conflicts with current stock or an earlier checkout attempt.' :
        err.userMessage || 'Checkout failed. Your cart is unchanged.')
    } finally {
      pending.current = false
      setSaving(false)
    }
  }
  const scopeLabel = 'One product per order. Other items stay in your cart.'
  return <div className="checkout-page-v2"><Container><nav className="pdp-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><Link to="/cart">Cart</Link><ChevronRight size={14}/><span aria-current="page">Checkout</span></nav><header className="checkout-page-heading"><div><span className="eyebrow">CHECKOUT</span><h1>Complete your order</h1><p>{scopeLabel}</p></div><span className="checkout-safe-label"><ShieldCheck size={16}/>No card details collected</span></header>
    <p className="checkout-form-error" role="note">Select one cart line using Buy Now, or keep a single line in your cart.</p>
    {(productsLoading||productsError)&&<p role={productsError?'alert':'status'}>{productsLoading?'Checking current catalog prices and stock…':productsError}</p>}
    {pricing.error && <p role="alert">{pricing.error}</p>}{pricing.loading && <p role="status">Checking offers…</p>}
    {includedItems.length !== 1?<div className="checkout-unavailable"><span className="eyebrow">NOTHING TO CHECK OUT</span><h2>{buyNow?'Selected item is no longer in your cart':includedItems.length ? 'Choose one product' : 'Your cart is empty'}</h2><p>{buyNow?'Return to the product page and select Buy Now again.':includedItems.length ? 'Use Buy Now on a product or leave one line in the cart.' : 'Add an item to your cart before continuing.'}</p><Link className="ro-button primary" to={buyNow?'/shop':'/cart'}>{buyNow?'Browse Products':'Return to Cart'} <ArrowRight size={16}/></Link></div>:<div className="checkout-layout-v2"><section className="checkout-form-card"><CheckoutProgress step={step} onEdit={(index)=>{setStep(index);setErrors({})}}/><form onSubmit={placeOrder} noValidate><fieldset disabled={saving} style={{ minWidth: 0, margin: 0, padding: 0, border: 0 }}><AnimatePresence mode="wait"><motion.div key={step} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}} transition={{duration:.16}}>{step===0&&<CustomerInfoStep values={values} set={set} errors={errors} readOnly />}{step===1&&<DeliveryStep values={values} set={set} errors={errors}/ >}{step===2&&<PaymentStep value={values.payment} set={(value)=>set('payment',value)} error={errors.payment}/ >}{step===3&&<ReviewOrderStep values={values} setStep={setStep} calculation={calculation} lines={calculation.lines} scopeLabel={scopeLabel}/>}</motion.div></AnimatePresence><div className="checkout-form-actions">{step>0&&<button type="button" className="ro-button secondary" onClick={()=>{setStep((current)=>current-1);setErrors({})}}><ArrowLeft size={16}/>Back</button>}{step<3?<button type="button" className="ro-button primary" onClick={next}>Continue <ArrowRight size={16}/></button>:<button type="submit" className="ro-button primary" disabled={saving || productsLoading || !reviewedQuotes}>{saving?'Placing order…':'Place Order'} <ArrowRight size={16}/></button>}</div>{error&&<p className="checkout-form-error" role="alert">{error}</p>}{calculation.warnings.length>0&&<div className="checkout-form-error" role="alert">{calculation.warnings.map((warning)=><p key={`${warning.key}-${warning.message}`}>{warning.message}</p>)}<Link to="/cart">Review your cart</Link></div>}</fieldset></form></section><OrderSummary items={includedItems} calculation={calculation} realCheckout/></div>}
    </Container></div>
}

