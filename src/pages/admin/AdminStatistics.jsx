import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiUsers, FiBook, FiUser, FiBriefcase, FiCheckCircle, FiTrendingUp, FiClock } from 'react-icons/fi'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, LineChart, Line, AreaChart, Area } from 'recharts'
import api from '../../utils/api'
import './AdminStatistics.css'

function AdminStatistics() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [trend6, setTrend6] = useState([])
  const [trend12, setTrend12] = useState([])
  const [departments, setDepartments] = useState([])
  const location = useLocation()

  const monthsTr = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
  const monthLabel = (yyyyMm) => {
    if (!yyyyMm || typeof yyyyMm !== 'string') return ''
    const [, m] = yyyyMm.split('-')
    const idx = parseInt(m, 10) - 1
    return monthsTr[idx] || yyyyMm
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
        onaylanan: Number(r.approved || 0),
        bekleyen: Number(r.pending || 0),
        tamamlanan: Number(r.completed || 0)
      }
    })
  }

  const trend6Series = useMemo(() => buildSeries(6, trend6), [trend6])
  const trend12Series = useMemo(() => buildSeries(12, trend12), [trend12])

  const loadAdminStats = async () => {
    setLoading(true)
    const results = await Promise.allSettled([
      api.getStatistics(),
      api.getApplicationTrend(6),
      api.getApplicationTrend(12),
      api.getDepartmentStats(10)
    ])

    const [sRes, t6Res, t12Res, deptRes] = results

    if (sRes.status === 'fulfilled') {
      setStats(sRes.value)
    } else {
      console.error('Error loading admin statistics (stats):', sRes.reason)
      setStats(null)
    }

    if (t6Res.status === 'fulfilled') {
      setTrend6(Array.isArray(t6Res.value) ? t6Res.value : [])
    } else {
      console.error('Error loading admin statistics (trend6):', t6Res.reason)
      setTrend6([])
    }

    if (t12Res.status === 'fulfilled') {
      setTrend12(Array.isArray(t12Res.value) ? t12Res.value : [])
    } else {
      console.error('Error loading admin statistics (trend12):', t12Res.reason)
      setTrend12([])
    }

    if (deptRes.status === 'fulfilled') {
      setDepartments(Array.isArray(deptRes.value) ? deptRes.value : [])
    } else {
      // Do NOT fail the entire page if department stats endpoint is unavailable
      console.error('Error loading admin statistics (departments):', deptRes.reason)
      setDepartments([])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadAdminStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (location.pathname === '/admin/statistics') {
      loadAdminStats()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  useEffect(() => {
    let focusTimeoutId = null
    const handleFocus = () => {
      clearTimeout(focusTimeoutId)
      focusTimeoutId = setTimeout(() => loadAdminStats(), 800)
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

  const userPieData = useMemo(() => ([
    { name: 'Öğrenciler', value: Number(users.students || 0), color: '#fbbf24' },
    { name: 'Danışmanlar', value: Number(users.advisors || 0), color: '#ec4899' },
    { name: 'Firmalar', value: Number(users.companies || 0), color: '#10b981' },
    { name: 'Admin', value: Number(users.admins || 0), color: '#8b5cf6' }
  ]), [users])

  const internshipPieData = useMemo(() => ([
    { name: 'Aktif Stajlar', value: Number(apps.approved || 0), color: '#10b981' },
    { name: 'Tamamlanan', value: Number(apps.completed || 0), color: '#3b82f6' },
    { name: 'Bekleyen', value: Number(apps.pending || 0), color: '#f97316' },
    { name: 'Reddedilen', value: Number(apps.rejected || 0), color: '#ef4444' }
  ]), [apps])

  return (
    <div className="admin-statistics">
      <div className="page-header">
        <h1>Sistem İstatistikleri</h1>
        <p>Tüm sistem istatistikleri ve raporlar</p>
      </div>

      <div className="user-stats-section">
        <h2>Kullanıcı İstatistikleri</h2>
        <p className="subtitle">Sistemdeki kullanıcı dağılımı</p>
        <div className="stats-cards-grid">
          <div className="stat-card purple">
            <FiUsers className="stat-icon" />
            <div>
              <p className="stat-label">Toplam Kullanıcı</p>
              <p className="stat-value">{loading ? '...' : (users.total ?? 0)}</p>
            </div>
          </div>
          <div className="stat-card yellow">
            <FiBook className="stat-icon" />
            <div>
              <p className="stat-label">Öğrenciler</p>
              <p className="stat-value">{loading ? '...' : (users.students ?? 0)}</p>
            </div>
          </div>
          <div className="stat-card pink">
            <FiUser className="stat-icon" />
            <div>
              <p className="stat-label">Danışmanlar</p>
              <p className="stat-value">{loading ? '...' : (users.advisors ?? 0)}</p>
            </div>
          </div>
          <div className="stat-card green">
            <FiBriefcase className="stat-icon" />
            <div>
              <p className="stat-label">Firmalar</p>
              <p className="stat-value">{loading ? '...' : (users.companies ?? 0)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="internship-stats-section">
        <h2>Staj İstatistikleri</h2>
        <p className="subtitle">Staj başvuruları ve tamamlanma oranları</p>
        <div className="stats-cards-grid">
          <div className="stat-card green">
            <FiCheckCircle className="stat-icon" />
            <div>
              <p className="stat-label">Aktif Stajlar</p>
              <p className="stat-value">{loading ? '...' : (apps.approved ?? 0)}</p>
            </div>
          </div>
          <div className="stat-card blue">
            <FiTrendingUp className="stat-icon" />
            <div>
              <p className="stat-label">Tamamlanan</p>
              <p className="stat-value">{loading ? '...' : (apps.completed ?? 0)}</p>
            </div>
          </div>
          <div className="stat-card orange">
            <FiClock className="stat-icon" />
            <div>
              <p className="stat-label">Bekleyen Başvurular</p>
              <p className="stat-value">{loading ? '...' : (apps.pending ?? 0)}</p>
            </div>
          </div>
          <div className="stat-card purple">
            <FiTrendingUp className="stat-icon" />
            <div>
              <p className="stat-label">Onay Oranı</p>
              <p className="stat-value">{loading ? '...' : `${apps.approvalRate ?? 0}%`}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Kullanıcı Dağılımı</h2>
          <p className="subtitle">Rol bazında kullanıcı yüzdeleri</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={userPieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {userPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Staj Durumu Dağılımı</h2>
          <p className="subtitle">Staj süreç yüzdeleri</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={internshipPieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {internshipPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Aylık Başvuru Trendi</h2>
          <p className="subtitle">Son 6 ayın başvuru sayıları</p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart
              data={trend6Series}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="başvurular" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="onaylanan" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Bölüm Bazında Başvurular</h2>
          <p className="subtitle">En çok başvuru yapan bölümler</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={(departments || []).map(d => ({ bölüm: d.department, başvurular: d.count }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="bölüm" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="başvurular" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card full-width">
        <h2>Yıllık Staj İstatistikleri</h2>
        <p className="subtitle">2024 yılı staj takibi</p>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart
            data={trend12Series.map(r => ({ month: r.month, aktif: r.onaylanan, tamamlanan: r.tamamlanan, bekleyen: r.bekleyen }))}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="aktif" stroke="#10b981" strokeWidth={2} />
            <Line type="monotone" dataKey="tamamlanan" stroke="#3b82f6" strokeWidth={2} />
            <Line type="monotone" dataKey="bekleyen" stroke="#f97316" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default AdminStatistics

