import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiBriefcase, FiUsers, FiClock, FiCheckCircle } from 'react-icons/fi'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import api from '../../utils/api'
import PageSkeleton from '../../components/PageSkeleton'
import './CompanyDashboard.css'

function CompanyDashboard() {
  const [statistics, setStatistics] = useState(null)
  const [recentApplications, setRecentApplications] = useState([])
  const [companyInfo, setCompanyInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const location = useLocation()

  useEffect(() => {
    loadDashboardData()
  }, [])

  // Reload data when navigating back to dashboard
  useEffect(() => {
    if (location.pathname === '/company/dashboard') {
      loadDashboardData()
    }
  }, [location.pathname])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load company info
      try {
        const userInfo = await api.getMe()
        setCompanyInfo(userInfo.user || userInfo)
      } catch (error) {
        console.error('Error loading user info:', error)
        // Continue even if user info fails
      }
      
      // Load statistics
      try {
        const stats = await api.getStatistics()
        console.log('Statistics response:', stats)
        setStatistics(stats.data || stats)
      } catch (error) {
        console.error('Error loading statistics:', error)
        console.error('Error details:', error.response?.data || error.message)
        // Set default stats if statistics fail
        setStatistics({
          applications: {
            total: 0,
            pending: 0,
            approved: 0,
            rejected: 0
          }
        })
      }
      
      // Load recent pending applications
      try {
        const applications = await api.getApplications({ status: 'pending' })
        const pendingApps = applications.filter(app => !app.companyApproved).slice(0, 5)
        
        // Transform for display
        const transformedApps = pendingApps.map(app => ({
          id: app.id,
          studentName: app.student?.name || 'Bilinmiyor',
          studentId: app.student?.studentId || '',
          department: app.student?.department || '',
          position: app.position || '',
          startDate: app.startDate ? new Date(app.startDate).toISOString().split('T')[0] : '',
          endDate: app.endDate ? new Date(app.endDate).toISOString().split('T')[0] : '',
          status: 'Beklemede'
        }))
        
        setRecentApplications(transformedApps)
      } catch (error) {
        console.error('Error loading applications:', error)
        setRecentApplications([])
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      console.error('Full error:', JSON.stringify(error, null, 2))
      alert(`Dashboard verileri yüklenirken bir hata oluştu: ${error.message || 'Bilinmeyen hata'}`)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <PageSkeleton type="dashboard" />
  }

  const pendingCount = statistics?.applications?.pending || 0
  const approvedCount = statistics?.applications?.approved || 0
  const totalCount = statistics?.applications?.total || 0

  return (
    <div className="company-dashboard">
      <div className="dashboard-header">
        <h1>Firma Kontrol Paneli</h1>
        <p>Staj başvurularını yönetin</p>
      </div>

      <div className="company-info-card">
        <FiBriefcase className="company-icon" />
        <div className="company-details">
          <h2>{companyInfo?.companyName || companyInfo?.name || 'Firma'}</h2>
          <p>{companyInfo?.companyAddress || 'Adres bilgisi yok'}</p>
          <p className="location">{companyInfo?.email || ''}</p>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <h3>Toplamlar</h3>
          <p className="summary-value">{totalCount}</p>
          <FiUsers className="summary-icon" />
        </div>
        <div className="summary-card">
          <h3>Bekleyen</h3>
          <p className="summary-value">{pendingCount}</p>
          <FiClock className="summary-icon" />
        </div>
        <div className="summary-card">
          <h3>Onaylanan</h3>
          <p className="summary-value">{approvedCount}</p>
          <FiCheckCircle className="summary-icon approved" />
        </div>
      </div>

      {/* Statistics Chart Section */}
      <div className="charts-section" style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '25px', 
        marginBottom: '30px' 
      }}>
        <div className="chart-card" style={{ 
          background: 'white', 
          borderRadius: '16px', 
          padding: '25px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            fontSize: '18px', 
            fontWeight: '700', 
            color: '#1f2937', 
            marginBottom: '20px' 
          }}>
            Başvuru Durumu Dağılımı
          </h3>
          {statistics && statistics.applications ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Bekleyen', value: pendingCount, color: '#3b82f6' },
                    { name: 'Onaylanan', value: approvedCount, color: '#10b981' },
                    { name: 'Reddedilen', value: statistics.applications.rejected || 0, color: '#ef4444' }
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
                    { name: 'Bekleyen', value: pendingCount, color: '#3b82f6' },
                    { name: 'Onaylanan', value: approvedCount, color: '#10b981' },
                    { name: 'Reddedilen', value: statistics.applications.rejected || 0, color: '#ef4444' }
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

        {/* Statistics Summary Card */}
        <div className="statistics-summary" style={{ 
          background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
          borderRadius: '16px',
          padding: '25px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <h3 style={{ 
            fontSize: '18px', 
            fontWeight: '700', 
            color: '#1f2937', 
            marginBottom: '20px' 
          }}>
            İstatistikler
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '12px',
              background: 'white',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>Toplam Başvuru</span>
              <span style={{ fontSize: '20px', color: '#1f2937', fontWeight: '700' }}>{totalCount}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '12px',
              background: 'white',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>Bekleyen</span>
              <span style={{ fontSize: '20px', color: '#3b82f6', fontWeight: '700' }}>{pendingCount}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '12px',
              background: 'white',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>Onaylanan</span>
              <span style={{ fontSize: '20px', color: '#10b981', fontWeight: '700' }}>{approvedCount}</span>
            </div>
            {statistics?.applications?.rejected > 0 && (
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: '12px',
                background: 'white',
                borderRadius: '8px'
              }}>
                <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>Reddedilen</span>
                <span style={{ fontSize: '20px', color: '#ef4444', fontWeight: '700' }}>
                  {statistics.applications.rejected || 0}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pending-candidates-section">
        <div className="section-header">
          <div>
            <h2>Bekleyen Adalar</h2>
            <p>{pendingCount} başvuru değerlendirilmesi bekleniyor</p>
          </div>
          <Link to="/company/applications" className="all-forms-button">Tüm Formlar</Link>
        </div>
        <div className="candidates-list">
          {recentApplications.length === 0 ? (
            <div className="empty-state" style={{ 
              textAlign: 'center', 
              padding: '2rem', 
              color: '#6b7280' 
            }}>
              <p>Henüz bekleyen başvuru yok.</p>
            </div>
          ) : (
            recentApplications.map((app) => (
              <div key={app.id} className="candidate-item">
                <div className="candidate-info">
                  <h3>{app.studentName}</h3>
                  <p>{app.department}</p>
                  <p className="student-id">{app.studentId}</p>
                </div>
                <div className="candidate-details">
                  <p className="position">{app.position}</p>
                  <p className="dates">{app.startDate} - {app.endDate}</p>
                  <span className="status-badge">{app.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default CompanyDashboard

