import { motion } from 'motion/react'
import { ArrowRight, ShieldCheck, Smartphone, Wrench } from 'lucide-react'
import Container from '../common/Container.jsx'
import Logo from '../common/Logo.jsx'
export default function AuthFormLayout({ children, kind = 'login' }) {
  return <Container className="auth-page"><section className="auth-shell">
    <aside className="auth-brand-panel"><Logo/><span className="eyebrow">BEST PARTS. BEST REPAIRS.</span><h2>{kind === 'register' ? 'Make room for easier tech care.' : 'Everything for your mobile life.'}</h2><p>Explore trusted repair services, useful accessories and the right parts for your device.</p><div className="auth-illustration" aria-hidden="true"><div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/><span className="auth-phone"><Smartphone size={66}/></span><span className="auth-float float-one"><Wrench size={17}/>Repair support</span><span className="auth-float float-two"><ShieldCheck size={17}/>Demo account mode</span></div><small><ArrowRight size={13}/> A simple place to shop, repair and keep track.</small></aside>
    <motion.div className="auth-form-panel" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:.25}}>{children}</motion.div>
  </section></Container>
}
