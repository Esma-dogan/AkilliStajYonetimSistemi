import { Outlet, useNavigate } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'
import Header from '../Header'
import '../Layout.css'

function AdminLayout({ onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <AdminSidebar />
      <div className="main-content">
        <Header onLogout={handleLogout} />
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default AdminLayout


