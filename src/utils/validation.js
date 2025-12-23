// Validation rules
export const validationRules = {
  email: {
    test: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: 'Geçerli bir e-posta adresi giriniz'
  },
  phone: {
    test: (value) => /^[0-9]{10,11}$/.test(value.replace(/\s/g, '')),
    message: 'Geçerli bir telefon numarası giriniz (10-11 haneli)'
  },
  studentId: {
    test: (value) => /^[0-9]{8,10}$/.test(value),
    message: 'Geçerli bir öğrenci numarası giriniz (8-10 haneli)'
  },
  minLength: (min) => ({
    test: (value) => value.length >= min,
    message: `En az ${min} karakter olmalıdır`
  }),
  maxLength: (max) => ({
    test: (value) => value.length <= max,
    message: `En fazla ${max} karakter olabilir`
  }),
  date: {
    test: (value) => {
      const date = new Date(value)
      return !isNaN(date.getTime())
    },
    message: 'Geçerli bir tarih seçiniz'
  },
  futureDate: {
    test: (value) => {
      const date = new Date(value)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return date >= today
    },
    message: 'Gelecek bir tarih seçiniz'
  },
  dateRange: (startDate) => ({
    test: (value) => {
      if (!startDate) return true
      const start = new Date(startDate)
      const end = new Date(value)
      return end > start
    },
    message: 'Bitiş tarihi başlangıç tarihinden sonra olmalıdır'
  })
}

// Form validation helper
export const validateForm = (formData, schema) => {
  const errors = {}

  for (const field in schema) {
    const rules = schema[field]
    const value = formData[field]

    // Required check
    if (rules.required && !value?.trim()) {
      errors[field] = `${field} alanı zorunludur`
      continue
    }

    // Skip other validations if field is empty and not required
    if (!value?.trim() && !rules.required) {
      continue
    }

    // Run validation rules
    if (rules.validate) {
      for (const rule of rules.validate) {
        if (rule.test && !rule.test(value)) {
          errors[field] = rule.message
          break
        }
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}


