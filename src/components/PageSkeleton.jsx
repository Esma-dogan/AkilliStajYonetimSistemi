import SkeletonLoader from './SkeletonLoader'
import './PageSkeleton.css'

function PageSkeleton({ type = 'default' }) {
  if (type === 'dashboard') {
    return (
      <div className="page-skeleton">
        <div className="skeleton-header">
          <SkeletonLoader type="heading" width="300px" />
          <SkeletonLoader type="text" width="200px" />
        </div>
        <div className="skeleton-cards">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} type="card" height="150px" />
          ))}
        </div>
      </div>
    )
  }

  if (type === 'list') {
    return (
      <div className="page-skeleton">
        <div className="skeleton-header">
          <SkeletonLoader type="heading" width="250px" />
          <SkeletonLoader type="text" width="150px" />
        </div>
        <div className="skeleton-list">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton-list-item">
              <div className="skeleton-list-header">
                <SkeletonLoader type="avatar" />
                <div className="skeleton-list-info">
                  <SkeletonLoader type="title" width="200px" />
                  <SkeletonLoader type="text" width="150px" />
                  <SkeletonLoader type="text" width="120px" />
                </div>
              </div>
              <SkeletonLoader type="button" width="100px" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (type === 'table') {
    return (
      <div className="page-skeleton">
        <div className="skeleton-header">
          <SkeletonLoader type="heading" width="250px" />
          <SkeletonLoader type="button" width="150px" />
        </div>
        <div className="skeleton-table">
          <div className="skeleton-table-header">
            {[1, 2, 3, 4, 5].map((i) => (
              <SkeletonLoader key={i} type="text" width="100px" />
            ))}
          </div>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton-table-row">
              {[1, 2, 3, 4, 5].map((j) => (
                <SkeletonLoader key={j} type="text" width="120px" />
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Default skeleton
  return (
    <div className="page-skeleton">
      <div className="skeleton-header">
        <SkeletonLoader type="heading" width="300px" />
        <SkeletonLoader type="text" width="200px" />
      </div>
      <div className="skeleton-content">
        <SkeletonLoader type="text" width="100%" />
        <SkeletonLoader type="text" width="90%" />
        <SkeletonLoader type="text" width="95%" />
        <SkeletonLoader type="text" width="85%" />
      </div>
    </div>
  )
}

export default PageSkeleton


