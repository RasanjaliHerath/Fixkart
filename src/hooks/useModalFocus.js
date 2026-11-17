import { useLayoutEffect } from 'react'

const tabbable = 'a[href], button, input, select, textarea, [tabindex], summary'

function focusable(panel) {
  return [...panel.querySelectorAll(tabbable)].filter(element =>
    element.tabIndex >= 0 && !element.matches(':disabled') &&
    !element.closest('[inert]') && element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible')
}

export default function useModalFocus(layerRef, onClose, active = true, lockPagePosition = false) {
  useLayoutEffect(() => {
    if (!active) return
    const layer = layerRef.current
    const panel = layer?.querySelector('[aria-modal="true"]')
    if (!panel) return
    const trigger = document.activeElement
    const background = []
    const { style } = document.body
    const overflow = style.overflow
    const scrollX = window.scrollX
    const scrollY = window.scrollY
    const previousPosition = { position: style.position, top: style.top, width: style.width }
    style.overflow = 'hidden'
    if (lockPagePosition) Object.assign(style, { position: 'fixed', top: '-' + scrollY + 'px', width: '100%' })

    for (let node = layer; node && node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.setAttribute('inert', '')
          background.push(sibling)
        }
      }
    }

    const moveFocus = (backwards, preventScroll = true) => {
      const controls = focusable(panel)
      const target = (backwards ? controls.at(-1) : controls[0]) || panel
      target.focus({ preventScroll })
    }
    const keydown = event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      } else if (event.key === 'Tab') {
        const controls = focusable(panel)
        const focused = document.activeElement
        if (!controls.includes(focused) || focused === (event.shiftKey ? controls[0] : controls.at(-1))) {
          event.preventDefault()
          moveFocus(event.shiftKey, !lockPagePosition)
        }
      }
    }
    const initial = panel.querySelector('[data-initial-focus]')
    if (initial) initial.focus({ preventScroll: true })
    else moveFocus(false)
    document.addEventListener('keydown', keydown)
    return () => {
      document.removeEventListener('keydown', keydown)
      background.forEach(element => { element.removeAttribute('inert') })
      style.overflow = overflow
      if (lockPagePosition) {
        Object.assign(style, previousPosition)
        window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' })
      }
      const main = layer.closest('main')
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
      queueMicrotask(() => {
        if (document.activeElement !== document.body) return
        if (trigger?.isConnected && trigger.getClientRects().length) {
          trigger.focus({ preventScroll: true })
        } else if (main?.isConnected) {
          const previous = main.getAttribute('tabindex')
          main.setAttribute('tabindex', '-1')
          main.focus({ preventScroll: true })
          if (previous === null) main.removeAttribute('tabindex')
          else main.setAttribute('tabindex', previous)
        }
      })
    }
  }, [active, layerRef, onClose, lockPagePosition])
}


