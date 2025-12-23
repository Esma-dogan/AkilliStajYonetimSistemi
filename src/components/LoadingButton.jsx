import Spinner from './Spinner'
import './LoadingButton.css'

function LoadingButton({ 
  children, 
  loading = false, 
  disabled = false,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  className = '',
  ...props 
}) {
  const classes = `loading-button loading-button-${variant} loading-button-${size} ${fullWidth ? 'loading-button-fullwidth' : ''} ${className}`.trim()
  
  return (
    <button 
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="loading-button-spinner">
          <Spinner size="small" color={variant === 'primary' || variant === 'success' || variant === 'danger' ? 'white' : 'primary'} />
        </span>
      ) : null}
      <span className={loading ? 'loading-button-text-hidden' : 'loading-button-content'}>
        {children}
      </span>
    </button>
  )
}

export default LoadingButton

