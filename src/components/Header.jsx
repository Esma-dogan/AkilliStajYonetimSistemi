import { useState, useRef, useEffect } from 'react'
import { FiLogOut } from 'react-icons/fi'
import './Header.css'

function Header({ onLogout }) {
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)

  let user = { name: 'Ahmet Yılmaz' }
  let role = localStorage.getItem('role') || 'student'
  
  try {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      user = JSON.parse(userStr)
    }
  } catch (e) {
    console.error('Error parsing user from localStorage:', e)
  }

  const getPanelName = () => {
    switch(role) {
      case 'admin':
        return 'Yönetici Paneli'
      case 'advisor':
        return 'Danışman Paneli'
      case 'company':
        return 'Firma Paneli'
      default:
        return 'Öğrenci Paneli'
    }
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showDropdown])

  const handleLogout = () => {
    onLogout()
    setShowDropdown(false)
  }

  return (
    <div className="header">
      <div className="header-left">
        <h1>Hoş Geldiniz, {user.name}</h1>
        <p>{getPanelName()}</p>
      </div>
      <div className="header-right">
        <div className="user-menu" ref={dropdownRef}>
          <div 
            className="user-avatar" 
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          {showDropdown && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <div className="dropdown-avatar">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="dropdown-user-info">
                  <p className="dropdown-name">{user.name}</p>
                  <p className="dropdown-email">{user.email || 'kullanıcı@staj.com'}</p>
                </div>
              </div>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item logout-button" onClick={handleLogout}>
                <FiLogOut className="dropdown-icon" />
                <span>Çıkış Yap</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Header
