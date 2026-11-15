import { sriLankaDistricts } from '../data/sriLankaDistricts.js'
import { emailIsValid, phoneIsValid } from './repairValidation.js'

export function validateCheckoutStep(step, values) {
  const errors = {}
  if (step === 0) {
    if (!values.name.trim()) errors.name = 'Enter your full name.'
    if (!emailIsValid(values.email)) errors.email = 'Enter a valid email address.'
    if (!phoneIsValid(values.phone)) errors.phone = 'Enter a valid Sri Lankan phone number.'
  }
  if (step === 1) {
    if (values.address1.trim().length < 5) errors.address1 = 'Enter a complete delivery address.'
    if (values.address1.length > 160) errors.address1 = 'Use 160 characters or fewer.'
    if (values.address2.length > 140) errors.address2 = 'Use 140 characters or fewer.'
    if (!values.city.trim()) errors.city = 'Enter your city or town.'
    if (values.city.length > 80) errors.city = 'Use 80 characters or fewer.'
    if (!sriLankaDistricts.includes(values.district)) errors.district = 'Choose a district.'
    if (values.postalCode.trim() && !/^[0-9]{5}$/.test(values.postalCode.trim())) errors.postalCode = 'Enter a 5-digit Sri Lankan postal code or leave it blank.'
    if (values.notes.length > 300) errors.notes = 'Use 300 characters or fewer.'
  }
  if (step === 2 && values.payment !== 'cod') errors.payment = 'Cash on Delivery — Demo is the only available checkout option.'
  return errors
}
