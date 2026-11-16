import { useEffect, useRef } from 'react'
import shoppingJourney from '../../assets/images/FixKart Shopping Journey.mp4'

export default function ShoppingHeroVideo({ heroRef, onPlaying }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const hero = heroRef.current
    if (!video || !hero || !window.IntersectionObserver) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let failed = false
    let generation = 0
    const fallback = () => {
      failed = true
      video.pause()
      onPlaying(false)
    }
    const sync = () => {
      const attempt = ++generation
      if (!visible || document.hidden || reducedMotion.matches || failed) {
        video.pause()
        if (reducedMotion.matches) {
          if (video.hasAttribute('src')) {
            video.removeAttribute('src')
            video.load()
          }
          onPlaying(false)
        }
        return
      }
      if (!video.hasAttribute('src')) video.src = shoppingJourney
      video.play().then(() => {
        if (attempt === generation && !failed) onPlaying(true)
      }).catch(() => {
        if (attempt === generation) onPlaying(false)
      })
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(hero)
    video.addEventListener('error', fallback)
    document.addEventListener('visibilitychange', sync)
    reducedMotion.addEventListener('change', sync)
    return () => {
      generation += 1
      observer.disconnect()
      video.removeEventListener('error', fallback)
      document.removeEventListener('visibilitychange', sync)
      reducedMotion.removeEventListener('change', sync)
      video.pause()
      if (video.hasAttribute('src')) {
        video.removeAttribute('src')
        video.load()
      }
    }
  }, [heroRef, onPlaying])

  return <div className="phase-hero-video" aria-hidden="true">
    <video ref={videoRef} muted playsInline loop preload="none" tabIndex={-1}/>
  </div>
}
