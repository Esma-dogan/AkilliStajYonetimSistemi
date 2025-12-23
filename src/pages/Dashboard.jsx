import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiFileText, FiUpload, FiList, FiBell, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts'
import PageSkeleton from '../components/PageSkeleton'
import api from '../utils/api'
import './Dashboard.css'

function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [statistics, setStatistics] = useState(null)
  const [applications, setApplications] = useState([])
  const [allApplications, setAllApplications] = useState([]) // For trend chart
  const [documents, setDocuments] = useState([])
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const location = useLocation()

  // Track current user to detect user changes
  const [currentUserId, setCurrentUserId] = useState(null)
  const loadingRef = useRef(false)

  useEffect(() => {
    // Get current user from localStorage
    let user = null
    let userId = null
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) {
        user = JSON.parse(userStr)
        userId = user?.id || user?.userId || null
      }
    } catch (error) {
      console.error('Error parsing user from localStorage:', error)
      // If parsing fails, clear invalid data
      localStorage.removeItem('user')
    }
    
    // If user changed, reset state and reload
    if (userId && userId !== currentUserId) {
      setCurrentUserId(userId)
      // Reset all state
      setStatistics(null)
      setApplications([])
      setAllApplications([])
      setDocuments([])
      setNotifications([])
      setUnreadCount(0)
      setLoading(true)
      loadingRef.current = false
      // Reload data for new user
      loadDashboardData()
    } else if (!currentUserId && userId) {
      // First load
      setCurrentUserId(userId)
      loadDashboardData()
    } else if (!userId) {
      // No user logged in
      setStatistics(null)
      setApplications([])
      setAllApplications([])
      setDocuments([])
      setNotifications([])
      setUnreadCount(0)
      setLoading(false)
      loadingRef.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  // Reload data when navigating back to dashboard (only if not already loading)
  useEffect(() => {
    if ((location.pathname === '/dashboard' || location.pathname === '/') && !loadingRef.current) {
      loadDashboardData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  // Reload data when page becomes visible (user switches back to tab)
  // Add debounce to prevent too many requests
  useEffect(() => {
    let timeoutId = null
    let focusTimeoutId = null
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Debounce: wait 2 seconds before reloading
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => {
          loadDashboardData()
        }, 2000)
      }
    }

    // Also reload when window gets focus (user clicks back to the tab)
    const handleFocus = () => {
      clearTimeout(focusTimeoutId)
      focusTimeoutId = setTimeout(() => {
        loadDashboardData()
      }, 1000) // Shorter delay for focus event
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)
    
    return () => {
      clearTimeout(timeoutId)
      clearTimeout(focusTimeoutId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadDashboardData = useCallback(async () => {
    try {
      // Check if user is logged in
      const token = localStorage.getItem('token')
      if (!token) {
        setLoading(false)
        loadingRef.current = false
        return
      }
      
      // Prevent loading if already loading (avoid duplicate requests)
      if (loadingRef.current) {
        return
      }
      
      loadingRef.current = true
      setLoading(true)
      
      // Load statistics, applications, documents, and notifications in parallel
      const [statsResponse, apps, docs, notifs, unread] = await Promise.all([
        api.getStatistics().catch(err => {
          console.error('Error loading statistics:', err)
          return null
        }),
        api.getApplications().catch(err => {
          console.error('Error loading applications:', err)
          return []
        }),
        api.getDocuments().catch(err => {
          console.error('Error loading documents:', err)
          return []
        }),
        api.getNotifications({ limit: 5 }).catch(err => {
          console.error('Error loading notifications:', err)
          return []
        }),
        api.getUnreadCount().catch(err => {
          console.error('Error loading unread count:', err)
          // Try to get count from notifications if unread count fails
          return 0
        })
      ])
      
      // Handle statistics response format
      // API returns { success: true, data: { applications: {...} } }
      let stats = statsResponse?.data || statsResponse || {}
      
      // Transform applications for display with status determination
      const determineAppStatus = (appData) => {
        // If rejected, it's rejected
        if (appData.status === 'rejected') return 'rejected'
        
        // If advisor approved or both company and advisor approved, it's approved
        if (appData.advisorApproved === true && appData.companyApproved === true) return 'approved'
        if (appData.companyApproved === true) return 'approved'
        
        // If advisor rejected or company rejected, it's rejected
        if (appData.advisorApproved === false && appData.advisorRejectionReason) return 'rejected'
        if (appData.companyApproved === false && appData.companyRejectionReason) return 'rejected'
        
        // Otherwise pending
        return appData.status || 'pending'
      }
      
      // Transform all applications with correct status
      const allAppsArray = Array.isArray(apps) ? apps : []
      const transformedAllApps = allAppsArray.map(app => ({
        ...app,
        status: determineAppStatus(app)
      }))
      
      // Calculate statistics from actual applications (more reliable)
      const calculatedStats = {
        total: transformedAllApps.length,
        pending: transformedAllApps.filter(a => a.status === 'pending').length,
        approved: transformedAllApps.filter(a => a.status === 'approved').length,
        rejected: transformedAllApps.filter(a => a.status === 'rejected').length
      }
      
      // Calculate success rate
      calculatedStats.successRate = calculatedStats.total > 0
        ? parseFloat(((calculatedStats.approved / calculatedStats.total) * 100).toFixed(2))
        : 0
      
      // Update statistics with calculated values (override backend if different)
      if (stats && stats.applications) {
        stats = {
          ...stats,
          applications: {
            ...stats.applications,
            ...calculatedStats
          }
        }
      } else {
        stats = {
          applications: calculatedStats
        }
      }
      
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Calculated statistics from applications:', calculatedStats)
        console.log('Final statistics:', stats)
      }
      
      // Set statistics state with calculated values
      setStatistics(stats)
      
      const transformedApps = transformedAllApps.slice(0, 3)
      setApplications(transformedApps)
      
      // Also set all applications for trend chart
      setAllApplications(transformedAllApps)
      
      // Handle documents response - can be array or object with data property
      let docsList = []
      if (Array.isArray(docs)) {
        docsList = docs
      } else if (docs && docs.data) {
        docsList = Array.isArray(docs.data) ? docs.data : []
      } else if (docs && docs.success && docs.data) {
        docsList = Array.isArray(docs.data) ? docs.data : []
      }
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Documents loaded:', docsList.length, 'files')
      }
      setDocuments(docsList)
      
      // Handle notifications response - can be array or object with data property
      let notifsList = []
      if (Array.isArray(notifs)) {
        notifsList = notifs
      } else if (notifs && notifs.data) {
        notifsList = Array.isArray(notifs.data) ? notifs.data : []
      } else if (notifs && notifs.success && notifs.data) {
        notifsList = Array.isArray(notifs.data) ? notifs.data : []
      }
      if (process.env.NODE_ENV === 'development') {
        console.log('Notifications loaded:', notifsList.length, 'notifications')
      }
      setNotifications(notifsList)
      
      // Handle unread count - can be number, object with count/data property, or response object
      let unreadCountValue = 0
      if (typeof unread === 'number') {
        unreadCountValue = unread
      } else if (unread && typeof unread === 'object') {
        if (typeof unread.unreadCount === 'number') {
          unreadCountValue = unread.unreadCount
        } else if (typeof unread.count === 'number') {
          unreadCountValue = unread.count
        } else if (unread.data !== undefined) {
          if (typeof unread.data === 'number') {
            unreadCountValue = unread.data
          } else if (typeof unread.data.unreadCount === 'number') {
            unreadCountValue = unread.data.unreadCount
          } else if (typeof unread.data.count === 'number') {
            unreadCountValue = unread.data.count
          }
        }
      }
      
      // Fallback: count unread notifications from the list if unreadCount API fails
      if (unreadCountValue === 0 && notifsList.length > 0) {
        unreadCountValue = notifsList.filter(n => !n.isRead || n.isRead === false).length
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Unread count:', unreadCountValue)
      }
      setUnreadCount(unreadCountValue)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  // Calculate monthly trend from all applications
  const getMonthlyTrend = () => {
    const appsToUse = allApplications.length > 0 ? allApplications : applications
    
    if (!Array.isArray(appsToUse) || appsToUse.length === 0) {
      return [
        { month: 'Ocak', başvurular: 0 },
        { month: 'Şubat', başvurular: 0 },
        { month: 'Mart', başvurular: 0 },
        { month: 'Nisan', başvurular: 0 },
        { month: 'Mayıs', başvurular: 0 },
        { month: 'Haziran', başvurular: 0 }
      ]
    }

    const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
                        'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
    const monthlyCount = {}
    
    // Initialize all months to 0
    monthNames.forEach(month => {
      monthlyCount[month] = 0
    })

    // Count applications by month
    appsToUse.forEach(app => {
      if (app.createdAt) {
        const date = new Date(app.createdAt)
        const month = monthNames[date.getMonth()]
        if (month) {
          monthlyCount[month] = (monthlyCount[month] || 0) + 1
        }
      }
    })

    // Return last 6 months
    const currentMonth = new Date().getMonth()
    const last6Months = []
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12
      last6Months.push({
        month: monthNames[monthIndex],
        başvurular: monthlyCount[monthNames[monthIndex]] || 0
      })
    }

    return last6Months
  }

  if (loading) {
    return <PageSkeleton type="dashboard" />
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Kontrol Paneli</h1>
        <p>Staj sürecinizi takip edin</p>
      </div>

      {statistics && statistics.applications && (
        <div className="progress-card">
          <h2>Staj İlerlemeniz</h2>
          <p className="subtitle">Toplam {statistics.applications.total || 0} başvurunuz var</p>
          
          {/* Three-color progress bar */}
          <div className="progress-section">
            {(() => {
              const total = statistics.applications.total || 0
              const pending = statistics.applications.pending || 0
              const approved = statistics.applications.approved || 0
              const rejected = statistics.applications.rejected || 0
              
              const pendingPercent = total > 0 ? (pending / total) * 100 : 0
              const approvedPercent = total > 0 ? (approved / total) * 100 : 0
              const rejectedPercent = total > 0 ? (rejected / total) * 100 : 0
              
              return (
                <div className="multi-progress-bar">
                  {pending > 0 && (
                    <div 
                      className="progress-segment pending-segment" 
                      style={{ width: `${pendingPercent}%` }}
                      title={`Beklemede: ${pending}`}
                    ></div>
                  )}
                  {approved > 0 && (
                    <div 
                      className="progress-segment approved-segment" 
                      style={{ width: `${approvedPercent}%` }}
                      title={`Onaylandı: ${approved}`}
                    ></div>
                  )}
                  {rejected > 0 && (
                    <div 
                      className="progress-segment rejected-segment" 
                      style={{ width: `${rejectedPercent}%` }}
                      title={`Reddedildi: ${rejected}`}
                    ></div>
                  )}
                  {total === 0 && (
                    <div className="progress-segment empty-segment" style={{ width: '100%' }}></div>
                  )}
                </div>
              )
            })()}
          </div>
          
          <div className="stats-row">
            <div className="stat-item">
              <span className="stat-number">{statistics.applications.pending || 0}</span>
              <span className="stat-label blue">Beklemede</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{statistics.applications.approved || 0}</span>
              <span className="stat-label green">Onaylandı</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{statistics.applications.rejected || 0}</span>
              <span className="stat-label red">Reddedildi</span>
            </div>
          </div>
        </div>
      )}

      <div className="charts-section">
        <div className="chart-card">
          <h3>Başvuru Durumu Dağılımı</h3>
          {statistics && statistics.applications ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Beklemede', value: statistics.applications.pending || 0, color: '#3b82f6' },
                    { name: 'Onaylandı', value: statistics.applications.approved || 0, color: '#10b981' },
                    { name: 'Reddedildi', value: statistics.applications.rejected || 0, color: '#ef4444' }
                  ].filter(item => item.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[
                    { name: 'Beklemede', value: statistics.applications.pending || 0, color: '#3b82f6' },
                    { name: 'Onaylandı', value: statistics.applications.approved || 0, color: '#10b981' },
                    { name: 'Reddedildi', value: statistics.applications.rejected || 0, color: '#ef4444' }
                  ].filter(item => item.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '250px',
              color: '#6b7280'
            }}>
              <p>Veri yükleniyor...</p>
            </div>
          )}
        </div>

        <div className="chart-card">
          <h3>Aylık Başvuru Trendi</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={getMonthlyTrend()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="başvurular" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/create-application" className="action-card">
          <FiFileText className="action-icon" />
          <div>
            <h3>Yeni</h3>
            <p>Bunlar</p>
          </div>
        </Link>
        <Link to="/upload-documents" className="action-card">
          <FiUpload className="action-icon" />
          <div>
            <h3>Evrak Yükle</h3>
            <p>CV ve rapor</p>
          </div>
        </Link>
          <Link to="/my-applications" className="action-card">
            <FiList className="action-icon" />
            <div>
              <h3>Başvurularım</h3>
              <p>{statistics?.applications?.total || 0} başvuru</p>
            </div>
          </Link>
          <Link to="/notifications" className="action-card">
            <FiBell className="action-icon" />
            <div>
              <h3>Bildirimler</h3>
              <p>{unreadCount} yeni</p>
            </div>
          </Link>
      </div>

      <div className="dashboard-grid">
        <div className="recent-applications">
          <div className="section-header">
            <div>
              <h2>Son Başvurular</h2>
              <p>En son yaptığınız başvurular</p>
            </div>
            <Link to="/my-applications" className="view-all">Tümünü görüntüle →</Link>
          </div>
          <div className="applications-list">
            {applications.length === 0 ? (
              <p>Henüz başvuru yok.</p>
            ) : (
              applications.map((app) => {
                // Determine actual status - consider both advisor and company approval
                const determineAppStatus = (appData) => {
                  // If rejected, it's rejected
                  if (appData.status === 'rejected') return 'rejected'
                  
                  // If both advisor and company approved, it's approved
                  if (appData.advisorApproved === true && appData.companyApproved === true) return 'approved'
                  if (appData.companyApproved === true) return 'approved'
                  if (appData.advisorApproved === true) return 'approved'
                  
                  // If advisor rejected or company rejected, it's rejected
                  if (appData.advisorApproved === false && appData.advisorRejectionReason) return 'rejected'
                  if (appData.companyApproved === false && appData.companyRejectionReason) return 'rejected'
                  
                  // Otherwise pending
                  return appData.status || 'pending'
                }
                
                const appStatus = determineAppStatus(app)
                
                const getStatusIcon = () => {
                  switch(appStatus) {
                    case 'pending':
                      return <FiClock className="app-icon pending" />
                    case 'approved':
                      return <FiCheckCircle className="app-icon approved" />
                    case 'rejected':
                      return <FiXCircle className="app-icon rejected" />
                    default:
                      return <FiClock className="app-icon pending" />
                  }
                }
                
                const getStatusText = () => {
                  switch(appStatus) {
                    case 'pending':
                      return 'Beklemede'
                    case 'approved':
                      return 'Onaylandı'
                    case 'rejected':
                      return 'Reddedildi'
                    default:
                      return appStatus
                  }
                }
                
                return (
                  <div key={app.id} className="application-item">
                    {getStatusIcon()}
                    <div className="app-info">
                      <h4>{app.companyName || app.company?.companyName || app.company?.name}</h4>
                      <p>{app.position}</p>
                    </div>
                    <span className={`status-badge ${appStatus}`}>
                      {getStatusText()}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="dashboard-sidebar">
          <div className="uploaded-docs">
            <h2>Yüklenmiş Evraklar</h2>
            <p className="subtitle">{documents.length} dosya</p>
            <div className="doc-list">
              {documents.length === 0 ? (
                <p>Henüz dosya yüklenmedi.</p>
              ) : (
                documents.slice(0, 2).map((doc) => (
                  <div key={doc.id} className="doc-item">
                    <div className="doc-info">
                      <h4>{doc.originalName || doc.name}</h4>
                      <p>{(doc.size / 1024).toFixed(0)} KB</p>
                    </div>
                    <button className="doc-button">
                      {doc.type === 'cv' ? 'Özgeçmiş' : doc.type === 'report' ? 'Rapor' : 'Dosya'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="recent-notifications">
            <h2>Son Bildirimler</h2>
            <p className="subtitle">En son bildirimleriniz</p>
            <div className="notification-list">
              {notifications.length === 0 ? (
                <p>Henüz bildirim yok.</p>
              ) : (
                notifications.map((notification) => (
                  <div key={notification.id} className="notification-item">
                    <p>{notification.message}</p>
                    <span>
                      {notification.createdAt ? new Date(notification.createdAt).toLocaleDateString('tr-TR') : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

