import { useEffect } from 'react'
import '../../styles/phone-intro.css'

export default function PhonePowerIntro({ onComplete }) {
  useEffect(() => {
    // If a user stylesheet disables animation events, the storefront still opens.
    const fallback = window.setTimeout(onComplete, 1900)
    return () => window.clearTimeout(fallback)
  }, [onComplete])

  return <div className="phone-intro" role="status" aria-label="FixKart, Best Parts. Best Repairs."
    onAnimationEnd={event => {
      if (event.target === event.currentTarget) onComplete()
    }}>
    <div className="phone-intro-device" aria-hidden="true">
      <div className="phone-intro-screen">
        <div className="phone-intro-light"/>
        <span className="phone-intro-camera"/>
        <div className="phone-intro-brand">
          <strong>Fix<span>Kart</span></strong>
          <p>Best Parts. Best Repairs.</p>
        </div>
        <span className="phone-intro-gesture"/>
      </div>
    </div>
  </div>
}

