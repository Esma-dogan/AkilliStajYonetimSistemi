import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
    console.error('Error stack:', error.stack)
    console.error('Component stack:', errorInfo.componentStack)
    
    // Log to console for debugging
    if (process.env.NODE_ENV === 'development') {
      console.group('🔴 Error Boundary Caught Error')
      console.error('Error:', error)
      console.error('Error Info:', errorInfo)
      console.groupEnd()
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  handleFullReset = () => {
    // Clear localStorage and reload
    localStorage.clear()
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' }}>
          <h1 style={{ color: '#ef4444', marginBottom: '20px' }}>Bir hata oluştu</h1>
          <p style={{ color: '#6b7280', marginBottom: '20px', maxWidth: '600px' }}>
            Sayfa yüklenirken bir sorun oluştu. Lütfen sayfayı yenileyin veya tekrar deneyin.
          </p>
          <details style={{ marginBottom: '20px', textAlign: 'left', maxWidth: '600px' }}>
            <summary style={{ cursor: 'pointer', color: '#8b5cf6', marginBottom: '10px' }}>Hata Detayları (Geliştiriciler için)</summary>
            <pre style={{ backgroundColor: '#1f2937', color: '#f9fafb', padding: '15px', borderRadius: '8px', overflow: 'auto', marginTop: '10px', fontSize: '12px' }}>
              {this.state.error?.toString()}
              {'\n\n'}
              {this.state.error?.stack}
            </pre>
          </details>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button 
              onClick={this.handleReset}
              style={{
                padding: '12px 24px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              Tekrar Dene
            </button>
            <button 
              onClick={() => window.location.reload()}
              style={{
                padding: '12px 24px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              Sayfayı Yenile
            </button>
            <button 
              onClick={this.handleFullReset}
              style={{
                padding: '12px 24px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              Temizle ve Yenile
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary

