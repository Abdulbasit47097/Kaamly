import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const LINKS = {
  guest: [['/search', 'Find workers']],
  customer: [['/search', 'Find workers']],
  worker: [['/worker/profile', 'My profile']],
  admin: [
    ['/admin', 'Dashboard'],
    ['/admin/workers', 'Approve workers'],
    ['/admin/categories', 'Categories'],
  ],
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = LINKS[user?.role || 'guest']

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">Kaam<span>ly</span></Link>
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        <div className="nav-right">
          {user ? (
            <>
              <span className="who">{user.name} <span className={`role role-${user.role}`}>{user.role}</span></span>
              <button className="btn btn-light" onClick={() => { logout(); navigate('/') }}>Log out</button>
            </>
          ) : (
            <>
              <Link className="btn btn-light" to="/login">Log in</Link>
              <Link className="btn" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
