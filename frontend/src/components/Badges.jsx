export function AvailabilityBadge({ status }) {
  return status === 'available'
    ? <span className="badge green">Available</span>
    : <span className="badge grey">Unavailable</span>
}

export function StatusBadge({ status }) {
  const map = {
    pending: ['amber', 'Pending approval'],
    approved: ['green', 'Approved'],
    suspended: ['red', 'Suspended'],
  }
  const [color, label] = map[status] || ['grey', status]
  return <span className={`badge ${color}`}>{label}</span>
}

export function Stars({ rating = 0, count = 0 }) {
  if (!count) return <span className="muted small">No reviews yet</span>
  return <span className="stars">★ {rating.toFixed(1)} <span className="muted small">({count})</span></span>
}
