import { NavLink } from 'react-router-dom'
import { 
  FiLayout, 
  FiUser, 
  FiFileText, 
  FiUpload, 
  FiList, 
  FiBell 
} from 'react-icons/fi'
import './Sidebar.css'

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>Akıllı Staj Yönetim Sistemi</h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiLayout className="nav-icon" />
          <span>Kontrol Paneli</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiUser className="nav-icon" />
          <span>Profilim</span>
        </NavLink>
        <NavLink to="/create-application" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiFileText className="nav-icon" />
          <span>Yeni Staj Başvurusu</span>
        </NavLink>
        <NavLink to="/upload-documents" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiUpload className="nav-icon" />
          <span>Evrak Yükle</span>
        </NavLink>
        <NavLink to="/my-applications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiList className="nav-icon" />
          <span>Başvurularım</span>
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <FiBell className="nav-icon" />
          <span>daha az</span>
        </NavLink>
      </nav>
    </div>
  )
}

export default Sidebar

