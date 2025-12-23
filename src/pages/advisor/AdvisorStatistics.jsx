import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiUsers, FiCheckCircle, FiClock, FiFileText } from 'react-icons/fi'
import api from '../../utils/api'
import './AdvisorStatistics.css'

function AdvisorStatistics() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const location = useLocation()

  useEffect(() => {
    loadStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (location.pathname === '/advisor/statistics') {
      loadStats()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  useEffect(() => {
    let focusTimeoutId = null
    const handleFocus = () => {
      clearTimeout(focusTimeoutId)
      focusTimeoutId = setTimeout(() => loadStats(), 800)
    }
    window.addEventListener('focus', handleFocus)
    return () => {
      clearTimeout(focusTimeoutId)
      window.removeEventListener('focus', handleFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const data = await api.getStatistics()
      setStats(data?.applications ? data : (data?.data || data || {}))
    } catch (error) {
      console.error('Error loading advisor statistics:', error)
      setStats(null)
    } finally {
      setLoading(false)
    }
  }

  const totalStudents = stats?.students?.total ?? 0
  const totalApps = stats?.applications?.total ?? 0
  const pendingApps = stats?.applications?.pending ?? 0
  const approvedApps = stats?.applications?.approved ?? 0
  const reports = stats?.documents?.reports ?? 0
  const logbooks = stats?.documents?.logbooks ?? 0

  return (
    <div className="advisor-statistics">
      <div className="page-header">
        <h1>İstatistikler</h1>
        <p>Stajınızın genel durumu</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <FiUsers className="metric-icon" />
          <div>
            <h3>Toplam Öğrenci</h3>
            <p className="metric-value">{loading ? '...' : totalStudents}</p>
          </div>
        </div>
        <div className="metric-card">
          <FiCheckCircle className="metric-icon active" />
          <div>
            <h3>Aktif Stajlar</h3>
            <p className="metric-value">{loading ? '...' : approvedApps}</p>
          </div>
        </div>
        <div className="metric-card">
          <FiClock className="metric-icon pending" />
          <div>
            <h3>Bekleyen Başvuru</h3>
            <p className="metric-value">{loading ? '...' : pendingApps}</p>
          </div>
        </div>
        <div className="metric-card">
          <FiFileText className="metric-icon completed" />
          <div>
            <h3>Yüklenen Evrak</h3>
            <p className="metric-value">{loading ? '...' : (reports + logbooks)}</p>
          </div>
        </div>
      </div>

      <div className="success-rates-card">
        <h2>Başarı Oranları</h2>
        <p className="subtitle">Staj başvurusu ve tamamlanma oranları</p>
        <div className="progress-bars">
          <div className="progress-item">
            <div className="progress-header">
              <span>Aktif Staj Oranı</span>
              <span>% 51</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill green" style={{ width: '51%' }}></div>
            </div>
          </div>
          <div className="progress-item">
            <div className="progress-header">
              <span>Tamamlanma Oranı</span>
              <span>% 74</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill blue" style={{ width: '74%' }}></div>
            </div>
          </div>
          <div className="progress-item">
            <div className="progress-header">
              <span>Bekleyen Başvuru Oranı</span>
              <span>% 18</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill orange" style={{ width: '18%' }}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="overview-card">
        <h2>Genel Bakış</h2>
        <p className="subtitle">Staj Süreci Tamamlayıcı</p>
        <div className="overview-grid">
          <div className="overview-item">
            <span className="overview-label">Toplam Öğrenci</span>
            <span className="overview-value">{loading ? '...' : totalStudents}</span>
          </div>
          <div className="overview-item">
            <span className="overview-label">Aktif Stajlar</span>
            <span className="overview-value">{loading ? '...' : approvedApps}</span>
          </div>
          <div className="overview-item">
            <span className="overview-label">Bekleyen</span>
            <span className="overview-value">{loading ? '...' : pendingApps}</span>
          </div>
          <div className="overview-item">
            <span className="overview-label">Tamamlanan</span>
            <span className="overview-value">{loading ? '...' : totalApps}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdvisorStatistics

