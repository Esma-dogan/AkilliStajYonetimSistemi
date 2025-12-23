import { useState, useEffect } from 'react'
import { FiUpload } from 'react-icons/fi'
import FileCard from '../components/FileCard'
import api from '../utils/api'
import './UploadDocuments.css'

function UploadDocuments() {
  const [cvFile, setCvFile] = useState(null)
  const [reportFile, setReportFile] = useState(null)
  const [logbookFile, setLogbookFile] = useState(null)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [uploading, setUploading] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      setLoading(true)
      
      // Check if token exists
      const token = localStorage.getItem('token')
      if (!token) {
        console.warn('No token found. User might not be logged in.')
        setUploadedFiles([])
        return
      }
      
      const data = await api.getDocuments()
      setUploadedFiles(data || [])
    } catch (error) {
      console.error('Error loading documents:', error)
      
      // More specific error handling
      if (error.message && error.message.includes('Backend sunucusuna')) {
        alert('Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.')
      } else if (error.message && error.message.includes('401')) {
        alert('Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.')
        window.location.href = '/login'
      } else {
        console.error('Document loading error:', error.message || error)
      }
      
      // Set empty array on error to prevent crashes
      setUploadedFiles([])
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (type, e) => {
    const file = e.target.files[0]
    if (file) {
      if (type === 'cv') {
        setCvFile(file)
      } else if (type === 'report') {
        setReportFile(file)
      } else if (type === 'internship_logbook') {
        setLogbookFile(file)
      }
    }
  }

  const handleFileUpload = async (type) => {
    let file
    if (type === 'cv') {
      file = cvFile
    } else if (type === 'report') {
      file = reportFile
    } else if (type === 'internship_logbook') {
      file = logbookFile
    }
    
    if (!file) return

    try {
      setUploading({ [type]: true })
      await api.uploadDocument(file, type)
      
      let successMessage = ''
      if (type === 'cv') {
        successMessage = 'CV başarıyla yüklendi! Danışmanınıza ve firmaya bildirim gönderildi.'
      } else if (type === 'report') {
        successMessage = 'Rapor başarıyla yüklendi! Danışmanınıza ve firmaya bildirim gönderildi.'
      } else if (type === 'internship_logbook') {
        successMessage = 'Staj defteri başarıyla yüklendi! Danışmanınıza bildirim gönderildi.'
      }
      
      alert(successMessage)
      
      // Clear file selection
      if (type === 'cv') {
        setCvFile(null)
        document.getElementById('cv-upload').value = ''
      } else if (type === 'report') {
        setReportFile(null)
        document.getElementById('report-upload').value = ''
      } else if (type === 'internship_logbook') {
        setLogbookFile(null)
        document.getElementById('logbook-upload').value = ''
      }
      
      // Reload documents
      await loadDocuments()
    } catch (error) {
      console.error('Error uploading file:', error)
      let errorMessage = ''
      
      // More specific error messages
      if (error.message) {
        if (error.message.includes('Only PDF files')) {
          errorMessage = 'Lütfen sadece PDF formatında dosya yükleyin.'
        } else if (error.message.includes('file size') || error.message.includes('too large')) {
          errorMessage = 'Dosya boyutu çok büyük. Maksimum 10MB olmalıdır.'
        } else if (error.message.includes('Backend sunucusuna')) {
          errorMessage = 'Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.'
        } else if (error.message.includes('401') || error.message.includes('unauthorized')) {
          errorMessage = 'Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.'
        } else {
          errorMessage = error.message
        }
      } else {
        if (type === 'cv') {
          errorMessage = 'CV yüklenirken bir hata oluştu. Lütfen tekrar deneyin.'
        } else if (type === 'report') {
          errorMessage = 'Rapor yüklenirken bir hata oluştu. Lütfen tekrar deneyin.'
        } else if (type === 'internship_logbook') {
          errorMessage = 'Staj defteri yüklenirken bir hata oluştu. Lütfen tekrar deneyin.'
        }
      }
      
      alert(`${errorMessage}\n\nDetay: ${error.message || 'Bilinmeyen hata'}`)
    } finally {
      setUploading({ [type]: false })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Bu dosyayı silmek istediğinize emin misiniz?')) {
      return
    }

    try {
      await api.deleteDocument(id)
      setUploadedFiles(uploadedFiles.filter(file => file.id !== id))
      alert('Dosya başarıyla silindi!')
    } catch (error) {
      console.error('Error deleting file:', error)
      alert('Dosya silinirken bir hata oluştu.')
    }
  }

  return (
    <div className="upload-documents-page">
      <div className="page-header">
        <h1>Evrak Yükleme</h1>
        <p>CV, staj raporu ve staj defteri yükleyin</p>
      </div>

      <div className="upload-sections">
        <div className="upload-section">
          <h2>CV Yükle</h2>
          <p>Güncel CV'nizi yükleyin (PDF formatı)</p>
          <div className="upload-area">
            <FiUpload className="upload-icon" />
            <p>Dosyayı sürükleyip bırakın veya seçin</p>
            <input
              type="file"
              id="cv-upload"
              accept=".pdf"
              onChange={(e) => handleFileSelect('cv', e)}
              style={{ display: 'none' }}
            />
            <label htmlFor="cv-upload" className="file-select-button">
              Dosya Seç
            </label>
            {cvFile && (
              <div className="selected-file">
                <p>{cvFile.name}</p>
                <button 
                  onClick={() => handleFileUpload('cv')} 
                  className="upload-button"
                  disabled={uploading.cv}
                >
                  {uploading.cv ? 'Yükleniyor...' : 'Yükle'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="upload-section">
          <h2>Rapor Yükle</h2>
          <p>Staj raporunuzu yükleyin (PDF formatı)</p>
          <div className="upload-area">
            <FiUpload className="upload-icon" />
            <p>Dosyayı sürükleyip bırakın veya seçin</p>
            <input
              type="file"
              id="report-upload"
              accept=".pdf"
              onChange={(e) => handleFileSelect('report', e)}
              style={{ display: 'none' }}
            />
            <label htmlFor="report-upload" className="file-select-button">
              Dosya Seç
            </label>
            {reportFile && (
              <div className="selected-file">
                <p>{reportFile.name}</p>
                <button 
                  onClick={() => handleFileUpload('report')} 
                  className="upload-button"
                  disabled={uploading.report}
                >
                  {uploading.report ? 'Yükleniyor...' : 'Yükle'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="upload-section">
          <h2>Staj Defteri Yükle</h2>
          <p>Staj defterinizi yükleyin (PDF formatı)</p>
          <div className="upload-area">
            <FiUpload className="upload-icon" />
            <p>Dosyayı sürükleyip bırakın veya seçin</p>
            <input
              type="file"
              id="logbook-upload"
              accept=".pdf"
              onChange={(e) => handleFileSelect('internship_logbook', e)}
              style={{ display: 'none' }}
            />
            <label htmlFor="logbook-upload" className="file-select-button">
              Dosya Seç
            </label>
            {logbookFile && (
              <div className="selected-file">
                <p>{logbookFile.name}</p>
                <button 
                  onClick={() => handleFileUpload('internship_logbook')} 
                  className="upload-button"
                  disabled={uploading.internship_logbook}
                >
                  {uploading.internship_logbook ? 'Yükleniyor...' : 'Yükle'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="uploaded-files-section">
        <div className="section-header">
          <div>
            <h2>Yüklü Dosyalar</h2>
            <p>{uploadedFiles.length} dosya yüklendi</p>
          </div>
        </div>
        {loading ? (
          <p>Yükleniyor...</p>
        ) : (
          <div className="files-list">
            {uploadedFiles.length === 0 ? (
              <p>Henüz dosya yüklenmedi.</p>
            ) : (
              uploadedFiles.map((file) => (
                <FileCard
                  key={file.id}
                  file={{
                    id: file.id,
                    name: file.originalName || file.name,
                    uploadDate: file.createdAt ? file.createdAt.split('T')[0] : '',
                    size: file.size,
                    type: file.type,
                    url: `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/documents/${file.id}/download`
                  }}
                  onDelete={handleDelete}
                  downloadable={true}
                  previewable={true}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadDocuments

