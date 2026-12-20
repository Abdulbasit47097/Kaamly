import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../../api/client'
import { StatusBadge } from '../../components/Badges'

const TABS = ['pending', 'approved', 'suspended']

export default function AdminWorkers() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || 'pending'
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    setLoading(true)
    api.get('/admin/workers', { params: { status } })
      .then((res) => setWorkers(res.data.workers))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [status])

  const changeStatus = async (id, next) => {
    setBusyId(id)
    setError('')
    try {
      await api.patch(`/admin/workers/${id}/status`, { status: next })
      setWorkers((list) => list.filter((w) => w._id !== id))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="container">
      <h1>Worker approvals</h1>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={t === status ? 'active' : ''} onClick={() => setParams({ status: t })}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {error && <div className="alert error">{error}</div>}
      {loading ? <p className="muted">Loading…</p> : workers.length === 0 ? (
        <div className="card empty">No {status} workers.</div>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Category</th><th>City / Area</th><th>Exp.</th><th>Charges</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {workers.map((w) => (
                <tr key={w._id}>
                  <td><strong>{w.user?.name}</strong><div className="muted small">{w.user?.email}</div></td>
                  <td>{w.category?.name}</td>
                  <td>{w.city}{w.area ? `, ${w.area}` : ''}</td>
                  <td>{w.experienceYears} yrs</td>
                  <td>Rs {w.charges?.toLocaleString()}</td>
                  <td><StatusBadge status={w.status} /></td>
                  <td className="actions">
                    {w.status !== 'approved' && (
                      <button className="btn btn-green" disabled={busyId === w._id}
                        onClick={() => changeStatus(w._id, 'approved')}>Approve</button>
                    )}
                    {w.status !== 'suspended' && (
                      <button className="btn btn-red" disabled={busyId === w._id}
                        onClick={() => changeStatus(w._id, 'suspended')}>Suspend</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
