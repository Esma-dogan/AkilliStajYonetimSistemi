import { useState, useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi'
import ApplicationDetailModal from '../components/ApplicationDetailModal'
import LoadingButton from '../components/LoadingButton'
import PageSkeleton from '../components/PageSkeleton'
import AdvancedFilter from '../components/AdvancedFilter'
import api from '../utils/api'
import './MyApplications.css'

function MyApplications() {
  const location = useLocation()
  const [filter, setFilter] = useState('all')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [advancedFilters, setAdvancedFilters] = useState({})
  const [sortBy, setSortBy] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')
  const [applications, setApplications] = useState([])
  
  // Load applications on mount and when filters change
  useEffect(() => {
    loadApplications()
  }, [filter, advancedFilters])
  
  // Reload when navigating to this page (from create application)
  // Use a ref to track if we've already loaded to avoid duplicate calls
  const hasLoadedRef = useRef(false)
  useEffect(() => {
    if (location.pathname === '/my-applications' && !hasLoadedRef.current) {
      hasLoadedRef.current = true
      // Small delay to ensure filter effect has run first
      const timer = setTimeout(() => {
        loadApplications()
      }, 100)
      return () => clearTimeout(timer)
    } else if (location.pathname !== '/my-applications') {
      hasLoadedRef.current = false
    }
  }, [location.pathname])

  const loadApplications = async () => {
    try {
      setLoading(true)
      
      // Check if user is logged in
      const token = localStorage.getItem('token')
      if (!token) {
        console.warn('No token found. User might not be logged in.')
        setApplications([])
        return
      }
      
      const filters = {
        status: filter !== 'all' ? filter : undefined,
        startDate: advancedFilters.startDate,
        endDate: advancedFilters.endDate
      }
      
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Loading applications with filters:', filters)
      }
      const data = await api.getApplications(filters)
      if (process.env.NODE_ENV === 'development') {
        console.log('Received applications data:', data)
      }
      
      // Handle both array and object response
      const applicationsList = Array.isArray(data) ? data : (data.data || [])
      
      // Helper function to determine actual status from application data
      const determineStatus = (app) => {
        // If explicitly rejected, return rejected
        if (app.status === 'rejected') {
          return 'rejected'
        }
        
        // If both advisor and company approved, it's approved
        if (app.advisorApproved === true && app.companyApproved === true) {
          return 'approved'
        }
        
        // If company approved the application, consider it approved (from student perspective)
        if (app.companyApproved === true) {
          return 'approved'
        }
        
        // If advisor approved (even if company hasn't), still show as approved
        if (app.advisorApproved === true) {
          return 'approved'
        }
        
        // If advisor rejected, return rejected
        if (app.advisorApproved === false && app.advisorRejectionReason) {
          return 'rejected'
        }
        
        // If company rejected, return rejected
        if (app.companyApproved === false && app.companyRejectionReason) {
          return 'rejected'
        }
        
        // Otherwise, use the status field
        return app.status || 'pending'
      }

      // Transform data for display
      const transformedData = applicationsList.map(app => {
        const actualStatus = determineStatus(app)
        return {
          id: app.id,
          company: app.companyName || app.company?.companyName || app.company?.name || 'Bilinmeyen Firma',
          position: app.position || 'Belirtilmemiş',
          startDate: app.startDate ? new Date(app.startDate).toISOString().split('T')[0] : '',
          endDate: app.endDate ? new Date(app.endDate).toISOString().split('T')[0] : '',
          applicationDate: app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : '',
          status: actualStatus,
          statusText: getStatusText(actualStatus),
          rejectionReason: app.companyRejectionReason || app.advisorRejectionReason,
          studentName: app.student?.name,
          studentId: app.student?.studentId,
          advisor: app.advisor?.name,
          // Store original data for reference
          companyApproved: app.companyApproved,
          advisorApproved: app.advisorApproved
        }
      })
      
      if (process.env.NODE_ENV === 'development') {
        if (process.env.NODE_ENV === 'development') {
          console.log('Transformed applications:', transformedData)
        }
      }
      setApplications(transformedData)
    } catch (error) {
      console.error('Error loading applications:', error)
      
      // More specific error handling
      if (error.message && error.message.includes('Backend sunucusuna')) {
        alert('Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.')
      } else if (error.message && error.message.includes('401')) {
        alert('Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.')
        window.location.href = '/login'
      } else {
        console.error('Application loading error:', error.message || error)
      }
      
      setApplications([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'Beklemede',
      'approved': 'Onaylandı',
      'rejected': 'Reddedildi',
      'completed': 'Tamamlandı',
      'cancelled': 'İptal Edildi'
    }
    return statusMap[status] || status
  }

  const filteredAndSortedApplications = useMemo(() => {
    let filtered = applications

    // Status filter
    if (filter !== 'all') {
      filtered = filtered.filter(app => app.status === filter)
    }

    // Advanced filters
    if (advancedFilters.startDate) {
      filtered = filtered.filter(app => app.startDate >= advancedFilters.startDate)
    }
    if (advancedFilters.endDate) {
      filtered = filtered.filter(app => app.endDate <= advancedFilters.endDate)
    }
    if (advancedFilters.status) {
      filtered = filtered.filter(app => app.status === advancedFilters.status)
    }

    // Sorting
    if (sortBy) {
      filtered = [...filtered].sort((a, b) => {
        let aVal = a[sortBy]
        let bVal = b[sortBy]
        
        if (sortBy === 'applicationDate' || sortBy === 'startDate' || sortBy === 'endDate') {
          aVal = new Date(aVal)
          bVal = new Date(bVal)
        }
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })
    }

    // Sorting
    if (sortBy) {
      filtered = [...filtered].sort((a, b) => {
        let aVal = a[sortBy]
        let bVal = b[sortBy]
        
        if (sortBy === 'applicationDate' || sortBy === 'startDate' || sortBy === 'endDate') {
          aVal = new Date(aVal)
          bVal = new Date(bVal)
        }
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })
    }

    return filtered
  }, [applications, sortBy, sortOrder])

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending':
        return <FiClock className="status-icon pending" />
      case 'approved':
        return <FiCheckCircle className="status-icon approved" />
      case 'rejected':
        return <FiXCircle className="status-icon rejected" />
      default:
        return null
    }
  }

  const handleViewDetails = async (app) => {
    try {
      setLoadingDetails(true)
      const details = await api.getApplicationById(app.id)
      
      // Determine actual status from details
      const determineStatusFromDetails = (appDetails) => {
        if (appDetails.status === 'rejected') return 'rejected'
        if (appDetails.companyApproved === true) return 'approved'
        if (appDetails.companyApproved === false && appDetails.companyRejectionReason) return 'rejected'
        return appDetails.status || 'pending'
      }
      
      const actualStatus = determineStatusFromDetails(details)
      
      setSelectedApplication({
        ...details,
        company: details.companyName || details.company?.companyName || details.company?.name,
        name: details.student?.name,
        status: actualStatus,
        statusText: getStatusText(actualStatus)
      })
      setIsModalOpen(true)
    } catch (error) {
      console.error('Error loading application details:', error)
      alert('Başvuru detayları yüklenirken bir hata oluştu')
    } finally {
      setLoadingDetails(false)
    }
  }

  if (loading) {
    return <PageSkeleton type="list" />
  }

  return (
    <div className="my-applications-page">
      <div className="page-header">
        <h1>Başvurularım</h1>
        <p>Staj başvurularınızı takip edin</p>
      </div>

      <div className="filter-bar">
        <button 
          className={`filter-button ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Tümü ({applications.length})
        </button>
        <button 
          className={`filter-button ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Beklemede ({applications.filter(a => a.status === 'pending').length})
        </button>
        <button 
          className={`filter-button ${filter === 'approved' ? 'active' : ''}`}
          onClick={() => setFilter('approved')}
        >
          Onaylandı ({applications.filter(a => a.status === 'approved').length})
        </button>
        <button 
          className={`filter-button ${filter === 'rejected' ? 'active' : ''}`}
          onClick={() => setFilter('rejected')}
        >
          Reddedildi ({applications.filter(a => a.status === 'rejected').length})
        </button>
      </div>

      <AdvancedFilter
        filters={{ status: true }}
        onFilterChange={setAdvancedFilters}
        dateRangeFilter={true}
        sortOptions={[
          { label: 'Başvuru Tarihi', value: 'applicationDate' },
          { label: 'Başlangıç Tarihi', value: 'startDate' },
          { label: 'Bitiş Tarihi', value: 'endDate' },
          { label: 'Firma Adı', value: 'company' }
        ]}
        onSortChange={(field, order) => {
          setSortBy(field)
          setSortOrder(order)
        }}
      />

      <div className="applications-grid">
        {filteredAndSortedApplications.length === 0 && !loading ? (
          <div className="empty-state" style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            color: '#6b7280' 
          }}>
            <p style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>
              Henüz başvuru bulunmamaktadır.
            </p>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
              Yeni başvuru yapmak için "Yeni Staj Başvurusu" sayfasını kullanın.
            </p>
          </div>
        ) : (
          filteredAndSortedApplications.map((app) => (
          <div key={app.id} className="application-card">
            <div className="card-header">
              {getStatusIcon(app.status)}
              <span className={`status-badge ${app.status}`}>
                {getStatusText(app.status)}
              </span>
            </div>
            <div className="card-content">
              <h3>{app.company}</h3>
              <p className="position">{app.position}</p>
              <div className="dates">
                <div className="date-item">
                  <span className="date-label">Başlangıç:</span>
                  <span className="date-value">{app.startDate}</span>
                </div>
                <div className="date-item">
                  <span className="date-label">Bitiş:</span>
                  <span className="date-value">{app.endDate}</span>
                </div>
                <div className="date-item">
                  <span className="date-label">Başvuru Tarihi:</span>
                  <span className="date-value">{app.applicationDate}</span>
                </div>
              </div>
              {app.rejectionReason && (
                <div className="rejection-reason">
                  {app.rejectionReason}
                </div>
              )}
            </div>
            <LoadingButton
              variant="secondary"
              size="medium"
              fullWidth
              loading={loadingDetails}
              onClick={() => handleViewDetails(app)}
            >
              Detayları Görüntüle
            </LoadingButton>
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
    </div>
  )
}

export default MyApplications

