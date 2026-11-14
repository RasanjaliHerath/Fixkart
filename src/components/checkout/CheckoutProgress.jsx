import { Check } from 'lucide-react'
const labels=['Customer','Delivery','Payment','Review']
export default function CheckoutProgress({ step, onEdit }) { return <nav className="checkout-progress" aria-label={`Checkout step ${step+1} of 4: ${labels[step]}`}>{labels.map((label,index)=><button key={label} type="button" className={`${step===index?'current':''} ${step>index?'complete':''}`} aria-current={step===index?'step':undefined} disabled={index>step} onClick={()=>index<step&&onEdit(index)}><span>{index<step?<Check size={14}/>:index+1}</span><b>{label}</b></button>)}</nav> }
