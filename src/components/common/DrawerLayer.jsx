import { useRef } from 'react'
import { useIsPresent } from 'motion/react'
import useModalFocus from '../../hooks/useModalFocus.js'

export default function DrawerLayer({ children, className, onClose, lockPagePosition = false }) {
  const layer = useRef(null)
  const present = useIsPresent()
  useModalFocus(layer, onClose, present, lockPagePosition)
  return <div ref={layer} className={className} inert={!present}
    style={present ? undefined : { pointerEvents: 'none' }}>{children}</div>
}
