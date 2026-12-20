import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import { AvailabilityBadge, Stars } from './Badges'

export default function WorkerCard({ worker }) {
  return (
    <Link to={`/workers/${worker._id}`} className="card worker-card">
      <div className="worker-card-head">
        <Avatar name={worker.user?.name} photoUrl={worker.photoUrl} />
        <div>
          <h3>{worker.user?.name}</h3>
          <p className="muted">{worker.category?.name} · {worker.experienceYears} yrs</p>
        </div>
      </div>
      <p className="muted small">📍 {[worker.area, worker.city].filter(Boolean).join(', ')}</p>
      <div className="chips">
        {worker.skills?.slice(0, 3).map((s) => <span key={s} className="chip">{s}</span>)}
      </div>
      <div className="worker-card-foot">
        <Stars rating={worker.avgRating} count={worker.reviewCount} />
        <AvailabilityBadge status={worker.availabilityStatus} />
      </div>
      <p className="price">Rs {worker.charges?.toLocaleString()} <span className="muted small">/ visit</span></p>
    </Link>
  )
}
