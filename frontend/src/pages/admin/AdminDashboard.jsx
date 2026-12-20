import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStats(res.data))
  }, [])

  const tiles = stats ? [
    ['Pending workers', stats.pending, '/admin/workers?status=pending', 'amber'],
    ['Approved workers', stats.approved, '/admin/workers?status=approved', 'green'],
    ['Suspended', stats.suspended, '/admin/workers?status=suspended', 'red'],
    ['Customers', stats.customers],
    ['Active categories', stats.categories, '/admin/categories'],
  ] : []

  return (
    <div className="container">
      <h1>Admin dashboard</h1>
      {!stats ? <p className="muted">Loading…</p> : (
        <div className="grid stats">
          {tiles.map(([label, value, to, color]) => {
            const body = (<><span className={`stat-value ${color || ''}`}>{value}</span><span className="muted">{label}</span></>)
            return to
              ? <Link key={label} to={to} className="card stat">{body}</Link>
              : <div key={label} className="card stat">{body}</div>
          })}
        </div>
      )}
    </div>
  )
}
