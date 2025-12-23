import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiEdit2, FiSave, FiX } from 'react-icons/fi'
import FormInput from '../components/FormInput'
import LoadingButton from '../components/LoadingButton'
import { validationRules, validateForm } from '../utils/validation'
import api from '../utils/api'
import './Profile.css'

function Profile() {
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    studentId: '',
    department: '',
    phone: '',
    advisorId: '',
    advisorName: '',
    companyName: '',
    title: ''
  })
  const [originalData, setOriginalData] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [advisors, setAdvisors] = useState([])
  const [loadingAdvisors, setLoadingAdvisors] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  useEffect(() => {
    // Load advisors list for student (dropdown)
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (user.role === 'student') {
      loadAdvisors()
    }
  }, [])

  const loadAdvisors = async () => {
    try {
      setLoadingAdvisors(true)
      const data = await api.getUsersByRole('advisor')
      setAdvisors(Array.isArray(data) ? data : (data?.data || []))
    } catch (error) {
      // Optional feature; student can still save profile without advisor
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading advisors:', error)
      }
      setAdvisors([])
    } finally {
      setLoadingAdvisors(false)
    }
  }

  const loadProfile = async () => {
    try {
      setLoading(true)
      const response = await api.getMe()
      const user = response.user
      
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        studentId: user.studentId || '',
        department: user.department || '',
        phone: user.phone || '',
        advisorId: user.advisorId ? String(user.advisorId) : '',
        advisorName: user.advisorName || '',
        companyName: user.companyName || '',
        title: user.title || ''
      })
      
      setOriginalData({
        name: user.name || '',
        email: user.email || '',
        studentId: user.studentId || '',
        department: user.department || '',
        phone: user.phone || '',
        advisorId: user.advisorId ? String(user.advisorId) : '',
        advisorName: user.advisorName || '',
        companyName: user.companyName || '',
        title: user.title || ''
      })
    } catch (error) {
      console.error('Error loading profile:', error)
      // Fallback to localStorage if API fails
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      if (user.name) {
        setProfileData(prev => ({
          ...prev,
          name: user.name,
          email: user.email || prev.email
        }))
      }
    } finally {
      setLoading(false)
    }
  }

  const formSchema = {
    name: {
      required: true,
      validate: [
        validationRules.minLength(2),
        validationRules.maxLength(50)
      ]
    },
    email: {
      required: true,
      validate: [validationRules.email]
    },
    phone: {
      required: false,
      validate: [validationRules.phone]
    },
    department: {
      required: false,
      validate: [validationRules.maxLength(100)]
    },
    studentId: {
      required: false,
      validate: [validationRules.maxLength(50)]
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSave = async () => {
    // Validate form
    const validation = validateForm(profileData, formSchema)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setSaving(true)
    
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      
      // Helper function to convert empty strings to null
      const toNull = (value) => (value && value.trim() !== '') ? value.trim() : null
      
      const updateData = {
        name: profileData.name?.trim() || '',
        phone: toNull(profileData.phone),
        department: toNull(profileData.department)
      }
      
      // Add student-specific fields
      if (user.role === 'student') {
        updateData.studentId = toNull(profileData.studentId)
        // Persist advisor assignment (optional)
        updateData.advisorId = profileData.advisorId ? parseInt(profileData.advisorId, 10) : null
      }
      
      // Add role-specific fields
      if (user.role === 'company') {
        updateData.companyName = toNull(profileData.companyName)
      }
      if (user.role === 'advisor') {
        updateData.title = toNull(profileData.title)
      }
      
      await api.updateProfile(updateData)
      
      // Update localStorage
      const updatedUser = { ...user, ...updateData }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      
      // Reload profile data
      await loadProfile()
      
      alert('Profil bilgileriniz başarıyla güncellendi!')
      setIsEditing(false)
      setErrors({})
    } catch (error) {
      console.error('Error updating profile:', error)
      const errorMessage = error.message || 'Profil güncellenirken bir hata oluştu. Lütfen tekrar deneyin.'
      alert(errorMessage)
      setErrors({ submit: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setProfileData({ ...originalData })
    setIsEditing(false)
    setErrors({})
  }

  const handleAdvisorChange = (e) => {
    const value = e.target.value
    const selected = advisors.find(a => String(a.id) === String(value))
    setProfileData(prev => ({
      ...prev,
      advisorId: value,
      advisorName: selected?.name || ''
    }))
  }

  if (loading) {
    return <div className="profile-page"><p>Yükleniyor...</p></div>
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h1>Profilim</h1>
          <p>Kişisel bilgileriniz görünür ve saklanır</p>
        </div>
        {!isEditing ? (
          <button className="edit-button" onClick={() => setIsEditing(true)}>
            <FiEdit2 className="button-icon" />
            Düzenle
          </button>
        ) : (
          <div className="edit-actions">
            <LoadingButton
              variant="primary"
              size="medium"
              loading={saving}
              onClick={handleSave}
              className="save-button"
            >
              <FiSave className="button-icon" />
              Kaydet
            </LoadingButton>
            <button 
              className="cancel-button" 
              onClick={handleCancel}
              disabled={saving}
            >
              <FiX className="button-icon" />
              İptal
            </button>
          </div>
        )}
      </div>

      <div className="profile-card">
        <div className="profile-header-section">
          <div className="profile-avatar-large">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="12" fill="#8b5cf6"/>
              <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="white"/>
              <path d="M12 14C7.58172 14 4 16.6863 4 20V22H20V20C20 16.6863 16.4183 14 12 14Z" fill="white"/>
            </svg>
          </div>
          <div className="profile-name-section">
            <h2>{profileData.name}</h2>
            <p>{profileData.studentId}</p>
          </div>
        </div>

        <div className="profile-form">
          <div className="form-row">
            <FormInput
              label="Ad Soyad"
              name="name"
              type="text"
              value={profileData.name || ''}
              onChange={handleChange}
              required
              error={errors.name}
              validationRules={formSchema.name.validate}
              readOnly={!isEditing}
              className={isEditing ? 'editable' : ''}
              autoComplete="off"
            />
            <FormInput
              label="E-posta"
              name="email"
              type="email"
              value={profileData.email || ''}
              onChange={handleChange}
              required
              error={errors.email}
              validationRules={formSchema.email.validate}
              readOnly={!isEditing}
              className={isEditing ? 'editable' : ''}
              autoComplete="off"
            />
          </div>

          <div className="form-row">
            <FormInput
              label="Öğrenci No"
              name="studentId"
              type="text"
              value={profileData.studentId || ''}
              onChange={handleChange}
              error={errors.studentId}
              validationRules={formSchema.studentId?.validate}
              readOnly={!isEditing}
              className={isEditing ? 'editable' : ''}
              placeholder="Öğrenci numaranızı girin"
              autoComplete="off"
            />
            <FormInput
              label="Bölüm"
              name="department"
              type="text"
              value={profileData.department || ''}
              onChange={handleChange}
              error={errors.department}
              validationRules={formSchema.department.validate}
              readOnly={!isEditing}
              className={isEditing ? 'editable' : ''}
              placeholder="Bölümünüzü girin"
              autoComplete="off"
            />
          </div>

          <div className="form-row">
            <FormInput
              label="Telefon"
              name="phone"
              type="tel"
              value={profileData.phone || ''}
              onChange={handleChange}
              error={errors.phone}
              validationRules={formSchema.phone.validate}
              readOnly={!isEditing}
              className={isEditing ? 'editable' : ''}
              placeholder="Telefon numaranızı girin"
              autoComplete="off"
            />
            {JSON.parse(localStorage.getItem('user') || '{}')?.role === 'student' ? (
              <div className="form-group">
                <label>Danışman</label>
                {isEditing ? (
                  loadingAdvisors ? (
                    <p>Danışmanlar yükleniyor...</p>
                  ) : (
                    <select
                      name="advisorId"
                      className={`form-select ${isEditing ? 'editable' : ''}`}
                      value={profileData.advisorId || ''}
                      onChange={handleAdvisorChange}
                    >
                      <option value="">Danışman seçin (opsiyonel)</option>
                      {advisors.map(a => (
                        <option key={a.id} value={a.id}>
                          {a.name}{a.title ? ` (${a.title})` : ''}
                        </option>
                      ))}
                    </select>
                  )
                ) : (
                  <FormInput
                    label=""
                    name="advisorName"
                    type="text"
                    value={profileData.advisorName || ''}
                    onChange={() => {}}
                    readOnly
                    className=""
                    placeholder="Danışman seçilmedi"
                    autoComplete="off"
                  />
                )}
              </div>
            ) : (
              <FormInput
                label="Danışman"
                name="advisorName"
                type="text"
                value={profileData.advisorName || ''}
                onChange={handleChange}
                readOnly={!isEditing}
                className={isEditing ? 'editable' : ''}
                placeholder="Danışman adınızı girin"
                autoComplete="off"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
