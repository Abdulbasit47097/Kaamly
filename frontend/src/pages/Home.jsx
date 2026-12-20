import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'

const ICONS = {
  Plumber: '🔧', Electrician: '💡', Carpenter: '🪚', 'AC Technician': '❄️', Painter: '🎨',
  Mechanic: '🔩', Cleaner: '🧹', Mason: '🧱', Welder: '🔥', 'General Labour': '👷',
}

export default function Home() {
  const [categories, setCategories] = useState([])
  const [city, setCity] = useState('')
  const [category, setCategory] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories))
  }, [])

  const search = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (city) params.set('city', city)
    navigate(`/search?${params}`)
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Find trusted skilled workers near you</h1>
          <p>Plumbers, electricians, carpenters and more, verified by our team.</p>
          <form className="hero-search" onSubmit={search}>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Any service</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input placeholder="City, e.g. Kohat" value={city} onChange={(e) => setCity(e.target.value)} />
            <button className="btn">Search</button>
          </form>
        </div>
      </section>
      <section className="container">
        <h2>Browse by category</h2>
        <div className="grid categories">
          {categories.map((c) => (
            <Link key={c._id} to={`/search?category=${c._id}`} className="card category-card">
              <span className="cat-icon">{ICONS[c.name] || '🛠️'}</span>
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
