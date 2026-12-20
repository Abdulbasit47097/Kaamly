import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import Avatar from '../components/Avatar'
import { AvailabilityBadge, Stars } from '../components/Badges'

export default function WorkerDetail() {
  const { id } = useParams()
  const [worker, setWorker] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/workers/${id}`)
      .then((res) => setWorker(res.data.profile))
      .catch((err) => setError(errorMessage(err)))
  }, [id])

  if (error) return <div className="container"><div className="alert error">{error}</div></div>
  if (!worker) return <p className="container muted">Loading…</p>

  return (
    <div className="container narrow-wide">
      <Link to="/search" className="muted small">← Back to search</Link>
      <div className="card profile">
        <div className="profile-head">
          <Avatar name={worker.user?.name} photoUrl={worker.photoUrl} size={96} />
          <div>
            <h1>{worker.user?.name}</h1>
            <p className="muted">{worker.category?.name} · {worker.experienceYears} years experience</p>
            <div className="row">
              <AvailabilityBadge status={worker.availabilityStatus} />
              <Stars rating={worker.avgRating} count={worker.reviewCount} />
            </div>
          </div>
          <div className="profile-price">
            <span className="muted small">Charges</span>
            <strong>Rs {worker.charges?.toLocaleString()}</strong>
            <span className="muted small">per visit</span>
          </div>
        </div>

        {worker.description && <p>{worker.description}</p>}

        <h3>Skills</h3>
        <div className="chips">
          {worker.skills?.length ? worker.skills.map((s) => <span key={s} className="chip">{s}</span>)
            : <span className="muted">Not listed</span>}
        </div>

        <div className="info-grid">
          <div><span className="muted small">City</span><p>{worker.city}</p></div>
          <div><span className="muted small">Area</span><p>{worker.area || '—'}</p></div>
          <div><span className="muted small">Contact</span><p>{worker.contactPhone || worker.user?.phone || '—'}</p></div>
        </div>
        {/* Booking requests come after the mid-term (FR-09), so no dead button here */}
      </div>
    </div>
  )
}
