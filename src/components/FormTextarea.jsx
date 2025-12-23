import { useState } from 'react'
import './FormInput.css'

function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  validationRules = [],
  rows = 4,
  ...props
}) {
  const [touched, setTouched] = useState(false)
  const [localError, setLocalError] = useState('')

  const validate = (val) => {
    if (required && (!val || !val.trim())) {
      return `${label || name} alanı zorunludur`
    }

    if (!val) return ''

    for (const rule of validationRules) {
      if (rule.test && !rule.test(val)) {
        return rule.message
      }
    }

    return ''
  }

  const handleBlur = () => {
    setTouched(true)
    const errorMsg = validate(value)
    setLocalError(errorMsg)
  }

  const handleChange = (e) => {
    const newValue = e.target.value
    onChange(e)
    
    if (touched) {
      const errorMsg = validate(newValue)
      setLocalError(errorMsg)
    }
  }

  const displayError = error || (touched && localError)

  return (
    <div className={`form-input-group ${displayError ? 'has-error' : ''}`}>
      {label && (
        <label htmlFor={name}>
          {label}
          {required && <span className="required-asterisk">*</span>}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        value={value || ''}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`${displayError ? 'input-error' : ''} ${props.className || ''}`.trim()}
        {...props}
      />
      {displayError && (
        <span className="error-message">{displayError}</span>
      )}
    </div>
  )
}

export default FormTextarea

