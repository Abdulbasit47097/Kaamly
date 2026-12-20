import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../api/client'
import { homeFor } from '../api/roles'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'customer' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    setBusy(true)
    try {
      const data = { ...form }
      if (!data.phone) delete data.phone
      const user = await register(data)
      navigate(homeFor(user.role), { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container narrow">
      <form className="card form" onSubmit={submit}>
        <h1>Create an account</h1>
        {error && <div className="alert error">{error}</div>}
        <div className="role-picker">
          {[['customer', 'I need a worker'], ['worker', 'I offer services']].map(([value, label]) => (
            <button type="button" key={value}
              className={form.role === value ? 'selected' : ''}
              onClick={() => setForm({ ...form, role: value })}>
              <strong>{value === 'customer' ? 'Customer' : 'Worker'}</strong>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <label>Full name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Phone<input placeholder="03xx-xxxxxxx" value={form.phone} onChange={set('phone')} /></label>
        <label>Password<input type="password" required value={form.password} onChange={set('password')} /></label>
        <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
        <p className="muted small">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  )
}
