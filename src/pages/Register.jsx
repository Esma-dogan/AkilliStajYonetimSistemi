import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import './Register.css'

function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'student',
    // Student fields
    studentId: '',
    department: '',
    // Company fields
    companyName: '',
    companyNumber: '',
    companyAddress: '',
    // Advisor fields
    title: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
    
    if (error) setError('')
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'İsim gereklidir'
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Soyisim gereklidir'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-posta gereklidir'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz'
    }

    if (!formData.password) {
      newErrors.password = 'Şifre gereklidir'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Şifre en az 6 karakter olmalıdır'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Şifreler eşleşmiyor'
    }

    if (formData.role === 'student' && !formData.studentId.trim()) {
      newErrors.studentId = 'Öğrenci numarası gereklidir'
    }

    if (formData.role === 'company') {
      if (!formData.companyName.trim()) {
        newErrors.companyName = 'Firma adı gereklidir'
      }
      if (!formData.companyNumber.trim()) {
        newErrors.companyNumber = 'Firma numarası gereklidir'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // Prepare data for API
      const registerData = {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        password: formData.password,
        phone: formData.phone || null,
        role: formData.role
      }

      // Add role-specific fields
      if (formData.role === 'student') {
        registerData.studentId = formData.studentId
        registerData.department = formData.department || null
      } else if (formData.role === 'company') {
        registerData.companyName = formData.companyName
        registerData.companyAddress = formData.companyAddress || null
        // Store company number in companyAddress field or description for now
        // Note: Backend may need companyNumber field added separately
        if (formData.companyNumber) {
          registerData.companyAddress = (registerData.companyAddress || '') + 
            (registerData.companyAddress ? '\n' : '') + 
            `Firma No: ${formData.companyNumber}`
        }
      } else if (formData.role === 'advisor') {
        registerData.title = formData.title || null
      }

      const response = await api.register(registerData)

      // Store tokens and user data
      localStorage.setItem('token', response.accessToken)
      localStorage.setItem('user', JSON.stringify(response.user))
      localStorage.setItem('role', response.user.role)

      alert('Kayıt başarıyla tamamlandı! Giriş sayfasına yönlendiriliyorsunuz...')
      
      // Navigate to login or dashboard based on approval status
      if (response.user.isApproved) {
        navigate('/dashboard')
      } else {
        alert('Hesabınız admin onayı bekliyor. Onaylandıktan sonra giriş yapabilirsiniz.')
        navigate('/login')
      }
    } catch (err) {
      setError(err.message || 'Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyin.')
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <div className="register-left">
        <div className="register-left-content">
          <h1>Akıllı Staj Yönetim Sistemi</h1>
          <p>
            Staj sürecinizi kolayca yönetin. Öğrenciler, danışmanlar ve firmalar için tek platform.
          </p>
          <div className="features">
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Hızlı ve kolay kayıt süreci</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>Güvenli ve güvenilir platform</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">✓</div>
              <span>7/24 destek</span>
            </div>
          </div>
        </div>
      </div>
      <div className="register-right">
        <div className="register-card">
          <h2>Kayıt Ol</h2>
          <p>Yeni hesap oluşturun</p>
          
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>İsim *</label>
                <input
                  type="text"
                  name="firstName"
                  placeholder="İsminiz"
                  value={formData.firstName}
                  onChange={handleChange}
                  className={errors.firstName ? 'error' : ''}
                />
                {errors.firstName && <span className="error-message">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label>Soyisim *</label>
                <input
                  type="text"
                  name="lastName"
                  placeholder="Soyisminiz"
                  value={formData.lastName}
                  onChange={handleChange}
                  className={errors.lastName ? 'error' : ''}
                />
                {errors.lastName && <span className="error-message">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>E-posta *</label>
              <input
                type="email"
                name="email"
                placeholder="ornek@email.com"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Şifre *</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? 'error' : ''}
                />
                {errors.password && <span className="error-message">{errors.password}</span>}
              </div>
              <div className="form-group">
                <label>Şifre Tekrar *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={errors.confirmPassword ? 'error' : ''}
                />
                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Telefon</label>
              <input
                type="tel"
                name="phone"
                placeholder="05XX XXX XX XX"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Kullanıcı Rolü *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="role-select"
              >
                <option value="student">Öğrenci</option>
                <option value="advisor">Danışman</option>
                <option value="company">Firma</option>
              </select>
            </div>

            {/* Student Fields */}
            {formData.role === 'student' && (
              <>
                <div className="form-group">
                  <label>Öğrenci Numarası *</label>
                  <input
                    type="text"
                    name="studentId"
                    placeholder="Örn: 2021001234"
                    value={formData.studentId}
                    onChange={handleChange}
                    className={errors.studentId ? 'error' : ''}
                  />
                  {errors.studentId && <span className="error-message">{errors.studentId}</span>}
                </div>
                <div className="form-group">
                  <label>Bölüm</label>
                  <input
                    type="text"
                    name="department"
                    placeholder="Örn: Bilgisayar Mühendisliği"
                    value={formData.department}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            {/* Company Fields */}
            {formData.role === 'company' && (
              <>
                <div className="form-group">
                  <label>Firma Adı *</label>
                  <input
                    type="text"
                    name="companyName"
                    placeholder="Firma adınız"
                    value={formData.companyName}
                    onChange={handleChange}
                    className={errors.companyName ? 'error' : ''}
                  />
                  {errors.companyName && <span className="error-message">{errors.companyName}</span>}
                </div>
                <div className="form-group">
                  <label>Firma Numarası *</label>
                  <input
                    type="text"
                    name="companyNumber"
                    placeholder="Firma numaranız"
                    value={formData.companyNumber}
                    onChange={handleChange}
                    className={errors.companyNumber ? 'error' : ''}
                  />
                  {errors.companyNumber && <span className="error-message">{errors.companyNumber}</span>}
                </div>
                <div className="form-group">
                  <label>Firma Adresi</label>
                  <textarea
                    name="companyAddress"
                    placeholder="Firma adresiniz"
                    value={formData.companyAddress}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>
              </>
            )}

            {/* Advisor Fields */}
            {formData.role === 'advisor' && (
              <div className="form-group">
                <label>Ünvan</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Örn: Prof. Dr., Doç. Dr., Dr. Öğr. Üyesi"
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>
            )}

            {error && (
              <div className="error-box">
                {error}
              </div>
            )}

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? 'Kayıt yapılıyor...' : 'Kayıt Ol'}
            </button>
          </form>

          <div className="login-link">
            <p>Zaten hesabınız var mı? <Link to="/login">Giriş Yap</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register

