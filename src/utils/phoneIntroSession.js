const INTRO_KEY = 'fixkart-phone-intro'

export function hasCompletedPhoneIntro() {
  try { return sessionStorage.getItem(INTRO_KEY) === 'complete' }
  catch { return false }
}

export function rememberPhoneIntro() {
  try { sessionStorage.setItem(INTRO_KEY, 'complete') }
  catch { /* The current React session can still dismiss the intro. */ }
}
