import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import PhonePowerIntro from '../common/PhonePowerIntro.jsx'
import { hasCompletedPhoneIntro, rememberPhoneIntro } from '../../utils/phoneIntroSession.js'

export default function MainLayout() {
  const { pathname } = useLocation()
  const [introComplete, setIntroComplete] = useState(hasCompletedPhoneIntro)
  const main = useRef(null)
  const moveFocus = useRef(false)
  const showIntro = pathname === '/' && !introComplete

  const completeIntro = useCallback(() => {
    rememberPhoneIntro()
    moveFocus.current = true
    setIntroComplete(true)
  }, [])

  useLayoutEffect(() => {
    if (showIntro || !moveFocus.current) return
    moveFocus.current = false
    if (pathname === '/') main.current?.focus({ preventScroll: true })
  }, [showIntro, pathname])

  return <>
    <div className="phone-intro-content" inert={showIntro}>
      <Navbar />
      <main ref={main} tabIndex={-1} className="page-main motion-page" key={pathname}><Outlet context={showIntro} /></main>
      <Footer />
    </div>
    {showIntro && <PhonePowerIntro onComplete={completeIntro}/>}
  </>
}
