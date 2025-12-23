import Modal from './Modal'
import { FiUser, FiMail, FiPhone, FiCalendar, FiBriefcase, FiMapPin } from 'react-icons/fi'
import './UserDetailModal.css'

function UserDetailModal({ isOpen, onClose, user }) {
  if (!user) return null

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Kullanıcı Detayları"
      size="medium"
    >
      <div className="user-detail">
        <div className="user-header">
          <div className="user-avatar-large">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="user-header-info">
            <h3>{user.name}</h3>
            <p className="user-role">{user.role}</p>
          </div>
        </div>

        <div className="detail-section">
          <div className="detail-item">
            <FiMail className="detail-icon" />
            <div className="detail-content">
              <label>E-posta</label>
              <p>{user.email}</p>
            </div>
          </div>
          {user.phone && (
            <div className="detail-item">
              <FiPhone className="detail-icon" />
              <div className="detail-content">
                <label>Telefon</label>
                <p>{user.phone}</p>
              </div>
            </div>
          )}
        </div>

        {user.department && (
          <div className="detail-section">
            <div className="detail-item">
              <FiBriefcase className="detail-icon" />
              <div className="detail-content">
                <label>Bölüm</label>
                <p>{user.department}</p>
              </div>
            </div>
            {user.studentId && (
              <div className="detail-item">
                <div className="detail-icon"></div>
                <div className="detail-content">
                  <label>Öğrenci No</label>
                  <p>{user.studentId}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {user.company && (
          <div className="detail-section">
            <div className="detail-item">
              <FiBriefcase className="detail-icon" />
              <div className="detail-content">
                <label>Şirket</label>
                <p>{user.company}</p>
              </div>
            </div>
            {user.position && (
              <div className="detail-item">
                <div className="detail-icon"></div>
                <div className="detail-content">
                  <label>Pozisyon</label>
                  <p>{user.position}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {user.address && (
          <div className="detail-section">
            <div className="detail-item full-width">
              <FiMapPin className="detail-icon" />
              <div className="detail-content">
                <label>Adres</label>
                <p>{user.address}</p>
              </div>
            </div>
          </div>
        )}

        {user.createdAt && (
          <div className="detail-section">
            <div className="detail-item">
              <FiCalendar className="detail-icon" />
              <div className="detail-content">
                <label>Kayıt Tarihi</label>
                <p>{user.createdAt}</p>
              </div>
            </div>
            {user.lastLogin && (
              <div className="detail-item">
                <div className="detail-icon"></div>
                <div className="detail-content">
                  <label>Son Giriş</label>
                  <p>{user.lastLogin}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {user.status && (
          <div className="detail-section">
            <div className="detail-item full-width">
              <div className="detail-content">
                <label>Durum</label>
                <span className={`status-badge ${user.status}`}>
                  {user.status === 'active' && 'Aktif'}
                  {user.status === 'inactive' && 'Pasif'}
                  {user.status === 'pending' && 'Beklemede'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default UserDetailModal


