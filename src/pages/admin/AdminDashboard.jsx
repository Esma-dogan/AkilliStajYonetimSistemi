import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiUsers, FiBook, FiUser, FiBriefcase, FiCheckCircle, FiTrendingUp, FiClock, FiSettings, FiBarChart, FiShield } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import api from '../../utils/api'
import './AdminDashboard.css'

function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const location = useLocation()

  const monthLabel = (yyyyMm) => {
    if (!yyyyMm || typeof yyyyMm !== 'string') return ''
    const [y, m] = yyyyMm.split('-')
    const monthsTr = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
    const idx = parseInt(m, 10) - 1
    return `${monthsTr[idx] || yyyyMm}`
  }

  const buildSeries = (months, rows) => {
    const now = new Date()
    const wanted = []
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      wanted.push(key)
    }
    const map = new Map((rows || []).map(r => [r.month, r]))
    return wanted.map(key => {
      const r = map.get(key) || {}
      return {
        month: monthLabel(key),
        başvurular: Number(r.count || 0),
        onaylanan: Number(r.approved || 0)
      }
    })
  }

  const chartData = useMemo(() => buildSeries(6, trend), [trend])

  const loadAdminDashboard = async () => {
    try {
      setLoading(true)
      const [s, t] = await Promise.all([
        api.getStatistics(),
        api.getApplicationTrend(6)
      ])
      setStats(s)
      setTrend(Array.isArray(t) ? t : [])
    } catch (error) {
      console.error('Error loading admin dashboard:', error)
      setStats(null)
      setTrend([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdminDashboard()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (location.pathname === '/admin/dashboard') {
      loadAdminDashboard()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  useEffect(() => {
    let focusTimeoutId = null
    const handleFocus = () => {
      clearTimeout(focusTimeoutId)
      focusTimeoutId = setTimeout(() => loadAdminDashboard(), 800)
    }
    window.addEventListener('focus', handleFocus)
    return () => {
      clearTimeout(focusTimeoutId)
      window.removeEventListener('focus', handleFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const users = stats?.users || {}
  const apps = stats?.applications || {}

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Yönetici Dashboard</h1>
        <p>Sistem genel durumu ve istatistikler</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon users">
            <FiUsers />
          </div>
          <div className="metric-content">
            <h3>Toplam Kullanıcı</h3>
            <p className="metric-value">{loading ? '...' : (users.total ?? 0)}</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon students">
            <FiBook />
          </div>
          <div className="metric-content">
            <h3>Öğrenciler</h3>
            <p className="metric-value">{loading ? '...' : (users.students ?? 0)}</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon advisors">
            <FiUser />
          </div>
          <div className="metric-content">
            <h3>Danışmanlar</h3>
            <p className="metric-value">{loading ? '...' : (users.advisors ?? 0)}</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon companies">
            <FiBriefcase />
          </div>
          <div className="metric-content">
            <h3>Firmalar</h3>
            <p className="metric-value">{loading ? '...' : (users.companies ?? 0)}</p>
          </div>
        </div>
      </div>

      <div className="internship-stats-card">
        <h2>Staj İstatistikleri</h2>
        <p className="subtitle">Staj süreçleri hakkında genel bilgiler</p>
        <div className="stats-grid">
          <div className="stat-item">
            <FiCheckCircle className="stat-icon active" />
            <div>
              <p className="stat-label">Aktif Stajlar</p>
              <p className="stat-value">{loading ? '...' : (apps.approved ?? 0)}</p>
            </div>
          </div>
          <div className="stat-item">
            <FiTrendingUp className="stat-icon completed" />
            <div>
              <p className="stat-label">Tamamlanan</p>
              <p className="stat-value">{loading ? '...' : (apps.completed ?? 0)}</p>
            </div>
          </div>
          <div className="stat-item">
            <FiClock className="stat-icon pending" />
            <div>
              <p className="stat-label">Bekleyen Başvurular</p>
              <p className="stat-value">{loading ? '...' : (apps.pending ?? 0)}</p>
            </div>
          </div>
          <div className="stat-item">
            <FiTrendingUp className="stat-icon rate" />
            <div>
              <p className="stat-label">Onay Oranı</p>
              <p className="stat-value">{loading ? '...' : `${apps.approvalRate ?? 0}%`}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="chart-card">
        <h2>Son 6 Ay Başvuru Trendi</h2>
        <p className="subtitle">Aylık başvuru ve onay sayıları</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={chartData}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="başvurular" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            <Bar dataKey="onaylanan" fill="#10b981" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="quick-actions-grid">
        <Link to="/admin/users" className="action-card">
          <FiUsers className="action-icon" />
          <div>
            <h3>Kullanıcı Yönetimi</h3>
            <p>Kullanıcıları yönetin</p>
          </div>
        </Link>
        <Link to="/admin/roles" className="action-card">
          <FiShield className="action-icon" />
          <div>
            <h3>Rol Yönetimi</h3>
            <p>Rolleri düzenleyin</p>
          </div>
        </Link>
        <Link to="/admin/statistics" className="action-card">
          <FiBarChart className="action-icon" />
          <div>
            <h3>İstatistikler</h3>
            <p>Detaylı raporlar</p>
          </div>
        </Link>
        <Link to="/admin/settings" className="action-card">
          <FiSettings className="action-icon" />
          <div>
            <h3>Sistem Ayarları</h3>
            <p>Ayarları yapılandırın</p>
          </div>
        </Link>
      </div>
    </div>
  )
}

export default AdminDashboard

