import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSend } from 'react-icons/fi'
import LoadingButton from '../components/LoadingButton'
import FormInput from '../components/FormInput'
import FormTextarea from '../components/FormTextarea'
import { validationRules, validateForm } from '../utils/validation'
import api from '../utils/api'
import './CreateApplication.css'

function CreateApplication() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    companyName: '',
    position: '',
    startDate: '',
    endDate: '',
    description: ''
  })
  const [companies, setCompanies] = useState([])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [loadingCompanies, setLoadingCompanies] = useState(false)
  const [documents, setDocuments] = useState([])
  const [loadingDocuments, setLoadingDocuments] = useState(false)

  // Track if companies have been loaded to prevent multiple calls
  const companiesLoadedRef = useRef(false)

  useEffect(() => {
    // Load companies for dropdown (optional) - only once
    if (!companiesLoadedRef.current) {
      companiesLoadedRef.current = true
      loadCompanies()
    }
    // Load user's uploaded documents
    loadDocuments()
  }, [])

  const loadCompanies = async () => {
    try {
      setLoadingCompanies(true)
      const data = await api.getUsersByRole('company')
      setCompanies(data)
    } catch (error) {
      // Silently fail - company list is optional, student may not have permission
      // This is fine, user can still manually type company name
      // Only log in development
      // Silently fail - company list is optional
      if (process.env.NODE_ENV === 'development') {
        console.log('Company list not available (optional feature):', error.message)
      }
      setCompanies([])
    } finally {
      setLoadingCompanies(false)
    }
  }

  const loadDocuments = async () => {
    try {
      setLoadingDocuments(true)
      const data = await api.getDocuments()
      // Handle both array and object response
      let docsList = []
      if (Array.isArray(data)) {
        docsList = data
      } else if (data && typeof data === 'object') {
        if (Array.isArray(data.data)) {
          docsList = data.data
        } else if (data.success && Array.isArray(data.data)) {
          docsList = data.data
        }
      }
      setDocuments(docsList)
    } catch (error) {
      // Silently handle error - documents are optional for this page
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading documents:', error)
      }
      setDocuments([])
    } finally {
      setLoadingDocuments(false)
    }
  }

  const handleCompanySelect = (e) => {
    const selectedCompanyId = e.target.value
    if (selectedCompanyId) {
      const selectedCompany = companies.find(c => c.id === parseInt(selectedCompanyId))
      if (selectedCompany) {
        setFormData(prev => ({
          ...prev,
          companyName: selectedCompany.companyName || selectedCompany.name
        }))
      }
    }
  }

  // Use useMemo to prevent formSchema from being recreated on every render
  // This ensures dateRange validation uses the current startDate value
  const formSchema = useMemo(() => ({
    companyName: {
      required: true,
      validate: [
        validationRules.minLength(2),
        validationRules.maxLength(100)
      ]
    },
    position: {
      required: true,
      validate: [
        validationRules.minLength(3),
        validationRules.maxLength(100)
      ]
    },
    startDate: {
      required: true,
      validate: [validationRules.date, validationRules.futureDate]
    },
    endDate: {
      required: true,
      validate: [
        validationRules.date,
        validationRules.dateRange(formData.startDate)
      ]
    },
    description: {
      required: false,
      validate: [validationRules.maxLength(500)]
    }
  }), [formData.startDate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate form
    const validation = validateForm(formData, formSchema)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setSubmitting(true)
    
    try {
      // Find company by name if exists (optional)
      let companyId = null
      if (formData.companyName && companies.length > 0) {
        const company = companies.find(c => 
          (c.companyName || c.name).toLowerCase() === formData.companyName.toLowerCase()
        )
        if (company) {
          companyId = company.id
        }
      }

      // Format dates properly (YYYY-MM-DD)
      const formatDate = (dateString) => {
        if (!dateString) return null
        // If date is in DD.MM.YYYY format, convert it
        if (dateString.includes('.')) {
          const [day, month, year] = dateString.split('.')
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
        }
        // If already in YYYY-MM-DD format, return as is
        return dateString
      }

      const applicationData = {
        companyName: formData.companyName.trim(),
        position: formData.position.trim(),
        startDate: formatDate(formData.startDate),
        endDate: formatDate(formData.endDate),
        description: (formData.description || '').trim()
      }
      
      // Add companyId if found (optional)
      if (companyId) {
        applicationData.companyId = companyId
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Sending application data:', applicationData)
      }
      
      const response = await api.createApplication(applicationData)
      if (process.env.NODE_ENV === 'development') {
        console.log('Application created successfully:', response)
      }
      
      alert('Başvuru başarıyla gönderildi!')
      
      // Reset form
      setFormData({
        companyName: '',
        position: '',
        startDate: '',
        endDate: '',
        description: ''
      })
      setErrors({})
      
      // Small delay to ensure backend processed the request
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // Navigate to applications list
      navigate('/my-applications')
    } catch (error) {
      console.error('Error creating application:', error)
      
      // More specific error handling
      let errorMessage = 'Başvuru oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.'
      
      if (error.message) {
        if (error.message.includes('Validation error') || error.message.includes('validation')) {
          errorMessage = 'Form doğrulama hatası. Lütfen tüm alanları doğru şekilde doldurun.'
        } else if (error.message.includes('endDate') || error.message.includes('end date')) {
          errorMessage = 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır.'
        } else if (error.message.includes('Backend sunucusuna')) {
          errorMessage = 'Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.'
        } else if (error.message.includes('401') || error.message.includes('unauthorized')) {
          errorMessage = 'Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.'
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
        } else {
          errorMessage = error.message
        }
      }
      
      alert(`${errorMessage}\n\nDetay: ${error.message || 'Bilinmeyen hata'}`)
      setErrors({ submit: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="create-application-page">
      <div className="page-header">
        <div>
          <h1>Yeni Staj Başvurusu</h1>
          <p>Staj başvurunuzu</p>
        </div>
      </div>

      <div className="application-form-card">
        <div className="form-header">
          <h2>Başvuru Formu</h2>
          <p>Tüm alanları eksiksiz doldurun</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-column">
              {companies.length > 0 && (
                <div className="form-group">
                  <label>Firma Seçin (Opsiyonel)</label>
                  {loadingCompanies ? (
                    <p>Firmalar yükleniyor...</p>
                  ) : (
                    <select
                      name="companySelect"
                      onChange={handleCompanySelect}
                      className="form-select"
                      defaultValue=""
                    >
                      <option value="">Firma seçin veya aşağıya yazın...</option>
                      {companies.map(company => (
                        <option key={company.id} value={company.id}>
                          {company.companyName || company.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <p style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.5rem' }}>
                    Listeden seçebilir veya aşağıya manuel yazabilirsiniz
                  </p>
                </div>
              )}
              
              <FormInput
                label="Firma Adı"
                name="companyName"
                type="text"
                placeholder="Örn: TechCorp A.Ş."
                value={formData.companyName}
                onChange={handleChange}
                required
                error={errors.companyName}
                validationRules={formSchema.companyName.validate}
                autoComplete="off"
              />

              <FormInput
                label="Başlangıç Tarihi"
                name="startDate"
                type="date"
                value={formData.startDate}
                onChange={handleChange}
                required
                error={errors.startDate}
                validationRules={formSchema.startDate.validate}
              />

              <FormTextarea
                label="Açıklama"
                name="description"
                rows={6}
                placeholder="Staj başvurunuz hakkında ek bilgiler"
                value={formData.description}
                onChange={handleChange}
                error={errors.description}
                validationRules={formSchema.description.validate}
              />
            </div>

            <div className="form-column">
              <FormInput
                label="Pozisyon"
                name="position"
                type="text"
                placeholder="Örn: Yazılım Geliştirme Stajyeri"
                value={formData.position}
                onChange={handleChange}
                required
                error={errors.position}
                validationRules={formSchema.position.validate}
              />

              <FormInput
                label="Bitiş Tarihi"
                name="endDate"
                type="date"
                value={formData.endDate}
                onChange={handleChange}
                required
                error={errors.endDate}
                validationRules={[
                  ...formSchema.endDate.validate,
                  validationRules.dateRange(formData.startDate)
                ]}
              />
            </div>
          </div>

          <div className="form-actions">
            <LoadingButton
              type="submit"
              variant="primary"
              size="large"
              loading={submitting}
            >
              <FiSend className="button-icon" />
              Başvuruyu Gönder
            </LoadingButton>
            <button 
              type="button" 
              className="cancel-button"
              disabled={submitting}
            >
              İptal
            </button>
          </div>
        </form>
      </div>

      {/* Uploaded Documents Section */}
      <div className="uploaded-documents-section">
        <div className="section-header">
          <h2>Yüklenmiş Evraklarınız</h2>
          <p>Başvuru yapmak için yüklediğiniz evraklar</p>
        </div>
        {loadingDocuments ? (
          <div className="loading-state">
            <p>Evraklar yükleniyor...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <p>Henüz evrak yüklenmemiş. Evrak yüklemek için "Evrak Yükle" sayfasını kullanın.</p>
          </div>
        ) : (
          <div className="documents-grid">
            {documents.map((doc) => (
              <div key={doc.id} className="document-card">
                <div className="doc-icon">
                  {doc.type === 'cv' ? '📄' : doc.type === 'report' ? '📋' : doc.type === 'internship_logbook' ? '📔' : '📎'}
                </div>
                <div className="doc-info">
                  <h4>{doc.originalName || doc.name || 'Dosya'}</h4>
                  <p className="doc-type">
                    {doc.type === 'cv' ? 'Özgeçmiş' : 
                     doc.type === 'report' ? 'Rapor' : 
                     doc.type === 'internship_logbook' ? 'Staj Defteri' : 
                     'Dosya'}
                  </p>
                  <p className="doc-size">{doc.size ? ((doc.size / 1024).toFixed(1) + ' KB') : 'Bilinmiyor'}</p>
                  <p className="doc-date">
                    {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('tr-TR') : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CreateApplication

