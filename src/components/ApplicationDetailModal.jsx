import Modal from './Modal'
import { FiCalendar, FiBriefcase, FiUser, FiFileText } from 'react-icons/fi'
import './ApplicationDetailModal.css'

function ApplicationDetailModal({ isOpen, onClose, application }) {
  if (!application) return null

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Başvuru Detayları"
      size="medium"
    >
      <div className="application-detail">
        <div className="detail-section">
          <div className="detail-item">
            <FiUser className="detail-icon" />
            <div className="detail-content">
              <label>Başvuran</label>
              <p>{application.studentName || application.name}</p>
            </div>
          </div>
          {application.studentId && (
            <div className="detail-item">
              <div className="detail-icon"></div>
              <div className="detail-content">
                <label>Öğrenci No</label>
                <p>{application.studentId}</p>
              </div>
            </div>
          )}
        </div>

        <div className="detail-section">
          <div className="detail-item">
            <FiBriefcase className="detail-icon" />
            <div className="detail-content">
              <label>Firma</label>
              <p>{application.company}</p>
            </div>
          </div>
          <div className="detail-item">
            <FiFileText className="detail-icon" />
            <div className="detail-content">
              <label>Pozisyon</label>
              <p>{application.position}</p>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <div className="detail-item">
            <FiCalendar className="detail-icon" />
            <div className="detail-content">
              <label>Staj Dönemi</label>
              <p>{application.startDate} - {application.endDate}</p>
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-icon"></div>
            <div className="detail-content">
              <label>Başvuru Tarihi</label>
              <p>{application.applicationDate}</p>
            </div>
          </div>
        </div>

        {application.status && (
          <div className="detail-section">
            <div className="detail-item full-width">
              <div className="detail-content">
                <label>Durum</label>
                <span className={`status-badge ${application.status}`}>
                  {application.status === 'pending' && 'Beklemede'}
                  {application.status === 'approved' && 'Onaylandı'}
                  {application.status === 'rejected' && 'Reddedildi'}
                </span>
              </div>
            </div>
          </div>
        )}

        {application.description && (
          <div className="detail-section">
            <div className="detail-item full-width">
              <div className="detail-content">
                <label>Açıklama</label>
                <p className="description-text">{application.description}</p>
              </div>
            </div>
          </div>
        )}

        {application.rejectionReason && (
          <div className="detail-section">
            <div className="detail-item full-width">
              <div className="detail-content">
                <label>Red Nedeni</label>
                <p className="rejection-reason">{application.rejectionReason}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default ApplicationDetailModal

