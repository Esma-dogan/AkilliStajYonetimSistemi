import { useState, useEffect } from 'react'
import { FiFileText, FiEye, FiDownload, FiX } from 'react-icons/fi'
import api from '../../utils/api'
import './InternshipLogbook.css'

function InternshipLogbook() {
  const [logbooks, setLogbooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLogbook, setSelectedLogbook] = useState(null)
  const [viewerOpen, setViewerOpen] = useState(false)

  useEffect(() => {
    loadLogbooks()
  }, [])

  const loadLogbooks = async () => {
    try {
      setLoading(true)
      const documents = await api.getDocuments({ type: 'internship_logbook' })
      setLogbooks(documents)
    } catch (error) {
      console.error('Error loading logbooks:', error)
      alert('Staj defterleri yüklenirken bir hata oluştu.')
    } finally {
      setLoading(false)
    }
  }

  const handleView = async (logbook) => {
    try {
      setSelectedLogbook(logbook)
      setViewerOpen(true)
      
      // Download the file to view
      const blob = await api.downloadDocument(logbook.id)
      const url = window.URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch (error) {
      console.error('Error viewing logbook:', error)
      alert('Staj defteri görüntülenirken bir hata oluştu.')
    }
  }

  const handleDownload = async (logbook) => {
    try {
      const blob = await api.downloadDocument(logbook.id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = logbook.originalName || logbook.name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading logbook:', error)
      alert('Staj defteri indirilirken bir hata oluştu.')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR')
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '-'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  return (
    <div className="internship-logbook">
      <div className="page-header">
        <div>
          <h1>Staj Defteri İnceleme</h1>
          <p>Öğrenci staj defterlerini inceleyin</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <p>Yükleniyor...</p>
        </div>
      ) : (
        <div className="logbooks-list">
          {logbooks.length === 0 ? (
            <div className="empty-state">
              <FiFileText className="empty-icon" />
              <p>Henüz staj defteri yüklenmemiş.</p>
            </div>
          ) : (
            logbooks.map((logbook) => (
              <div key={logbook.id} className="logbook-card">
                <div className="card-header">
                  <FiFileText className="logbook-icon" />
                  <div className="logbook-header-info">
                    <h3>Staj Defteri</h3>
                    <p>
                      <strong>Öğrenci:</strong> {logbook.user?.name || 'Bilinmiyor'}
                      {logbook.user?.studentId && ` (${logbook.user.studentId})`}
                    </p>
                    <p className="upload-date">
                      <strong>Yüklenme Tarihi:</strong> {formatDate(logbook.createdAt)}
                    </p>
                    <p className="file-size">
                      <strong>Dosya Boyutu:</strong> {formatFileSize(logbook.size)}
                    </p>
                  </div>
                </div>
                <div className="card-actions">
                  <button 
                    className="view-button"
                    onClick={() => handleView(logbook)}
                  >
                    <FiEye className="button-icon" />
                    Görüntüle
                  </button>
                  <button 
                    className="download-button"
                    onClick={() => handleDownload(logbook)}
                  >
                    <FiDownload className="button-icon" />
                    İndir
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default InternshipLogbook

