import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ThemeSwitcher from '../../components/common/ThemeSwitcher.jsx'
import useAuth from '../../hooks/useAuth.js'
import AccountSettingsSection from '../../components/account/AccountSettingsSection.jsx'
import PasswordInput from '../../components/auth/PasswordInput.jsx'
import { changeCustomerPassword, getNotificationPreferences, saveNotificationPreferences } from '../../services/authService.js'

const options = [['orderUpdates', 'Order updates'], ['repairUpdates', 'Repair request updates'], ['offers', 'Product and offer news']]

export default function Settings() {
  const { customer, saveProfile } = useAuth()
  return <section className="account-subpage settings-page">
    <header className="account-section-heading"><div><span className="eyebrow">PREFERENCES & PRIVACY</span>
      <h2>Account Settings</h2><p>Manage your profile, password, and preferences.</p></div></header>
    {customer?.id ? <CustomerSettings key={customer.id} customer={customer} saveProfile={saveProfile}/> :
      <p><Link to="/login">Sign in</Link> to manage your customer account.</p>}
    <AccountSettingsSection title="Appearance Preferences" description="Choose the theme for this browser."><ThemeSwitcher/></AccountSettingsSection>
  </section>
}

function CustomerSettings({ customer, saveProfile }) {
  const [preferences, setPreferences] = useState(null)
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let active = true
    getNotificationPreferences().then(data => { if (active) setPreferences(data) })
      .catch(error => { if (active) setLoadError(error.userMessage || 'Preferences could not be loaded.') })
    return () => { active = false }
  }, [])
  return <>
    <AccountSettingsSection title="Profile Information" description="Your registered email stays the same when you update your name or phone.">
      <div className="settings-profile"><span className="account-avatar">{customer.name.slice(0, 1).toUpperCase()}</span>
        <div><strong>{customer.name}</strong><small>{customer.email}</small></div></div>
      <SettingsForm label="Save profile" onSave={saveProfile} success="Profile updated.">
        <label className="settings-display-field">Full name<input name="name" defaultValue={customer.name} maxLength={120} required/></label>
        <label className="settings-display-field">Phone number<input name="phone" type="tel" defaultValue={customer.phone} maxLength={32} required/></label>
      </SettingsForm>
    </AccountSettingsSection>
    <AccountSettingsSection title="Notification Preferences" description="These choices are saved to your account. FixKart currently sends no email or SMS notifications.">
      {loadError ? <p role="alert">{loadError}</p> : !preferences ? <p role="status">Loading preferences…</p> :
        <SettingsForm label="Save preferences" success="Preferences saved." onSave={async data => {
          setPreferences(await saveNotificationPreferences(Object.fromEntries(options.map(([name]) => [name, data[name] === 'on']))))
        }}>
          <div className="settings-toggles">{options.map(([name, label]) => <label key={name} className="settings-toggle">
            <span>{label}</span><input name={name} type="checkbox" role="switch" checked={preferences[name]}
              onChange={event => setPreferences(current => ({ ...current, [name]: event.target.checked }))}/>
          </label>)}</div>
        </SettingsForm>}
    </AccountSettingsSection>
    <AccountSettingsSection title="Account Security" description="Choose a new password of at least 12 characters and at most 72 UTF-8 bytes.">
      <SettingsForm label="Change password" success="Password changed." clearOnSuccess invalid="Check your current password and make sure the new passwords match."
        onSave={async data => {
          if (data.newPassword !== data.confirmation || data.newPassword.length < 12)
            throw new Error('Enter matching new passwords with at least 12 characters.')
          await changeCustomerPassword(data)
        }}>
        <PasswordInput id="currentPassword" label="Current password" autoComplete="current-password"/>
        <PasswordInput id="newPassword" label="New password"/>
        <PasswordInput id="confirmation" label="Confirm new password"/>
      </SettingsForm>
    </AccountSettingsSection>
  </>
}

function SettingsForm({ children, label, onSave, success, invalid, clearOnSuccess }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    setBusy(true)
    setMessage(null)
    try {
      await onSave(Object.fromEntries(new FormData(form)))
      if (clearOnSuccess) form.reset()
      setMessage({ text: success })
    } catch (error) {
      const code = error.response?.status
      const text = code === 429 ? 'Too many attempts. Try again in a few minutes.' :
        code === 400 ? invalid || 'Check the fields and try again.' :
        error.userMessage || error.message
      setMessage({ text, error: true })
    } finally { setBusy(false) }
  }
  return <form onSubmit={submit}><fieldset disabled={busy} className="border-0 p-0 min-w-0">
    {children}<button className="account-button secondary" type="submit">{busy ? 'Saving…' : label}</button>
    {message && <p role={message.error ? 'alert' : 'status'}>{message.text}</p>}
  </fieldset></form>
}
