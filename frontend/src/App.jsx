import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Search from './pages/Search'
import WorkerDetail from './pages/WorkerDetail'
import WorkerProfile from './pages/worker/WorkerProfile'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminWorkers from './pages/admin/AdminWorkers'
import AdminCategories from './pages/admin/AdminCategories'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/search" element={<Search />} />
          <Route path="/workers/:id" element={<WorkerDetail />} />
          <Route path="/worker/profile" element={
            <ProtectedRoute roles={['worker']}><WorkerProfile /></ProtectedRoute>} />
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/workers" element={
            <ProtectedRoute roles={['admin']}><AdminWorkers /></ProtectedRoute>} />
          <Route path="/admin/categories" element={
            <ProtectedRoute roles={['admin']}><AdminCategories /></ProtectedRoute>} />
          <Route path="*" element={<div className="container"><h1>Page not found</h1></div>} />
        </Routes>
      </main>
    </>
  )
}
