import { Outlet, useNavigate } from 'react-router-dom'
import CompanySidebar from './CompanySidebar'
import Header from '../Header'
import '../Layout.css'

function CompanyLayout({ onLogout }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <CompanySidebar />
      <div className="main-content">
        <Header onLogout={handleLogout} />
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default CompanyLayout


