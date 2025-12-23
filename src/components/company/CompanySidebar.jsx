import { NavLink } from 'react-router-dom'
import { 
  FiLayout, 
  FiUsers, 
  FiCheckCircle 
} from 'react-icons/fi'
import '../Sidebar.css'

function CompanySidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>Akıllı Staj Yönetim Sistemi</h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/company/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiLayout className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/company/applications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiUsers className="nav-icon" />
          <span>Başvurular</span>
        </NavLink>
        <NavLink to="/company/approved" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiCheckCircle className="nav-icon" />
          <span>Onaylananlar</span>
        </NavLink>
      </nav>
    </div>
  )
}

export default CompanySidebar

