import { useState, useEffect } from 'react'
import { FiUser, FiFileText, FiCalendar, FiPenTool, FiEye } from 'react-icons/fi'
import ApplicationDetailModal from '../../components/ApplicationDetailModal'
import LoadingButton from '../../components/LoadingButton'
import PageSkeleton from '../../components/PageSkeleton'
import FileViewer from '../../components/FileViewer'
import api from '../../utils/api'
import './CompanyApplications.css'

function CompanyApplications() {
  const [applications, setApplications] = useState([])
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingActions, setLoadingActions] = useState({})
  const [selectedFile, setSelectedFile] = useState(null)
  const [isFileViewerOpen, setIsFileViewerOpen] = useState(false)

  useEffect(() => {
    loadApplications()
  }, [])

  const loadApplications = async () => {
    try {
      setLoading(true)
      
      // Get pending applications for company (not yet approved by company)
      // Backend will filter by companyApproved: false for company role
      const data = await api.getApplications({ status: 'pending' })
      
      // Additional client-side filter (safety check)
      const pendingData = data.filter(app => app.companyApproved === false || app.companyApproved === null)
      
      // Transform data for display
      const transformedData = pendingData.map(app => ({
        id: app.id,
        studentName: app.student?.name || 'Bilinmiyor',
        studentId: app.student?.studentId || '',
        department: app.student?.department || '',
        position: app.position || '',
        startDate: app.startDate ? new Date(app.startDate).toISOString().split('T')[0] : '',
        endDate: app.endDate ? new Date(app.endDate).toISOString().split('T')[0] : '',
        applicationDate: app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : '',
        status: 'Beklemede',
        // Store original data for API calls
        originalData: app,
        studentUserId: app.student?.id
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

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'Beklemede',
      'approved': 'Onaylandı',
      'rejected': 'Reddedildi'
    }
    return statusMap[status] || status
  }

  const handleViewCV = async (app) => {
    try {
      setLoadingActions(prev => ({ ...prev, [`cv-${app.id}`]: true }))
      
      // Get student documents (CV)
      // Note: getDocuments returns all accessible documents for company role
      const documents = await api.getDocuments({ type: 'cv' })
      // Find CV for this specific student
      const studentDocuments = documents.filter(doc => {
        const studentId = app.studentUserId || app.originalData?.student?.id
        return doc.user?.id === studentId
      })
      
      if (studentDocuments.length === 0) {
        alert('Öğrencinin henüz CV yüklemediği görünüyor.')
        return
      }
      
      // Get the latest CV
      const latestCV = studentDocuments[0]
      const downloadUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/documents/${latestCV.id}/download`
      
      setSelectedFile({
        name: latestCV.originalName || latestCV.name,
        url: downloadUrl,
        size: latestCV.size
      })
      setIsFileViewerOpen(true)
    } catch (error) {
      console.error('Error loading CV:', error)
      alert('CV görüntülenirken bir hata oluştu.')
    } finally {
      setLoadingActions(prev => ({ ...prev, [`cv-${app.id}`]: false }))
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
      
      // Reload applications
      await loadApplications()
    } catch (error) {
      console.error('Error approving application:', error)
      alert('Başvuru onaylanırken bir hata oluştu. Lütfen tekrar deneyin.')
    } finally {
      setLoadingActions(prev => ({ ...prev, [`approve-${app.id}`]: false }))
    }
  }

  const handleViewDetails = async (app) => {
    try {
      setLoadingActions(prev => ({ ...prev, [`details-${app.id}`]: true }))
      
      const details = await api.getApplicationById(app.id)
      setSelectedApplication({
        ...details,
        company: details.companyName || details.company?.companyName || details.company?.name,
        name: details.student?.name,
        statusText: getStatusText(details.status)
      })
      setIsModalOpen(true)
    } catch (error) {
      console.error('Error loading application details:', error)
      alert('Başvuru detayları yüklenirken bir hata oluştu.')
    } finally {
      setLoadingActions(prev => ({ ...prev, [`details-${app.id}`]: false }))
    }
  }

  if (loading) {
    return <PageSkeleton type="list" />
  }

  return (
    <div className="company-applications">
      <div className="page-header">
        <h1>Başvurular</h1>
        <p>Gelen staj başvurularını değerlendirin</p>
      </div>

      <div className="applications-list">
        {applications.length === 0 && !loading ? (
          <div className="empty-state" style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            color: '#6b7280' 
          }}>
            <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>
              Henüz bekleyen başvuru yok.
            </p>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
              Öğrenciler başvuru yaptığında burada görünecektir.
            </p>
          </div>
        ) : (
          applications.map((app) => (
          <div key={app.id} className="application-card">
            <div className="card-header">
              <div className="student-header">
                <FiUser className="user-icon" />
                <div>
                  <h3>{app.studentName}</h3>
                  <div className="student-details">
                    <span>{app.studentId}</span>
                    <span className="separator">•</span>
                    <span>{app.department}</span>
                  </div>
                </div>
              </div>
              <span className="status-badge">{app.status || 'Beklemede'}</span>
            </div>
            <div className="card-content">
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
                variant="secondary"
                size="medium"
                loading={loadingActions[`cv-${app.id}`]}
                onClick={() => handleViewCV(app)}
                className="view-cv-button"
              >
                <FiFileText className="button-icon" />
                CV'yi Görüntüle
              </LoadingButton>
              <LoadingButton
                variant="success"
                size="medium"
                loading={loadingActions[`approve-${app.id}`]}
                onClick={() => handleApprove(app)}
                className="approve-button"
              >
                <FiPenTool className="button-icon" />
                E-İmza ile Onayla
              </LoadingButton>
            </div>
          </div>
          ))
        )}
      </div>

      <ApplicationDetailModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedApplication(null)
        }}
        application={selectedApplication}
      />

      <FileViewer
        isOpen={isFileViewerOpen}
        onClose={() => {
          setIsFileViewerOpen(false)
          setSelectedFile(null)
        }}
        file={selectedFile}
      />
    </div>
  )
}

export default CompanyApplications

