import { Outlet, useNavigate } from 'react-router-dom'
import AdvisorSidebar from './AdvisorSidebar'
import Header from '../Header'
import '../Layout.css'

function AdvisorLayout({ onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <AdvisorSidebar />
      <div className="main-content">
        <Header onLogout={handleLogout} />
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default AdvisorLayout


