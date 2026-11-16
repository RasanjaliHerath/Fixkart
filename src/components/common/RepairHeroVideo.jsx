import { useEffect, useRef, useState } from 'react'
import repairVideo from '../../assets/images/repairvedio.mp4'

export default function RepairHeroVideo({ heroRef, onReady }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    const hero = heroRef.current
    if (!video || !hero || !window.IntersectionObserver) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let disposed = false
    let requested = false
    let failed = false

    const showFallback = () => {
      setPlaying(false)
      onReady(false)
    }
    const fail = () => {
      failed = true
      video.pause()
      showFallback()
    }
    const start = () => {
      if (reducedMotion.matches || !visible || document.hidden || failed) {
        requested = false
        video.pause()
        if (reducedMotion.matches) showFallback()
        return
      }
      if (requested) return
      requested = true
      if (!video.hasAttribute('src')) video.src = repairVideo
      video.play().catch(() => {
        if (!disposed && requested) showFallback()
      })
    }
    const ready = () => {
      if (requested && !reducedMotion.matches && !failed) {
        setPlaying(true)
        onReady(true)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    observer.observe(hero)
    video.addEventListener('playing', ready)
    video.addEventListener('error', fail)
    document.addEventListener('visibilitychange', start)
    reducedMotion.addEventListener('change', start)
    return () => {
      disposed = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', start)
      reducedMotion.removeEventListener('change', start)
      video.removeEventListener('playing', ready)
      video.removeEventListener('error', fail)
      video.pause()
    }
  }, [heroRef, onReady])

  return <div className={`repair-hero-video ${playing ? 'is-playing' : ''}`} aria-hidden="true">
    <video ref={videoRef} muted playsInline loop preload="none" tabIndex={-1}/>
  </div>
}
