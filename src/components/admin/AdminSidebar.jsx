import { NavLink } from 'react-router-dom'
import { 
  FiLayout, 
  FiUsers, 
  FiShield, 
  FiBarChart, 
  FiSettings 
} from 'react-icons/fi'
import '../Sidebar.css'

function AdminSidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>Akıllı Staj Yönetim Sistemi</h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/admin/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiLayout className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiUsers className="nav-icon" />
          <span>Kullanıcı Yönetimi</span>
        </NavLink>
        <NavLink to="/admin/roles" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiShield className="nav-icon" />
          <span>Rol Yönetimi</span>
        </NavLink>
        <NavLink to="/admin/statistics" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiBarChart className="nav-icon" />
          <span>İstatistikler</span>
        </NavLink>
        <NavLink to="/admin/settings" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiSettings className="nav-icon" />
          <span>Sistem Ayarları</span>
        </NavLink>
      </nav>
    </div>
  )
}

export default AdminSidebar

