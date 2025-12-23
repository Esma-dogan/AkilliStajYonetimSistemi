import { NavLink } from 'react-router-dom'
import { 
  FiLayout, 
  FiCheckCircle, 
  FiFileText, 
  FiBook,
  FiBarChart 
} from 'react-icons/fi'
import '../Sidebar.css'

function AdvisorSidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>Akıllı Staj Yönetim Sistemi</h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/advisor/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiLayout className="nav-icon" />
          <span>Kontrol Paneli</span>
        </NavLink>
        <NavLink to="/advisor/approvals" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiCheckCircle className="nav-icon" />
          <span>Başvuru Onayları</span>
        </NavLink>
        <NavLink to="/advisor/reports" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiFileText className="nav-icon" />
          <span>Rapor İnceleme</span>
        </NavLink>
        <NavLink to="/advisor/logbooks" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiBook className="nav-icon" />
          <span>Staj Defteri İnceleme</span>
        </NavLink>
        <NavLink to="/advisor/statistics" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiBarChart className="nav-icon" />
          <span>İstatistikler</span>
        </NavLink>
      </nav>
    </div>
  )
}

export default AdvisorSidebar

