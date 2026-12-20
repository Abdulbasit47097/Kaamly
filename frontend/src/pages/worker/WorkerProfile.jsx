import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../../api/client'
import Avatar from '../../components/Avatar'
import { StatusBadge } from '../../components/Badges'
import { useAuth } from '../../context/AuthContext'

const EMPTY = {
  category: '', skills: '', experienceYears: '', city: '', area: '',
  charges: '', contactPhone: '', description: '', availabilityStatus: 'available',
}

export default function WorkerProfile() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const fillForm = (p) => {
    setProfile(p)
    if (!p) return
    setForm({
      category: p.category?._id || '',
      skills: (p.skills || []).join(', '),
      experienceYears: p.experienceYears ?? '',
      city: p.city || '',
      area: p.area || '',
      charges: p.charges ?? '',
      contactPhone: p.contactPhone || '',
      description: p.description || '',
      availabilityStatus: p.availabilityStatus || 'available',
    })
  }

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/workers/me')])
      .then(([c, p]) => {
        setCategories(c.data.categories)
        fillForm(p.data.profile)
      })
      .catch((err) => setMsg({ type: 'error', text: errorMessage(err) }))
      .finally(() => setLoading(false))
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const choosePhoto = (e) => {
    const file = e.target.files[0]
    setPhoto(file || null)
    setPreview(file ? URL.createObjectURL(file) : '')
  }

  const submit = async (e) => {
    e.preventDefault()
    setMsg({ type: '', text: '' })
    setBusy(true)
    try {
      const data = new FormData()
      Object.entries(form).forEach(([k, v]) => { if (v !== '') data.append(k, v) })
      if (photo) data.append('photo', photo)
      const res = profile
        ? await api.put('/workers/profile', data)
        : await api.post('/workers/profile', data)
      fillForm(res.data.profile)
      setPhoto(null)
      setPreview('')
      setMsg({
        type: 'success',
        text: profile ? 'Profile updated.' : 'Profile submitted. An admin will review it shortly.',
      })
    } catch (err) {
      setMsg({ type: 'error', text: errorMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="container muted">Loading…</p>

  return (
    <div className="container narrow-wide">
      <div className="page-head">
        <div>
          <h1>{profile ? 'My worker profile' : 'Create your worker profile'}</h1>
          <p className="muted">Customers only see your profile after an admin approves it.</p>
        </div>
        {profile && <StatusBadge status={profile.status} />}
      </div>

      {profile?.status === 'approved' && (
        <div className="alert success">
          Your profile is live. <Link to={`/workers/${profile._id}`}>View public profile</Link>
        </div>
      )}
      {profile?.status === 'suspended' && (
        <div className="alert error">Your profile is suspended and hidden from customers. Please contact the admin.</div>
      )}
      {msg.text && <div className={`alert ${msg.type}`}>{msg.text}</div>}

      <form className="card form two-col" onSubmit={submit}>
        <div className="photo-field">
          <Avatar name={user.name} photoUrl={preview || profile?.photoUrl} size={96} />
          <label className="btn btn-light file-btn">
            {profile?.photoUrl || preview ? 'Change photo' : 'Upload photo'}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} hidden />
          </label>
          <span className="muted small">JPG, PNG or WEBP, max 2 MB</span>
        </div>

        <label>Service category *
          <select required value={form.category} onChange={set('category')}>
            <option value="">Choose…</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </label>
        <label>Experience (years)
          <input type="number" min="0" max="60" value={form.experienceYears} onChange={set('experienceYears')} />
        </label>
        <label>City *<input required placeholder="Kohat" value={form.city} onChange={set('city')} /></label>
        <label>Area<input placeholder="KDA, Cantt…" value={form.area} onChange={set('area')} /></label>
        <label>Charges per visit (Rs)
          <input type="number" min="0" value={form.charges} onChange={set('charges')} />
        </label>
        <label>Contact phone<input placeholder="03xx-xxxxxxx" value={form.contactPhone} onChange={set('contactPhone')} /></label>
        <label className="full">Skills (comma separated)
          <input placeholder="Pipe fitting, Leak repair" value={form.skills} onChange={set('skills')} />
        </label>
        <label className="full">About your work
          <textarea rows="3" maxLength="1000" value={form.description} onChange={set('description')} />
        </label>
        <label>Availability
          <select value={form.availabilityStatus} onChange={set('availabilityStatus')}>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </label>
        <div className="full">
          <button className="btn" disabled={busy}>
            {busy ? 'Saving…' : profile ? 'Save changes' : 'Submit for approval'}
          </button>
        </div>
      </form>
    </div>
  )
}
