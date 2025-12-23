import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import './Login.css'

function Login({ onLogin }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // API login
      const response = await api.login(email, password)
      
      // Debug: Log response to see what we're getting
      console.log('Login response:', response)
      
      // Check if response has the expected structure
      if (!response || !response.accessToken || !response.user) {
        throw new Error('Geçersiz yanıt formatı. Lütfen tekrar deneyin.')
      }
      
      // Store tokens and user data
      localStorage.setItem('token', response.accessToken)
      localStorage.setItem('user', JSON.stringify(response.user))
      localStorage.setItem('role', response.user.role)
      
      // Update app state
      onLogin(response.user.role)
      
      // Navigate to appropriate dashboard
      const targetRoute = (() => {
        switch(response.user.role) {
          case 'admin':
            return '/admin/dashboard'
          case 'advisor':
            return '/advisor/dashboard'
          case 'company':
            return '/company/dashboard'
          default:
            return '/dashboard'
        }
      })()
      
      // Navigate immediately
      navigate(targetRoute)
      
      // Reset loading state
      setLoading(false)
    } catch (err) {
      console.error('Login error:', err)
      setError(err.message || 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.')
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-left-content">
          <h1>Akıllı Staj Yönetim Sistemi</h1>
          <p>
            Staj sürecinizi kolayca yönetin. öğrenciler, danışmanlar ve firmalar için tek platform.
          </p>
          <div className="features">
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Hızlı ve kolay başvuru süreci</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Anlık Bildirimler ve takip</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Güvenli e-imza sistemi</span>
            </div>
          </div>
        </div>
        <div className="login-visual">
          <div className="visual-icon">
            <svg width="300" height="300" viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Ana belge/rapor ikonu */}
              <rect x="80" y="60" width="140" height="180" rx="8" fill="rgba(255, 255, 255, 0.15)" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2"/>
              <rect x="90" y="80" width="120" height="8" rx="4" fill="rgba(255, 255, 255, 0.6)"/>
              <rect x="90" y="100" width="100" height="8" rx="4" fill="rgba(255, 255, 255, 0.5)"/>
              <rect x="90" y="120" width="110" height="8" rx="4" fill="rgba(255, 255, 255, 0.5)"/>
              <rect x="90" y="140" width="90" height="8" rx="4" fill="rgba(255, 255, 255, 0.4)"/>
              
              {/* İmza alanı */}
              <rect x="90" y="200" width="80" height="30" rx="4" fill="rgba(255, 255, 255, 0.2)" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1" strokeDasharray="4 4"/>
              
              {/* Dekoratif elementler */}
              <circle cx="60" cy="80" r="20" fill="rgba(255, 255, 255, 0.1)"/>
              <circle cx="240" cy="220" r="25" fill="rgba(255, 255, 255, 0.08)"/>
              <path d="M50 150 Q100 130 150 150 T250 150" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="2" fill="none"/>
              
              {/* Onay işareti */}
              <circle cx="200" cy="100" r="15" fill="rgba(255, 255, 255, 0.2)"/>
              <path d="M195 100 L198 103 L205 96" stroke="rgba(255, 255, 255, 0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-card">
          <h2>Giriş Yap</h2>
          <p>İşlemlere giriş yapın</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>E-posta</label>
              <input
                type="email"
                placeholder="örnek@staj.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Şifre</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.875rem' }}>
                {error}
              </div>
            )}
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>
          <div className="register-link">
            <p>Hesabınız yok mu? <Link to="/register">Kayıt Ol</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
