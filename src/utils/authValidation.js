import { emailIsValid, phoneIsValid } from './repairValidation.js'

export function validateRegistration(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Enter your full name.'
  if (!emailIsValid(values.email)) errors.email = 'Enter a valid email address.'
  if (!phoneIsValid(values.phone)) errors.phone = 'Enter a valid Sri Lankan phone number.'
  if (values.password.length < 8) errors.password = 'Use at least 8 characters for this demo form.'
  if (!values.confirmPassword || values.password !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.'
  if (!values.terms) errors.terms = 'Accept the terms to continue.'
  return errors
}
