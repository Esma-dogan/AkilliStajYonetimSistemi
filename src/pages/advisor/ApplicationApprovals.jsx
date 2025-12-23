import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { FiCheck, FiX, FiCalendar, FiEye } from 'react-icons/fi'
import ApplicationDetailModal from '../../components/ApplicationDetailModal'
import LoadingButton from '../../components/LoadingButton'
import PageSkeleton from '../../components/PageSkeleton'
import api from '../../utils/api'
import './ApplicationApprovals.css'

function ApplicationApprovals() {
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingActions, setLoadingActions] = useState({})
  const [applications, setApplications] = useState([])
  const location = useLocation()

  useEffect(() => {
    loadApplications()
  }, [])

  // Reload when navigating to this page
  useEffect(() => {
    if (location.pathname === '/advisor/approvals') {
      loadApplications()
    }
  }, [location.pathname])

  const loadApplications = async () => {
    try {
      setLoading(true)
      
      // Get pending applications for advisor (not yet approved by advisor)
      const data = await api.getApplications({ status: 'pending' })
      
      // Filter for applications not yet approved by advisor
      const pendingApps = data.filter(app => 
        !app.advisorApproved && app.advisorApproved !== true
      )
      
      // Transform data for display
      const transformedData = pendingApps.map(app => ({
        id: app.id,
        studentName: app.student?.name || 'Bilinmiyor',
        studentId: app.student?.studentId || '',
        company: app.companyName || app.company?.companyName || app.company?.name || 'Bilinmeyen Firma',
        position: app.position || '',
        startDate: app.startDate ? new Date(app.startDate).toISOString().split('T')[0] : '',
        endDate: app.endDate ? new Date(app.endDate).toISOString().split('T')[0] : '',
        applicationDate: app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : '',
        status: 'Beklemede',
        // Store original data for API calls
        originalData: app
      }))
      
      setApplications(transformedData)
    } catch (error) {
      console.error('Error loading applications:', error)
      alert('Başvurular yüklenirken bir hata oluştu.')
      setApplications([])
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (app) => {
    if (!window.confirm(`${app.studentName} adlı öğrencinin başvurusunu onaylamak istediğinize emin misiniz?`)) {
      return
    }

    try {
      setLoadingActions(prev => ({ ...prev, [`approve-${app.id}`]: true }))
      
      await api.updateApplicationStatus(app.id, {
        status: 'approved'
      })
      
      alert('Başvuru başarıyla onaylandı!')
      
      // Remove approved application from list
      setApplications(prev => prev.filter(a => a.id !== app.id))
    } catch (error) {
      console.error('Error approving application:', error)
      alert(`Başvuru onaylanırken bir hata oluştu: ${error.message || 'Bilinmeyen hata'}`)
    } finally {
      setLoadingActions(prev => ({ ...prev, [`approve-${app.id}`]: false }))
    }
  }

  const handleReject = async (app) => {
    const rejectionReason = window.prompt('Reddetme nedeni (opsiyonel):')
    if (rejectionReason === null) {
      return // User cancelled
    }

    try {
      setLoadingActions(prev => ({ ...prev, [`reject-${app.id}`]: true }))
      
      await api.updateApplicationStatus(app.id, {
        status: 'rejected',
        rejectionReason: rejectionReason || undefined
      })
      
      alert('Başvuru başarıyla reddedildi!')
      
      // Remove rejected application from list
      setApplications(prev => prev.filter(a => a.id !== app.id))
    } catch (error) {
      console.error('Error rejecting application:', error)
      alert(`Başvuru reddedilirken bir hata oluştu: ${error.message || 'Bilinmeyen hata'}`)
    } finally {
      setLoadingActions(prev => ({ ...prev, [`reject-${app.id}`]: false }))
    }
  }

  const handleViewDetails = async (app) => {
    try {
      setLoadingActions(prev => ({ ...prev, [`details-${app.id}`]: true }))
      
      const details = await api.getApplicationById(app.id)
      
      setSelectedApplication({
        ...details,
        name: details.student?.name || app.studentName,
        company: details.companyName || details.company?.companyName || details.company?.name,
        status: details.status || 'pending'
      })
      setIsModalOpen(true)
    } catch (error) {
      console.error('Error loading application details:', error)
      alert('Başvuru detayları yüklenirken bir hata oluştu')
    } finally {
      setLoadingActions(prev => ({ ...prev, [`details-${app.id}`]: false }))
    }
  }

  if (loading) {
    return <PageSkeleton type="list" />
  }

  return (
    <div className="application-approvals">
      <div className="page-header">
        <h1>Başvuru Onayları</h1>
        <p>{applications.length} başvuru onay bekliyor</p>
      </div>

      <div className="applications-list">
        {applications.map((app) => (
          <div key={app.id} className="application-card">
            <div className="card-header">
              <div className="student-header">
                <h3>{app.studentName}</h3>
                <span className="student-id">{app.studentId}</span>
              </div>
              <span className="status-badge">{app.status}</span>
            </div>
            <div className="card-content">
              <div className="detail-row">
                <span className="label">Firma</span>
                <span className="value">{app.company}</span>
              </div>
              <div className="detail-row">
                <span className="label">Pozisyon</span>
                <span className="value">{app.position}</span>
              </div>
              <div className="detail-row">
                <span className="label">
                  <FiCalendar className="icon" />
                  Staj Dönemi
                </span>
                <span className="value">{app.startDate} - {app.endDate}</span>
              </div>
              <div className="detail-row">
                <span className="label">Başvuru Tarihi</span>
                <span className="value">{app.applicationDate}</span>
              </div>
            </div>
            <div className="card-actions">
              <LoadingButton
                variant="secondary"
                size="medium"
                loading={loadingActions[`details-${app.id}`]}
                onClick={() => handleViewDetails(app)}
                className="view-details-button"
              >
                <FiEye className="button-icon" />
                Detayları Gör
              </LoadingButton>
              <LoadingButton
                variant="success"
                size="medium"
                loading={loadingActions[`approve-${app.id}`]}
                onClick={() => handleApprove(app)}
                className="approve-button"
              >
                <FiCheck className="button-icon" />
                Onayla
              </LoadingButton>
              <LoadingButton
                variant="danger"
                size="medium"
                loading={loadingActions[`reject-${app.id}`]}
                onClick={() => handleReject(app)}
                className="reject-button"
              >
                <FiX className="button-icon" />
                Reddet
              </LoadingButton>
            </div>
          </div>
        ))}
      </div>

      <ApplicationDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedApplication(null)
        }}
        application={selectedApplication}
      />
    </div>
  )
}

export default ApplicationApprovals

