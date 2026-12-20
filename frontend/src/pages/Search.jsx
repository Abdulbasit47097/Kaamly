import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import WorkerCard from '../components/WorkerCard'

const FILTER_KEYS = ['q', 'category', 'city', 'availability', 'minRating', 'minExperience', 'sort']

export default function Search() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [result, setResult] = useState({ workers: [], total: 0, page: 1, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Local copy of the filters so typing does not fire a request per key
  const [filters, setFilters] = useState(() =>
    Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || ''])))

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories))
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')
    api.get('/workers', { params: Object.fromEntries(params) })
      .then((res) => setResult(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [params])

  const apply = (next = filters, page) => {
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== ''))
    if (page && page > 1) clean.page = page
    setParams(clean)
  }
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })
  // Dropdowns apply immediately, text boxes on submit
  const setNow = (k) => (e) => {
    const next = { ...filters, [k]: e.target.value }
    setFilters(next)
    apply(next)
  }
  const reset = () => {
    const empty = Object.fromEntries(FILTER_KEYS.map((k) => [k, '']))
    setFilters(empty)
    apply(empty)
  }

  return (
    <div className="container search-layout">
      <aside className="card filters">
        <form onSubmit={(e) => { e.preventDefault(); apply() }}>
          <h3>Filters</h3>
          <label>Keyword<input placeholder="e.g. geyser, wiring" value={filters.q} onChange={set('q')} /></label>
          <label>Category
            <select value={filters.category} onChange={setNow('category')}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
          <label>City<input placeholder="Kohat, Peshawar…" value={filters.city} onChange={set('city')} /></label>
          <label>Availability
            <select value={filters.availability} onChange={setNow('availability')}>
              <option value="">Any</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </label>
          <label>Minimum rating
            <select value={filters.minRating} onChange={setNow('minRating')}>
              <option value="">Any</option>
              {[4.5, 4, 3].map((r) => <option key={r} value={r}>{r}+ ★</option>)}
            </select>
          </label>
          <label>Minimum experience
            <select value={filters.minExperience} onChange={setNow('minExperience')}>
              <option value="">Any</option>
              {[1, 3, 5, 10].map((y) => <option key={y} value={y}>{y}+ years</option>)}
            </select>
          </label>
          <label>Sort by
            <select value={filters.sort} onChange={setNow('sort')}>
              <option value="">Best rated</option>
              <option value="experience">Most experienced</option>
              <option value="chargesLow">Lowest charges</option>
              <option value="newest">Newest</option>
            </select>
          </label>
          <div className="row">
            <button className="btn">Apply</button>
            <button type="button" className="btn btn-light" onClick={reset}>Reset</button>
          </div>
        </form>
      </aside>

      <section>
        <p className="muted">{loading ? 'Searching…' : `${result.total} worker${result.total === 1 ? '' : 's'} found`}</p>
        {error && <div className="alert error">{error}</div>}
        {!loading && result.workers.length === 0 && !error && (
          <div className="card empty">No approved workers match these filters. Try another city or category.</div>
        )}
        <div className="grid workers">
          {result.workers.map((w) => <WorkerCard key={w._id} worker={w} />)}
        </div>
        {result.pages > 1 && (
          <div className="pager">
            <button className="btn btn-light" disabled={result.page <= 1}
              onClick={() => apply(filters, result.page - 1)}>Previous</button>
            <span>Page {result.page} of {result.pages}</span>
            <button className="btn btn-light" disabled={result.page >= result.pages}
              onClick={() => apply(filters, result.page + 1)}>Next</button>
          </div>
        )}
      </section>
    </div>
  )
}
