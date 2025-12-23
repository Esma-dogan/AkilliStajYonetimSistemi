import './SkeletonLoader.css'

function SkeletonLoader({ type = 'text', width, height, className = '' }) {
  const classes = `skeleton skeleton-${type} ${className}`.trim()
  const style = {
    width: width || undefined,
    height: height || undefined
  }

  return <div className={classes} style={style}></div>
}

export default SkeletonLoader


