import { useState } from 'react'
import { FiX, FiDownload, FiFile, FiFileText, FiImage } from 'react-icons/fi'
import Modal from './Modal'
import './FileViewer.css'

function FileViewer({ isOpen, onClose, file }) {
  const [loading, setLoading] = useState(true)

  if (!file || !isOpen) return null

  const getFileIcon = (fileName) => {
    const ext = fileName?.split('.').pop()?.toLowerCase()
    switch(ext) {
      case 'pdf':
        return <FiFileText className="file-icon pdf" />
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FiImage className="file-icon image" />
      default:
        return <FiFile className="file-icon" />
    }
  }

  const handleDownload = async () => {
    try {
      // Use API download method if file.url starts with /api
      if (file.url && file.url.startsWith('/api')) {
        const token = localStorage.getItem('token')
        const response = await fetch(file.url, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        
        if (!response.ok) {
          throw new Error('Dosya indirilemedi')
        }
        
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = file.name
        document.body.appendChild(link)
        link.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(link)
      } else {
        // Fallback for direct URLs
        const link = document.createElement('a')
        link.href = file.url || '#'
        link.download = file.name
        link.click()
      }
    } catch (error) {
      console.error('Error downloading file:', error)
      alert('Dosya indirilirken bir hata oluştu.')
    }
  }

  const isPDF = file.name?.toLowerCase().endsWith('.pdf')
  const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(
    file.name?.split('.').pop()?.toLowerCase()
  )

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={file.name || 'Dosya Önizleme'}
      size="large"
    >
      <div className="file-viewer">
        <div className="file-viewer-header">
          <div className="file-info">
            {getFileIcon(file.name)}
            <div>
              <h3>{file.name}</h3>
              <p>{file.size || 'Bilinmiyor'}</p>
            </div>
          </div>
          <button className="download-button" onClick={handleDownload}>
            <FiDownload className="button-icon" />
            İndir
          </button>
        </div>

        <div className="file-viewer-content">
          {loading && (
            <div className="file-loading">
              <div className="spinner"></div>
              <p>Dosya yükleniyor...</p>
            </div>
          )}

          {isPDF && (
            <iframe
              src={file.url || `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(file.url || '')}`}
              className="pdf-viewer"
              title="PDF Viewer"
              onLoad={() => setLoading(false)}
              onError={() => setLoading(false)}
            />
          )}

          {isImage && (
            <div className="image-viewer">
              <img
                src={file.url || file.preview}
                alt={file.name}
                onLoad={() => setLoading(false)}
                onError={() => setLoading(false)}
              />
            </div>
          )}

          {!isPDF && !isImage && (
            <div className="file-preview-fallback">
              <FiFile className="fallback-icon" />
              <p>Bu dosya türü önizlenemiyor</p>
              <button className="download-button-large" onClick={handleDownload}>
                <FiDownload className="button-icon" />
                Dosyayı İndir
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default FileViewer


