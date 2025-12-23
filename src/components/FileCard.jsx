import { useState } from 'react'
import { FiFile, FiFileText, FiImage, FiDownload, FiEye, FiX } from 'react-icons/fi'
import FileViewer from './FileViewer'
import './FileCard.css'

function FileCard({ file, onDelete, downloadable = true, previewable = true }) {
  const [isViewerOpen, setIsViewerOpen] = useState(false)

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

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Bilinmiyor'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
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

  return (
    <>
      <div className="file-card">
        <div className="file-card-header">
          {getFileIcon(file.name)}
          <div className="file-card-info">
            <h4>{file.name}</h4>
            <p>{formatFileSize(file.size)}</p>
            {file.uploadDate && <span className="upload-date">{file.uploadDate}</span>}
          </div>
        </div>
        <div className="file-card-actions">
          {previewable && (
            <button 
              className="action-button preview"
              onClick={() => setIsViewerOpen(true)}
              title="Önizle"
            >
              <FiEye />
            </button>
          )}
          {downloadable && (
            <button 
              className="action-button download"
              onClick={handleDownload}
              title="İndir"
            >
              <FiDownload />
            </button>
          )}
          {onDelete && (
            <button 
              className="action-button delete"
              onClick={() => onDelete(file.id)}
              title="Sil"
            >
              <FiX />
            </button>
          )}
        </div>
      </div>

      <FileViewer
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        file={file}
      />
    </>
  )
}

export default FileCard


