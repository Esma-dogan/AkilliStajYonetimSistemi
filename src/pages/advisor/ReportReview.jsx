import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiFileText, FiEye, FiDownload } from 'react-icons/fi'
import api from '../../utils/api'
import './ReportReview.css'

function ReportReview() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const location = useLocation()

  useEffect(() => {
    loadReports()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Reload when navigating to this page (and when tab refocuses)
  useEffect(() => {
    if (location.pathname === '/advisor/reports') {
      loadReports()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  useEffect(() => {
    let focusTimeoutId = null
    const handleFocus = () => {
      clearTimeout(focusTimeoutId)
      focusTimeoutId = setTimeout(() => loadReports(), 800)
    }
    window.addEventListener('focus', handleFocus)
    return () => {
      clearTimeout(focusTimeoutId)
      window.removeEventListener('focus', handleFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadReports = async () => {
    try {
      setLoading(true)
      const docs = await api.getDocuments({ type: 'report' })
      setReports(Array.isArray(docs) ? docs : (docs?.data || []))
    } catch (error) {
      console.error('Error loading reports:', error)
      alert('Raporlar yüklenirken bir hata oluştu.')
      setReports([])
    } finally {
      setLoading(false)
    }
  }

  const handleViewReport = async (report) => {
    try {
      const blob = await api.downloadDocument(report.id)
      const url = window.URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch (error) {
      console.error('Error viewing report:', error)
      alert('Rapor görüntülenirken bir hata oluştu.')
    }
  }

  const handleDownloadReport = async (report) => {
    try {
      const blob = await api.downloadDocument(report.id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = report.originalName || report.name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading report:', error)
      alert('Rapor indirilirken bir hata oluştu.')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR')
  }

  return (
    <div className="report-review">
      <div className="page-header">
        <h1>Rapor İnceleme</h1>
        <p>Öğrenci staj raporlarını inceleyin ve değerlendirin</p>
      </div>

      <div className="reports-list">
        {loading ? (
          <div className="loading-state">
            <p>Yükleniyor...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="empty-state">
            <FiFileText className="empty-icon" />
            <p>Henüz rapor yüklenmemiş.</p>
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="report-card">
              <div className="card-header">
                <FiFileText className="report-icon" />
                <div className="report-header-info">
                  <h3>{report.originalName || report.name || 'Staj Raporu'}</h3>
                  <p>
                    {report.user?.name || 'Bilinmiyor'}
                    {report.user?.studentId ? ` (${report.user.studentId})` : ''}
                  </p>
                  <p className="upload-date">Yüklenme Tarihi: {formatDate(report.createdAt)}</p>
                </div>
                <span className="status-badge pending">Beklemede</span>
              </div>
              <div className="card-actions">
                <button
                  className="view-button"
                  onClick={() => handleViewReport(report)}
                >
                  <FiEye className="button-icon" />
                  Raporu Görüntüle
                </button>
                <button
                  className="comment-button"
                  onClick={() => handleDownloadReport(report)}
                >
                  <FiDownload className="button-icon" />
                  İndir
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ReportReview


