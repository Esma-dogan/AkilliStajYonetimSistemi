import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiUsers, FiCheckCircle, FiClock, FiBarChart, FiEye } from 'react-icons/fi'
import api from '../../utils/api'
import './AdvisorDashboard.css'

function AdvisorDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [pendingApps, setPendingApps] = useState([])
  const location = useLocation()

  useEffect(() => {
    loadDashboard()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (location.pathname === '/advisor/dashboard') {
      loadDashboard()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  useEffect(() => {
    let focusTimeoutId = null
    const handleFocus = () => {
      clearTimeout(focusTimeoutId)
      focusTimeoutId = setTimeout(() => loadDashboard(), 800)
    }
    window.addEventListener('focus', handleFocus)
    return () => {
      clearTimeout(focusTimeoutId)
      window.removeEventListener('focus', handleFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadDashboard = async () => {
    try {
      setLoading(true)

      const [statistics, apps] = await Promise.all([
        api.getStatistics(),
        api.getApplications({ status: 'pending' })
      ])

      const s = statistics?.applications ? statistics : (statistics?.data || statistics || {})
      setStats(s)

      // Advisor should only see apps where advisorApproved is not true
      const pending = (Array.isArray(apps) ? apps : []).filter(a => a.advisorApproved !== true)
      setPendingApps(pending.slice(0, 3))
    } catch (error) {
      console.error('Error loading advisor dashboard:', error)
      setStats(null)
      setPendingApps([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="advisor-dashboard">
      <div className="dashboard-header">
        <h1>Danışman Kontrol Paneli</h1>
        <p>Öğrenci staj başvurularını yönetin</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <FiUsers className="metric-icon" />
          <div>
            <h3>Toplam Öğrenci</h3>
            <p className="metric-value">{loading ? '...' : (stats?.students?.total ?? 0)}</p>
          </div>
        </div>
        <div className="metric-card">
          <FiCheckCircle className="metric-icon active" />
          <div>
            <h3>Aktif Stajlar</h3>
            <p className="metric-value">{loading ? '...' : (stats?.applications?.approved ?? 0)}</p>
          </div>
        </div>
        <div className="metric-card">
          <FiClock className="metric-icon pending" />
          <div>
            <h3>Bekleyen Başvuru</h3>
            <p className="metric-value">{loading ? '...' : (stats?.applications?.pending ?? 0)}</p>
          </div>
        </div>
        <div className="metric-card">
          <FiBarChart className="metric-icon completed" />
          <div>
            <h3>Tamamlanan</h3>
            <p className="metric-value">{loading ? '...' : (stats?.applications?.total ?? 0)}</p>
          </div>
        </div>
      </div>

      <div className="pending-applications-section">
        <div className="section-header">
          <div>
            <h2>Onay Bekleyen Başvurular</h2>
            <p>{loading ? 'Yükleniyor...' : `${stats?.applications?.pending ?? 0} başvuru bekliyor`}</p>
          </div>
          <span className="pending-badge">{loading ? '...' : `${stats?.applications?.pending ?? 0} Beklemede`}</span>
        </div>
        <div className="applications-list">
          {loading ? (
            <div className="application-item">
              <div className="student-info">
                <h3>Yükleniyor...</h3>
                <p>Başvurular getiriliyor</p>
              </div>
            </div>
          ) : pendingApps.length === 0 ? (
            <div className="application-item">
              <div className="student-info">
                <h3>Bekleyen başvuru yok</h3>
                <p>Şu an incelemeniz gereken başvuru bulunmuyor.</p>
              </div>
            </div>
          ) : (
            pendingApps.map(app => (
              <div key={app.id} className="application-item">
                <div className="student-info">
                  <h3>{app.student?.name || 'Bilinmiyor'}</h3>
                  <p>{app.companyName || app.company?.companyName || app.company?.name} - {app.position}</p>
                  <p className="dates">{app.startDate} - {app.endDate}</p>
                </div>
                <span className="student-id">{app.student?.studentId || ''}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="reports-section">
        <div className="section-header">
          <div>
            <h2>İncelenmesi Gereken Raporlar</h2>
            <p>{loading ? 'Yükleniyor...' : `${stats?.documents?.reports ?? 0} rapor bekliyor`}</p>
          </div>
          <Link to="/advisor/reports" className="view-all-button">Tümünü Gör</Link>
        </div>
        <div className="reports-list">
          <div className="report-item">
            <div className="report-info">
              <h3>{loading ? 'Yükleniyor...' : 'Raporlar'}</h3>
              <p>{loading ? '...' : 'Rapor inceleme sayfasından görüntüleyebilirsiniz.'}</p>
              <p className="upload-date">Toplam: {loading ? '...' : (stats?.documents?.reports ?? 0)}</p>
            </div>
            <span className="status-badge pending">Beklemede</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdvisorDashboard


