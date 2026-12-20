import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null) // { id, name }
  const [error, setError] = useState('')

  const load = () => api.get('/categories', { params: { all: true } })
    .then((res) => setCategories(res.data.categories))

  useEffect(() => { load() }, [])

  const run = async (fn) => {
    setError('')
    try {
      await fn()
      await load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const add = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post('/categories', { name })
      setName('')
    })
  }

  const saveEdit = (e) => {
    e.preventDefault()
    run(async () => {
      await api.put(`/categories/${editing.id}`, { name: editing.name })
      setEditing(null)
    })
  }

  const toggle = (c) => run(() => api.put(`/categories/${c._id}`, { isActive: !c.isActive }))

  return (
    <div className="container narrow-wide">
      <h1>Service categories</h1>
      <form className="card row add-row" onSubmit={add}>
        <input placeholder="New category, e.g. Gardener" required value={name}
          onChange={(e) => setName(e.target.value)} />
        <button className="btn">Add</button>
      </form>
      {error && <div className="alert error">{error}</div>}
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id} className={c.isActive ? '' : 'inactive'}>
                <td>
                  {editing?.id === c._id ? (
                    <form className="row" onSubmit={saveEdit}>
                      <input autoFocus required value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                      <button className="btn">Save</button>
                      <button type="button" className="btn btn-light" onClick={() => setEditing(null)}>Cancel</button>
                    </form>
                  ) : c.name}
                </td>
                <td>{c.isActive ? <span className="badge green">Active</span> : <span className="badge grey">Inactive</span>}</td>
                <td className="actions">
                  {editing?.id !== c._id && (
                    <button className="btn btn-light" onClick={() => setEditing({ id: c._id, name: c.name })}>Edit</button>
                  )}
                  <button className={`btn ${c.isActive ? 'btn-red' : 'btn-green'}`} onClick={() => toggle(c)}>
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
