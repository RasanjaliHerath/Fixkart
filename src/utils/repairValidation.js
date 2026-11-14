export const emailIsValid = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const phoneIsValid = (value) => {
  const digits = value.replace(/\D/g, '')
  return /^(?:0?7\d{8}|947\d{8})$/.test(digits)
}
export function getSriLankaToday() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const part = (type) => parts.find((item) => item.type === type)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}
export const dateIsValid = (value) => Boolean(value) && value >= getSriLankaToday()
export function validateRepairStep(step, data) {
  const errors = {}
  if (step === 0) {
    if (!data.brand || (data.brand === 'Other' && !data.customBrand.trim())) errors.brand = 'Enter or choose your phone brand.'
    if (!data.model.trim()) errors.model = 'Enter your phone model.'
    if (!data.service) errors.service = 'Choose a repair service.'
  }
  if (step === 1 && !data.problem.trim()) errors.problem = 'Describe the problem so the team can review your request.'
  if (step === 2) {
    if (!data.name.trim()) errors.name = 'Enter your name.'
    if (!emailIsValid(data.email)) errors.email = 'Enter a valid email address.'
    if (!phoneIsValid(data.phone)) errors.phone = 'Enter a valid Sri Lankan phone number.'
    if (!dateIsValid(data.date)) errors.date = 'Choose today or a future date.'
    if (!data.time) errors.time = 'Choose a preferred time window.'
    if (!data.consent) errors.consent = 'Consent is required to submit your repair request.'
  }
  return errors
}
export function validateRepairImage(file) {
  if (!file) return ''
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Choose a JPEG, PNG or WebP image.'
  if (file.size > 5 * 1024 * 1024) return 'Image must be 5 MB or smaller.'
  return ''
}
