import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { FiCheckCircle } from 'react-icons/fi'
import api from '../../utils/api'
import PageSkeleton from '../../components/PageSkeleton'
import './CompanyApproved.css'

function CompanyApproved() {
  const [approvedApplications, setApprovedApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const location = useLocation()

  useEffect(() => {
    loadApprovedApplications()
  }, [])

  // Reload data when navigating to this page
  useEffect(() => {
    if (location.pathname === '/company/approved') {
      loadApprovedApplications()
    }
  }, [location.pathname])

  const loadApprovedApplications = async () => {
    try {
      setLoading(true)
      
      // Get approved applications (approved by this company)
      // Backend will filter by companyApproved: true for company role
      const data = await api.getApplications({ status: 'approved' })
      
      // Additional client-side filter (safety check)
      const approvedData = data.filter(app => app.companyApproved === true)
      
      // Transform data for display
      const transformedData = approvedData.map(app => ({
        id: app.id,
        studentName: app.student?.name || 'Bilinmiyor',
        studentId: app.student?.studentId || '',
        department: app.student?.department || '',
        position: app.position || '',
        startDate: app.startDate ? new Date(app.startDate).toISOString().split('T')[0] : '',
        endDate: app.endDate ? new Date(app.endDate).toISOString().split('T')[0] : '',
        approvalDate: app.companyApprovedAt 
          ? new Date(app.companyApprovedAt).toISOString().split('T')[0] 
          : (app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : '')
      }))
      
      setApprovedApplications(transformedData)
    } catch (error) {
      console.error('Error loading approved applications:', error)
      alert('Onaylanan başvurular yüklenirken bir hata oluştu.')
      setApprovedApplications([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <PageSkeleton type="list" />
  }

  return (
    <div className="company-approved">
      <div className="page-header">
        <h1>Onaylananlar</h1>
        <p>Onaylanmış staj başvuruları</p>
      </div>

      {approvedApplications.length === 0 && !loading ? (
        <div className="empty-state">
          <FiCheckCircle className="empty-icon" />
          <h2>Henüz onaylanmış başvuru yok</h2>
          <p>Onaylanan başvurular burada görüntülenecektir.</p>
        </div>
      ) : (
        <div className="approved-list">
          {approvedApplications.map((app) => (
            <div key={app.id} className="approved-card">
              <div className="card-header">
                <div className="student-header">
                  <h3>{app.studentName}</h3>
                  <div className="student-details">
                    <span>{app.studentId}</span>
                    <span className="separator">•</span>
                    <span>{app.department}</span>
                  </div>
                </div>
                <span className="approved-badge">
                  <FiCheckCircle className="badge-icon" />
                  Onaylandı
                </span>
              </div>
              <div className="card-content">
                <div className="detail-row">
                  <span className="label">Pozisyon</span>
                  <span className="value">{app.position}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Staj Dönemi</span>
                  <span className="value">{app.startDate} - {app.endDate}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Onay Tarihi</span>
                  <span className="value">{app.approvalDate}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CompanyApproved


