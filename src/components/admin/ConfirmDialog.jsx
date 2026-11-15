import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import useModalFocus from '../../hooks/useModalFocus.js'

export default function ConfirmDialog({ title, description, confirmLabel = 'Confirm', danger = true, onConfirm, onCancel }) {
  const layer = useRef(null)
  const pending = useRef(false)
  const cancel = useRef(onCancel)
  useLayoutEffect(() => { cancel.current = onCancel }, [onCancel])
  const titleId = useId()
  const descriptionId = useId()
  const [busy, setBusy] = useState(false)
  const close = useCallback(() => {
    if (!pending.current) cancel.current()
  }, [])
  useModalFocus(layer, close)

  async function confirm() {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    try { await onConfirm() }
    finally { pending.current = false; setBusy(false) }
  }

  return <div ref={layer} className="admin-dialog-backdrop" role="presentation">
    <section className="admin-dialog" role="alertdialog" aria-modal="true" aria-labelledby={titleId}
      aria-describedby={descriptionId} aria-busy={busy} tabIndex={-1}>
      <span className="admin-dialog-icon"><AlertTriangle size={21}/></span>
      <h2 id={titleId}>{title}</h2><p id={descriptionId}>{description}</p>
      <footer>
        <button className="admin-button secondary" aria-disabled={busy} onClick={close}>Cancel</button>
        <button className={`admin-button ${danger ? 'danger' : 'primary'}`} aria-disabled={busy}
          onClick={confirm}>{busy ? 'Working…' : confirmLabel}</button>
      </footer>
    </section>
  </div>
}
